$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$root = (Get-Location).Path
$assetsDir = Join-Path $root "public\assets"

$subDirs = @("backgrounds", "characters", "enemies", "items", "hyangga", "maps", "cgs", "npcs")
foreach ($d in $subDirs) {
  $p = Join-Path $assetsDir $d
  if (-not (Test-Path $p)) {
    New-Item -ItemType Directory -Path $p -Force | Out-Null
  }
}

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }
$encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 90L)

function Save-Crop {
  param(
    [System.Drawing.Bitmap]$Src,
    [int]$X, [int]$Y, [int]$W, [int]$H,
    [int]$OutW, [int]$OutH,
    [string]$DestPath,
    [switch]$AsPng
  )

  $destBmp = New-Object System.Drawing.Bitmap($OutW, $OutH)
  $g = [System.Drawing.Graphics]::FromImage($destBmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

  $srcRect = New-Object System.Drawing.Rectangle($X, $Y, $W, $H)
  $dstRect = New-Object System.Drawing.Rectangle(0, 0, $OutW, $OutH)
  $g.DrawImage($Src, $dstRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)

  if ($AsPng) {
    $destBmp.Save($DestPath, [System.Drawing.Imaging.ImageFormat]::Png)
  } else {
    $destBmp.Save($DestPath, $jpegCodec, $encParams)
  }

  $g.Dispose()
  $destBmp.Dispose()
}

function Slice-Grid2x2 {
  param(
    [string]$SrcFile,
    [string]$SubFolder,
    [string[]]$Names
  )
  $fullPath = Join-Path $root $SrcFile
  $src = New-Object System.Drawing.Bitmap($fullPath)
  $coords = @(
    @(0, 0, 1354, 759),
    @(1366, 0, 1354, 759),
    @(0, 771, 1354, 759),
    @(1366, 771, 1320, 735) # trims corner sparkle watermark cleanly
  )
  for ($i = 0; $i -lt 4; $i++) {
    $c = $coords[$i]
    $outPath = Join-Path (Join-Path $assetsDir $SubFolder) $Names[$i]
    Save-Crop -Src $src -X $c[0] -Y $c[1] -W $c[2] -H $c[3] -OutW 960 -OutH 540 -DestPath $outPath
  }
  $src.Dispose()
}

# 1.png & 2.png -> backgrounds
Slice-Grid2x2 -SrcFile "1.png" -SubFolder "backgrounds" -Names @("bg_library.jpg", "bg_sindansu.jpg", "bg_east_sea.jpg", "bg_marsh_fortress.jpg")
Slice-Grid2x2 -SrcFile "2.png" -SubFolder "backgrounds" -Names @("bg_cave.jpg", "bg_market.jpg", "bg_bamboo.jpg", "bg_burning_archive.jpg")

# 5.png & 6.png -> enemies
Slice-Grid2x2 -SrcFile "5.png" -SubFolder "enemies" -Names @("general_hero.jpg", "cave_tiger.jpg", "bulgae.jpg", "sea_yokai.jpg")
Slice-Grid2x2 -SrcFile "6.png" -SubFolder "enemies" -Names @("plague_spirit.jpg", "eclipse_fiend.jpg", "nine_tail_fox.jpg", "ink_demon.jpg")

# 3.png -> characters (1x4)
$src3 = New-Object System.Drawing.Bitmap((Join-Path $root "3.png"))
$chars3 = @(
  @{ name = "biseorang.png"; x = 110; w = 560 },
  @{ name = "honyeo.png"; x = 640; w = 670 },
  @{ name = "tiger_hero.png"; x = 1315; w = 695 },
  @{ name = "cheoyong.png"; x = 2005; w = 655 }
)
foreach ($ch in $chars3) {
  $outW = [int][Math]::Round($ch.w * 640 / 1410)
  $outPath = Join-Path (Join-Path $assetsDir "characters") $ch.name
  Save-Crop -Src $src3 -X $ch.x -Y 80 -W $ch.w -H 1410 -OutW $outW -OutH 640 -DestPath $outPath -AsPng
}
$src3.Dispose()

# 4.png -> characters (1x4)
$src4 = New-Object System.Drawing.Bitmap((Join-Path $root "4.png"))
$chars4 = @(
  @{ name = "gildal.png"; x = 80; w = 715 },
  @{ name = "wonhyo.png"; x = 805; w = 540 },
  @{ name = "geotaji.png"; x = 1350; w = 685 },
  @{ name = "queen_seondeok.png"; x = 2035; w = 595 }
)
foreach ($ch in $chars4) {
  $outW = [int][Math]::Round($ch.w * 640 / 1410)
  $outPath = Join-Path (Join-Path $assetsDir "characters") $ch.name
  Save-Crop -Src $src4 -X $ch.x -Y 80 -W $ch.w -H 1410 -OutW $outW -OutH 640 -DestPath $outPath -AsPng
}
$src4.Dispose()

# 7.png & 8.png -> 4x2 framed icons
$colsX = @(108, 750, 1394, 2038)
$rowsY = @(150, 804)
$boxW = 576
$boxH = 574

$src7 = New-Object System.Drawing.Bitmap((Join-Path $root "7.png"))
$items7 = @(
  @("gi_brush.jpg", "bronze_mirror.jpg", "seo_silk.jpg", "manpasikjeok.jpg"),
  @("cheoyong_mask.jpg", "dragon_sword.jpg", "jade_dagger.jpg", "spirit_orb.jpg")
)
for ($r = 0; $r -lt 2; $r++) {
  for ($c = 0; $c -lt 4; $c++) {
    $outPath = Join-Path (Join-Path $assetsDir "items") $items7[$r][$c]
    Save-Crop -Src $src7 -X $colsX[$c] -Y $rowsY[$r] -W $boxW -H $boxH -OutW 320 -OutH 320 -DestPath $outPath
  }
}
$src7.Dispose()

$src8 = New-Object System.Drawing.Bitmap((Join-Path $root "8.png"))
$hyangga8 = @("seodongyo.jpg", "hyeseongga.jpg", "haega.jpg", "dosolga.jpg")
$items8 = @("tiger_armor.jpg", "hwandu_sword.jpg", "transform_charm.jpg", "sun_moon_orb.jpg")
for ($c = 0; $c -lt 4; $c++) {
  $outH = Join-Path (Join-Path $assetsDir "hyangga") $hyangga8[$c]
  Save-Crop -Src $src8 -X $colsX[$c] -Y $rowsY[0] -W $boxW -H $boxH -OutW 320 -OutH 320 -DestPath $outH
  $outI = Join-Path (Join-Path $assetsDir "items") $items8[$c]
  Save-Crop -Src $src8 -X $colsX[$c] -Y $rowsY[1] -W $boxW -H $boxH -OutW 320 -OutH 320 -DestPath $outI
}
$src8.Dispose()

# 9.png -> maps (2x2), 13.png -> cgs (2x2)
Slice-Grid2x2 -SrcFile "9.png" -SubFolder "maps" -Names @("map_act1.jpg", "map_act2.jpg", "map_act3.jpg", "map_act4.jpg")
Slice-Grid2x2 -SrcFile "13.png" -SubFolder "cgs" -Names @("cg_suro_talhae.jpg", "cg_wonhyo_skull.jpg", "cg_haega.jpg", "cg_donkey_ears.jpg")

function Slice-Grid4x2Png {
  param(
    [string]$SrcFile,
    [string]$SubFolder,
    [object[]]$RowsNames
  )
  $fullPath = Join-Path $root $SrcFile
  $src = New-Object System.Drawing.Bitmap($fullPath)
  $gColsX = @(4, 684, 1364, 2044)
  $gRowsY = @(4, 770)
  for ($r = 0; $r -lt 2; $r++) {
    for ($c = 0; $c -lt 4; $c++) {
      $w = 670
      $h = 754
      if ($r -eq 1 -and $c -eq 3) {
        $w = 650
        $h = 730 # trim bottom-right sparkle watermark
      }
      $outPath = Join-Path (Join-Path $assetsDir $SubFolder) $RowsNames[$r][$c]
      Save-Crop -Src $src -X $gColsX[$c] -Y $gRowsY[$r] -W $w -H $h -OutW 480 -OutH 540 -DestPath $outPath -AsPng
    }
  }
  $src.Dispose()
}

# 10.png -> npcs (4x2)
Slice-Grid4x2Png -SrcFile "10.png" -SubFolder "npcs" -RowsNames @(
  @("ilyeon.png", "kim_suro.png", "seok_talhae.png", "yeonorang.png"),
  @("seonyeo.png", "seodong.png", "seonhwa.png", "suro_lady.png")
)

# 11.png -> npcs (4x2)
Slice-Grid4x2Png -SrcFile "11.png" -SubFolder "npcs" -RowsNames @(
  @("king_silla.png", "lady_flower.png", "minister.png", "hat_elder.png"),
  @("celestial_maiden.png", "bihyeongrang.png", "dragon_king.png", "kim_yushin.png")
)

# 12.png -> enemies (4x2)
Slice-Grid4x2Png -SrcFile "12.png" -SubFolder "enemies" -RowsNames @(
  @("bear_warrior.png", "bandit.png", "spearman.png", "shield_soldier.png"),
  @("wild_goblin.png", "ghost_maiden.png", "skeleton_soldier.png", "tiger_beast.png")
)

# 14.png -> items (4x2 framed)
$src14 = New-Object System.Drawing.Bitmap((Join-Path $root "14.png"))
$items14 = @(
  @("herb_decoction.jpg", "mugwort_garlic.jpg", "ward_talisman.jpg", "gold_pouch.jpg"),
  @("bipa_lute.jpg", "golden_beads.jpg", "spirit_incense.jpg", "yusa_book.jpg")
)
for ($r = 0; $r -lt 2; $r++) {
  for ($c = 0; $c -lt 4; $c++) {
    $outPath = Join-Path (Join-Path $assetsDir "items") $items14[$r][$c]
    Save-Crop -Src $src14 -X $colsX[$c] -Y $rowsY[$r] -W $boxW -H $boxH -OutW 320 -OutH 320 -DestPath $outPath
  }
}
$src14.Dispose()

$files = Get-ChildItem -Path $assetsDir -Recurse -File
Write-Output ("Sliced {0} asset files successfully." -f $files.Count)
$small = $files | Where-Object { $_.Length -lt 5120 }
if ($small.Count -gt 0) {
  Write-Warning "Some files are smaller than 5KB!"
  $small | ForEach-Object { Write-Output "$($_.Name): $($_.Length) bytes" }
}
