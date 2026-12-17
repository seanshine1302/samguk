const DEFAULT_VOLUME = 0.35;
const CROSSFADE_MS = 900;
const FADE_TICK_MS = 30;
const MUTE_STORAGE_KEY = 'yusa_chronicle_bgm_muted_v1';

export const BGM_TRACKS = {
  title: '/assets/audio/bgm_title.mp3',
  map: '/assets/audio/bgm_map.mp3',
  battle: '/assets/audio/bgm_battle.mp3',
  ending: '/assets/audio/bgm_ending.mp3',
};

export const SCREEN_TO_TRACK = {
  title: 'title',
  prologue: 'title',
  map: 'map',
  event: 'map',
  shop: 'map',
  battle: 'battle',
  act_clear: 'ending',
  ending: 'ending',
};

const UNLOCK_EVENTS = ['pointerdown', 'click', 'touchstart', 'keydown'];

function clampVolume(vol) {
  if (!Number.isFinite(vol)) return DEFAULT_VOLUME;
  return Math.min(1, Math.max(0, vol));
}

function readStoredMute() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function writeStoredMute(muted) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(MUTE_STORAGE_KEY, String(Boolean(muted)));
  } catch {
    // ignore storage errors
  }
}

function safeResetTime(audio) {
  try {
    audio.currentTime = 0;
  } catch {
    // ignore if media is not seekable yet
  }
}

class AudioManager {
  constructor() {
    this.muted = readStoredMute();
    this.volume = DEFAULT_VOLUME;
    this.audioPool = new Map();
    this.fadeTimers = new Map();
    this.activeTrackKey = null;
    this.activeAudio = null;
    this.unlocked = false;
    this.unlockListenersAttached = false;
    this.playGeneration = 0;

    this.handleUserGesture = this.handleUserGesture.bind(this);
  }

  getTrackKeyForScreen(screen) {
    return SCREEN_TO_TRACK[screen] ?? null;
  }

  getOrCreateAudio(trackKey) {
    const src = BGM_TRACKS[trackKey];
    if (!src || typeof Audio === 'undefined') return null;

    if (this.audioPool.has(trackKey)) {
      return this.audioPool.get(trackKey);
    }

    const audio = new Audio(src);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    this.audioPool.set(trackKey, audio);
    return audio;
  }

  cancelFade(audio) {
    if (!audio) return;
    const timer = this.fadeTimers.get(audio);
    if (timer !== undefined) {
      clearInterval(timer);
      this.fadeTimers.delete(audio);
    }
  }

