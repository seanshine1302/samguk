import { useEffect, useReducer, useState } from 'react';
import { BookOpen, Play, RotateCcw, Sparkles, Scroll, Volume2, VolumeX } from 'lucide-react';
import {
  createInitialState,
  gameReducer,
  PROLOGUE_EVENT,
} from './engine/gameReducer.js';
import { getActData } from './data/actsRegistry.js';
import { loadGame, saveGame, hasSavedGame } from './engine/storage.js';
import { audioManager } from './engine/audioManager.js';
import OrientalImage from './components/OrientalImage.jsx';
import TopStatusBar from './components/TopStatusBar.jsx';
import WorldMapPanel from './components/WorldMapPanel.jsx';
import EventModal from './components/EventModal.jsx';
import ShopRestModal from './components/ShopRestModal.jsx';
import BattleScene from './components/BattleScene.jsx';
import PartyInventory from './components/PartyInventory.jsx';
import ActClearModal from './components/ActClearModal.jsx';
import ChronicleEnding from './components/ChronicleEnding.jsx';

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);
  const [partyModalOpen, setPartyModalOpen] = useState(false);
  const [saveExists, setSaveExists] = useState(() => hasSavedGame());
  const [bgmMuted, setBgmMuted] = useState(() => audioManager.isMuted());

  // Sync BGM track with current screen
  useEffect(() => {
    audioManager.playForScreen(state.screen);
  }, [state.screen]);

  const handleToggleBgm = () => {
    const nextMuted = audioManager.toggleMute();
    setBgmMuted(nextMuted);
  };

  // Auto-save whenever in active gameplay screens
  useEffect(() => {
    if (state.screen !== 'title') {
      const ok = saveGame(state);
      if (ok) setSaveExists(true);
    }
  }, [state]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!state.toast) return;
    const t = setTimeout(() => dispatch({ type: 'CLEAR_TOAST' }), 3200);
    return () => clearTimeout(t);
  }, [state.toast]);

  const handleContinue = () => {
    const saved = loadGame();
    if (saved) {
      dispatch({ type: 'LOAD_GAME', savedState: saved });
    }
  };

  const handleManualSave = () => {
    const ok = saveGame(state);
    if (ok) {
      setSaveExists(true);
      dispatch({
        type: 'LOAD_GAME',
        savedState: {
          ...state,
          toast: { message: '연대기가 안전하게 저장되었습니다.', tone: 'gold' },
        },
      });
    }
  };

  let screenContent = null;

  // === TITLE SCREEN ===
  if (state.screen === 'title') {
    screenContent = (
      <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden bg-[#121417]">
        <div className="pointer-events-none absolute inset-0 opacity-35">
          <OrientalImage
            src="/assets/backgrounds/bg_library.jpg"
            alt="고서고"
            hanja="三國遺事"
            variant="background"
            className="w-full h-full"
          />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#121417]/80 via-[#121417]/70 to-[#121417]" />

        <div className="relative z-10 max-w-2xl w-full rounded-2xl border border-[#C8A45D]/45 bg-[#171A1F]/90 backdrop-blur-md p-7 sm:p-10 text-center space-y-6 shadow-2xl hanji-surface">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#C8A45D]/15 border border-[#C8A45D]/40 text-xs text-[#C8A45D] font-serif-kr">
            <Scroll className="w-3.5 h-3.5" />
            삼국유사 내러티브 턴제 전략 RPG
          </div>

          <div className="space-y-2">
            <h1 className="font-serif-kr text-3xl sm:text-5xl font-black text-[#E8DEC8] tracking-tight leading-tight">
              《유사(遺事):
              <br />
              <span className="text-[#C8A45D]">기이(紀異)</span>의 연대기》
            </h1>
            <p className="font-serif-kr text-sm sm:text-base text-[#B6AA92] pt-2 max-w-lg mx-auto leading-relaxed">
              승자의 정사(正史)가 지워 버린 삼한의 신화와 설화, 그 기이한 숨결을
              붓끝과 향가(鄕歌)로 되살려 나만의 삼국유사를 편찬하십시오.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2 max-w-md mx-auto">
            {saveExists && (
              <button
                type="button"
                onClick={handleContinue}
                className="flex-1 py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#2B8278] to-[#3BA99C] text-[#121417] font-serif-kr font-bold text-base hover:brightness-110 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>이어하기</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => dispatch({ type: 'START_NEW_GAME' })}
              className="flex-1 py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#8E6F32] to-[#C8A45D] text-[#121417] font-serif-kr font-bold text-base hover:brightness-110 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {saveExists ? (
                <RotateCcw className="w-4 h-4" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>새 연대기 시작</span>
            </button>
          </div>

          <div className="pt-2 grid grid-cols-3 gap-2 text-[11px] text-[#B6AA92] border-t border-white/10">
            <div>
              <strong className="text-[#C8A45D] block">정사 vs 기이</strong>
              선택에 따른 세계관 보너스
            </div>
            <div>
              <strong className="text-[#3BA99C] block">향가 영창</strong>
              게이지 100% 해방 궁극기
            </div>
            <div>
              <strong className="text-[#E8DEC8] block">나만의 편찬서</strong>
              4가지 엔딩 자동 판정
            </div>
          </div>
        </div>
      </div>
    );
  } else if (state.screen === 'ending') {
    // === CHRONICLE ENDING SCREEN ===
    screenContent = (
      <ChronicleEnding
        state={state}
        onBack={() => dispatch({ type: 'RETURN_FROM_ENDING' })}
        onNewGame={() => dispatch({ type: 'START_NEW_GAME' })}
      />
    );
  } else if (state.screen === 'battle' && state.pendingBattle) {
    // === BATTLE SCREEN ===
    screenContent = (
      <BattleScene
        state={state}
        pendingBattle={state.pendingBattle}
        onVictory={(payload) =>
          dispatch({ type: 'COMPLETE_BATTLE_VICTORY', ...payload })
        }
        onRetreat={() => dispatch({ type: 'BATTLE_RETREAT' })}
      />
    );
  } else {
    // === SHARED SHELL WITH TOP STATUS BAR ===
    const actData = getActData(state.act);
    const currentEvent =
      state.screen === 'prologue'
        ? PROLOGUE_EVENT
        : actData.events?.[state.activeEventId] || null;

    screenContent = (
      <div className="min-h-screen bg-[#121417] text-[#E8DEC8] pb-10">
        <TopStatusBar
          state={state}
          onOpenParty={() => setPartyModalOpen(true)}
          onOpenChronicle={() =>
            dispatch({ type: 'OPEN_ENDING_PREVIEW', returnTo: state.screen })
          }
          onSaveGame={handleManualSave}
          onReturnTitle={() => dispatch({ type: 'RETURN_TO_TITLE' })}
        />

        {/* Toast Notification */}
        {state.toast && (
          <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl border border-[#C8A45D]/60 bg-[#171A1F]/95 text-xs sm:text-sm text-[#E8DEC8] shadow-2xl flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#C8A45D]" />
            <span>{state.toast.message}</span>
          </div>
        )}

        {state.screen === 'prologue' && (
          <EventModal
            event={PROLOGUE_EVENT}
            flags={state.flags}
            result={state.lastEventResult}
            jeongsa={state.jeongsa}
            gii={state.gii}
            act={state.act}
            chronicleLog={state.chronicleLog}
            onSelectChoice={(event, choice) =>
              dispatch({ type: 'RESOLVE_CHOICE', event, choice })
            }
            onContinue={() => dispatch({ type: 'CLOSE_RESULT_TO_MAP' })}
            allowCancel={false}
          />
        )}

        {state.screen === 'map' && (
          <WorldMapPanel
            state={state}
            onSelectNode={(nodeId) => dispatch({ type: 'OPEN_NODE', nodeId })}
            onOpenParty={() => setPartyModalOpen(true)}
            onOpenChronicle={() =>
              dispatch({ type: 'OPEN_ENDING_PREVIEW', returnTo: 'map' })
            }
          />
        )}

        {state.screen === 'event' && currentEvent && (
          <EventModal
            event={currentEvent}
            flags={state.flags}
            result={state.lastEventResult}
            jeongsa={state.jeongsa}
            gii={state.gii}
            act={state.act}
            chronicleLog={state.chronicleLog}
            onSelectChoice={(event, choice) =>
              dispatch({ type: 'RESOLVE_CHOICE', event, choice })
            }
            onContinue={() => dispatch({ type: 'CLOSE_RESULT_TO_MAP' })}
            onCancel={() => dispatch({ type: 'RETURN_TO_MAP' })}
            allowCancel={!state.lastEventResult}
          />
        )}

        {state.screen === 'shop' && (
          <ShopRestModal
            state={state}
            onBuyItem={(itemId, price) =>
              dispatch({ type: 'BUY_ITEM', itemId, price })
            }
            onRest={() => dispatch({ type: 'REST_AT_MARKET' })}
            onRecruitWonhyo={() => dispatch({ type: 'RECRUIT_WONHYO_AT_MARKET' })}
            onBackToMap={() => dispatch({ type: 'RETURN_TO_MAP' })}
          />
        )}

        {state.screen === 'act_clear' && (
          <ActClearModal
            state={state}
            onOpenChronicle={() =>
              dispatch({ type: 'OPEN_ENDING_PREVIEW', returnTo: 'act_clear' })
            }
            onAdvanceNextAct={() => dispatch({ type: 'ADVANCE_NEXT_ACT' })}
            onReturnToMap={() => dispatch({ type: 'RETURN_TO_MAP' })}
          />
        )}

        {partyModalOpen && (
          <PartyInventory
            state={state}
            onClose={() => setPartyModalOpen(false)}
            onSwapMember={(partyIndex, reserveIndex) =>
              dispatch({ type: 'SWAP_PARTY_MEMBER', partyIndex, reserveIndex })
            }
          />
        )}
      </div>
    );
  }

  return (
    <>
      {screenContent}
      <button
        type="button"
        data-bgm-toggle="true"
        onClick={handleToggleBgm}
        aria-label={bgmMuted ? '배경음악 켜기' : '배경음악 끄기'}
        aria-pressed={!bgmMuted}
        title={bgmMuted ? '배경음악 켜기' : '배경음악 끄기'}
        className={`fixed bottom-5 left-5 z-[60] flex items-center gap-2 px-3.5 py-2 rounded-full border backdrop-blur-md shadow-xl transition cursor-pointer hanji-surface text-xs font-serif-kr select-none ${
          bgmMuted
            ? 'border-[#C8A45D]/25 bg-[#171A1F]/80 text-[#B6AA92] hover:border-[#C8A45D]/55 hover:text-[#E8DEC8]'
            : 'border-[#C8A45D]/55 bg-[#171A1F]/90 text-[#E8DEC8] hover:border-[#C8A45D] hover:brightness-110'
        }`}
      >
        {bgmMuted ? (
          <>
            <VolumeX className="w-4 h-4 text-[#B6AA92]" />
            <span>음소거</span>
          </>
        ) : (
          <>
            <Volume2 className="w-4 h-4 text-[#C8A45D]" />
            <span>배경음</span>
          </>
        )}
      </button>
    </>
  );
}