  fadeAudio(audio, fromVol, toVol, durationMs, onComplete) {
    if (!audio) {
      onComplete?.();
      return;
    }

    this.cancelFade(audio);
    const startVol = clampVolume(fromVol);
    const endVol = clampVolume(toVol);

    if (durationMs <= 0) {
      audio.volume = endVol;
      onComplete?.();
      return;
    }

    audio.volume = startVol;
    const startTime = Date.now();

    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      audio.volume = clampVolume(startVol + (endVol - startVol) * progress);

      if (progress >= 1) {
        this.cancelFade(audio);
        audio.volume = endVol;
        onComplete?.();
      }
    }, FADE_TICK_MS);

    this.fadeTimers.set(audio, timer);
  }

  stopAllAudio(resetTime = false) {
    for (const audio of this.audioPool.values()) {
      this.cancelFade(audio);
      audio.pause();
      audio.volume = 0;
      if (resetTime) {
        safeResetTime(audio);
      }
    }
  }

  attachUnlockListeners() {
    if (this.unlockListenersAttached || typeof window === 'undefined') return;
    this.unlockListenersAttached = true;
    for (const eventName of UNLOCK_EVENTS) {
      window.addEventListener(eventName, this.handleUserGesture, {
        capture: true,
        passive: true,
      });
    }
  }

  detachUnlockListeners() {
    if (!this.unlockListenersAttached || typeof window === 'undefined') return;
    this.unlockListenersAttached = false;
    for (const eventName of UNLOCK_EVENTS) {
      window.removeEventListener(eventName, this.handleUserGesture, {
        capture: true,
      });
    }
  }

  handleUserGesture(event) {
    if (event?.target?.closest?.('[data-bgm-toggle]')) {
      return;
    }

    if (this.muted) {
      this.detachUnlockListeners();
      return;
    }

    if (!this.activeTrackKey) return;
    this.startTrackAudio(this.activeTrackKey, { fadeInMs: 400 });
  }

  startTrackAudio(trackKey, { fadeInMs = CROSSFADE_MS, resetTime = false } = {}) {
    const audio = this.getOrCreateAudio(trackKey);
    if (!audio) return;

    this.playGeneration += 1;
    const gen = this.playGeneration;

    audio.loop = true;
    if (resetTime) {
      safeResetTime(audio);
    }

    this.cancelFade(audio);
    if (audio.paused) {
      audio.volume = 0;
    }

    try {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (
              this.muted ||
              this.activeTrackKey !== trackKey ||
              gen !== this.playGeneration
            ) {
              audio.pause();
              return;
            }
            this.unlocked = true;
            this.detachUnlockListeners();
            this.fadeAudio(audio, audio.volume, this.volume, fadeInMs);
          })
          .catch(() => {
            if (!this.muted) {
              this.attachUnlockListeners();
            }
          });
      } else {
        this.unlocked = true;
        this.detachUnlockListeners();
        this.fadeAudio(audio, audio.volume, this.volume, fadeInMs);
      }
    } catch {
      if (!this.muted) {
        this.attachUnlockListeners();
      }
    }
  }

  playForScreen(screen) {
    const trackKey = this.getTrackKeyForScreen(screen);
    if (!trackKey) return;

    // Same track across screens: keep playing seamlessly
    if (this.activeTrackKey === trackKey) {
      if (this.muted) return;
      if (this.activeAudio && !this.activeAudio.paused) {
        return;
      }
      this.startTrackAudio(trackKey, { fadeInMs: 400, resetTime: false });
      return;
    }

    // Different track: crossfade from previous to next
    const prevAudio = this.activeAudio;
    this.activeTrackKey = trackKey;
    const nextAudio = this.getOrCreateAudio(trackKey);
    this.activeAudio = nextAudio;

    if (this.muted) {
      if (prevAudio) {
        this.cancelFade(prevAudio);
        prevAudio.pause();
        prevAudio.volume = 0;
        safeResetTime(prevAudio);
      }
      if (nextAudio) {
        safeResetTime(nextAudio);
      }
      return;
    }

    if (prevAudio && prevAudio !== nextAudio) {
      if (!prevAudio.paused) {
        this.fadeAudio(prevAudio, prevAudio.volume, 0, CROSSFADE_MS, () => {
          prevAudio.pause();
          prevAudio.volume = 0;
          safeResetTime(prevAudio);
        });
      } else {
        this.cancelFade(prevAudio);
        prevAudio.volume = 0;
        safeResetTime(prevAudio);
      }
    }

    if (nextAudio && nextAudio.paused) {
      safeResetTime(nextAudio);
    }

    this.startTrackAudio(trackKey, { fadeInMs: CROSSFADE_MS, resetTime: false });
  }

  isMuted() {
    return this.muted;
  }

  setMuted(nextMuted) {
    this.muted = Boolean(nextMuted);
    writeStoredMute(this.muted);
    this.playGeneration += 1;

    if (this.muted) {
      for (const audio of this.audioPool.values()) {
        this.cancelFade(audio);
        audio.pause();
        audio.volume = 0;
        if (audio !== this.activeAudio) {
          safeResetTime(audio);
        }
      }
      this.detachUnlockListeners();
    } else if (this.activeTrackKey) {
      this.activeAudio = this.getOrCreateAudio(this.activeTrackKey);
      this.startTrackAudio(this.activeTrackKey, {
        fadeInMs: 350,
        resetTime: false,
      });
    }

    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  getVolume() {
    return this.volume;
  }

  setVolume(vol) {
    this.volume = clampVolume(vol);
    if (
      !this.muted &&
      this.activeAudio &&
      !this.activeAudio.paused &&
      !this.fadeTimers.has(this.activeAudio)
    ) {
      this.activeAudio.volume = this.volume;
    }
    return this.volume;
  }
}

export const audioManager = new AudioManager();
export default audioManager;
