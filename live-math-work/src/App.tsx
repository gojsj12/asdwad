import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminBackendPanel } from './components/AdminBackendPanel.tsx';
import { GiftsShowcaseView } from './components/GiftsShowcaseView.tsx';
import { MainGameStage } from './components/MainGameStage.tsx';
import { ObsLiveView } from './components/ObsLiveView.tsx';
import { ParticleEffects } from './components/ParticleEffects.tsx';
import { AppSection, TopNav } from './components/TopNav.tsx';
import {
  AiSpeechPayload,
  GameConfig,
  GameModeId,
  ServerGameState,
  WsServerMessage,
} from './types/game.ts';
import {
  playCorrectSound,
  playGiftSound,
  playMatchWinFanfare,
  playTickSound,
  playTimeUpSound,
  syncBackgroundMusic,
  unlockAudio,
} from './utils/soundEffects.ts';

function getInitialObsQuery(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('obs') === '1';
}

export default function App() {
  const isPureObsQuery = getInitialObsQuery();
  const [activeSection, setActiveSection] = useState<AppSection>(
    isPureObsQuery ? 'obs' : 'stage'
  );
  const [isFullscreenObs, setIsFullscreenObs] = useState(isPureObsQuery);
  const [gameState, setGameState] = useState<ServerGameState | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [latestSpeech, setLatestSpeech] = useState<AiSpeechPayload | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [confettiVariant, setConfettiVariant] = useState<'winner' | 'gift'>('winner');

  const audioUnlockedRef = useRef(false);
  const configRef = useRef<GameConfig | null>(null);
  const lastTickSecRef = useRef<number>(-1);
  const lastPlayStatusRef = useRef<string>('');
  const speechQueueRef = useRef<AiSpeechPayload[]>([]);
  const processingSpeechRef = useRef(false);
  const previousPlayStatusRef = useRef<string>('idle');
  const thaiVoiceRef = useRef<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    audioUnlockedRef.current = audioUnlocked;
  }, [audioUnlocked]);

  useEffect(() => {
    if (!gameState) return;
    configRef.current = gameState.config;

    syncBackgroundMusic({
      enabled: gameState.config.bgmEnabled,
      track: gameState.config.bgmTrack,
      volume: gameState.config.bgmVolume,
      customUrl: gameState.config.customBgmUrl,
      ducked: isSpeaking && gameState.config.bgmAutoDuckEnabled,
      unlocked: audioUnlocked,
    });

    // Countdown final 5s tick sound
    if (
      audioUnlocked &&
      gameState.config.sfxEnabled &&
      gameState.config.countdownTickEnabled &&
      gameState.playStatus === 'playing' &&
      gameState.config.roundDurationSec > 0 &&
      gameState.timeLeftSec > 0 &&
      gameState.timeLeftSec <= 5 &&
      lastTickSecRef.current !== gameState.timeLeftSec
    ) {
      lastTickSecRef.current = gameState.timeLeftSec;
      playTickSound(gameState.config.sfxVolume);
    }

    if (
      audioUnlocked &&
      gameState.config.sfxEnabled &&
      gameState.playStatus === 'time_up' &&
      lastPlayStatusRef.current !== 'time_up'
    ) {
      playTimeUpSound(gameState.config.sfxVolume);
    }
    lastPlayStatusRef.current = gameState.playStatus;
  }, [gameState, isSpeaking, audioUnlocked]);

  const processSpeechQueue = useCallback(async () => {
    if (processingSpeechRef.current || !audioUnlockedRef.current) return;
    processingSpeechRef.current = true;

    try {
      while (speechQueueRef.current.length > 0 && audioUnlockedRef.current) {
        const nextItem = speechQueueRef.current.shift();
        if (!nextItem) continue;
        setLatestSpeech(nextItem);
        if (!nextItem.text || !('speechSynthesis' in window)) continue;

        setIsSpeaking(true);
        try {
          const synth = window.speechSynthesis;
          // Chrome/Edge often populate Thai voices asynchronously. Wait briefly
          // for voices to load so the first announcement does not use a fallback.
          let voices = synth.getVoices();
          if (!voices.length) {
            await new Promise<void>((resolve) => {
              let settled = false;
              const finish = () => {
                if (settled) return;
                settled = true;
                window.clearTimeout(timeout);
                synth.removeEventListener('voiceschanged', finish);
                resolve();
              };
              const timeout = window.setTimeout(finish, 1400);
              synth.addEventListener('voiceschanged', finish, { once: true });
            });
            voices = synth.getVoices();
          }
          const thaiVoice = thaiVoiceRef.current ||
            voices.find((voice) => voice.lang.toLowerCase().startsWith('th')) || null;
          if (thaiVoice) thaiVoiceRef.current = thaiVoice;

          await new Promise<void>((resolve) => {
            const utterance = new SpeechSynthesisUtterance(nextItem.text);
            utterance.lang = 'th-TH';
            const style = configRef.current?.aiStyle || 'energetic';
            utterance.rate = style === 'energetic' ? 1.08 : style === 'friendly' ? 0.96 : 0.92;
            utterance.pitch = style === 'energetic' ? 1.12 : style === 'friendly' ? 1.04 : 0.94;
            utterance.volume = 1;
            if (thaiVoice) utterance.voice = thaiVoice;
            let finished = false;
            const finish = () => {
              if (finished) return;
              finished = true;
              window.clearTimeout(watchdog);
              resolve();
            };
            utterance.onend = finish;
            utterance.onerror = finish;
            // Avoid a stuck queue if the browser speech engine fails silently.
            const watchdog = window.setTimeout(() => {
              synth.cancel();
              finish();
            }, 30000);
            synth.resume();
            synth.speak(utterance);
          });
        } finally {
          setIsSpeaking(false);
        }
      }
    } finally {
      processingSpeechRef.current = false;
      // If audio was unlocked while the queue was being drained, resume safely.
      if (audioUnlockedRef.current && speechQueueRef.current.length > 0) {
        window.setTimeout(() => void processSpeechQueue(), 0);
      }
    }
  }, []);

  const enqueueSpeech = useCallback(
    (payload: AiSpeechPayload) => {
      if (payload.reason === 'prestart') {
        // Preparation is a state transition, not an ordinary alert: let its
        // one announcement play first instead of waiting behind gift/chat audio.
        speechQueueRef.current = speechQueueRef.current.filter(
          (item) => item.reason !== 'prestart'
        );
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        speechQueueRef.current.unshift(payload);
      } else {
        speechQueueRef.current.push(payload);
      }
      void processSpeechQueue();
    },
    [processSpeechQueue]
  );

  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let unmounted = false;

    const fetchInitial = async () => {
      try {
        const res = await fetch('/api/state');
        if (!res.ok) throw new Error('ไม่สามารถโหลดข้อมูลเกมจากเซิร์ฟเวอร์ได้');
        const data = (await res.json()) as ServerGameState;
        if (!unmounted) {
          setGameState(data);
          setLoadError(null);
        }
      } catch (err: unknown) {
        if (!unmounted) {
          setLoadError(
            err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์'
          );
        }
      }
    };

    const connectWs = () => {
      if (unmounted) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      ws = new WebSocket(`${protocol}//${window.location.host}/ws`);

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data) as WsServerMessage;
          if (msg.type === 'STATE_SYNC') {
            // A deliberate pause/close cancels any pending preparation voice.
            if (
              msg.payload.playStatus === 'paused' &&
              previousPlayStatusRef.current === 'preparing'
            ) {
              speechQueueRef.current = speechQueueRef.current.filter(
                (item) => item.reason !== 'prestart'
              );
              if ('speechSynthesis' in window) window.speechSynthesis.cancel();
              setIsSpeaking(false);
            }
            previousPlayStatusRef.current = msg.payload.playStatus;
            setGameState(msg.payload);
            setLoadError(null);
          } else if (msg.type === 'ROUND_WINNER') {
            if (configRef.current?.winnerFireworksEnabled ?? true) {
              setConfettiVariant('winner');
              setConfettiTrigger((n) => n + 1);
            }
            if (
              audioUnlockedRef.current &&
              (configRef.current?.sfxEnabled ?? true)
            ) {
              playCorrectSound(configRef.current?.sfxVolume ?? 0.75);
            }
          } else if (msg.type === 'GIFT_RECEIVED') {
            if (configRef.current?.giftConfettiBurstEnabled ?? true) {
              setConfettiVariant('gift');
              setConfettiTrigger((n) => n + 1);
            }
            if (
              audioUnlockedRef.current &&
              (configRef.current?.sfxEnabled ?? true)
            ) {
              playGiftSound(configRef.current?.sfxVolume ?? 0.75);
            }
          } else if (msg.type === 'MATCH_FINISHED') {
            setConfettiVariant('winner');
            setConfettiTrigger((n) => n + 2);
            if (
              audioUnlockedRef.current &&
              (configRef.current?.sfxEnabled ?? true)
            ) {
              playMatchWinFanfare(configRef.current?.sfxVolume ?? 0.85);
            }
          } else if (msg.type === 'AI_SPEECH') {
            enqueueSpeech(msg.payload);
          }
        } catch {
          // ignore malformed frames
        }
      };

      ws.onclose = () => {
        if (!unmounted) {
          reconnectTimer = window.setTimeout(connectWs, 2000);
        }
      };
    };

    void fetchInitial();
    connectWs();

    return () => {
      unmounted = true;
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      if (ws) ws.close();
    };
  }, [enqueueSpeech]);

  const handleToggleAudio = () => {
    const next = !audioUnlocked;
    if (next) {
      unlockAudio();
      audioUnlockedRef.current = true;
      if ('speechSynthesis' in window) window.speechSynthesis.resume();
      playCorrectSound(gameState?.config.sfxVolume ?? 0.75);
      void processSpeechQueue();
    } else {
      audioUnlockedRef.current = false;
    }
    setAudioUnlocked(next);
  };

  const handleUpdateConfig = async (partial: Partial<GameConfig>) => {
    const res = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(partial),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.config && gameState) {
        setGameState({ ...gameState, config: data.config });
      }
    }
  };

  const handleControl = async (
    action:
      | 'start'
      | 'pause'
      | 'resume'
      | 'next'
      | 'reset_scores'
      | 'switch_mode'
      | 'trigger_fever'
      | 'finish_match'
      | 'new_match',
    mode?: GameModeId
  ) => {
    await fetch('/api/game/control', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, mode }),
    });
  };

  const handleConnectTikTok = async (
    uniqueId: string,
    options?: { roomId?: string; signApiKey?: string }
  ): Promise<{ ok: boolean; error?: string }> => {
    const res = await fetch('/api/tiktok/connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        uniqueId,
        roomId: options?.roomId,
        signApiKey: options?.signApiKey,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: data.error || 'เชื่อมต่อไม่สำเร็จ' };
    }
    return { ok: true };
  };

  const handleCheckTikTok = async (
    uniqueId: string,
    options?: { roomId?: string; signApiKey?: string }
  ): Promise<{
    ok: boolean;
    isLive?: boolean;
    handle?: string;
    roomId?: string;
    title?: string | null;
    viewerCount?: number;
    error?: string;
  }> => {
    const res = await fetch('/api/tiktok/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        uniqueId,
        roomId: options?.roomId,
        signApiKey: options?.signApiKey,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: data.error || 'ตรวจสอบสถานะช่องไม่สำเร็จ' };
    }
    return data;
  };

  const handleDisconnectTikTok = async () => {
    await fetch('/api/tiktok/disconnect', { method: 'POST' });
  };

  const handleSimulateChat = async (payload: {
    nickname: string;
    comment: string;
    avatarUrl?: string;
  }) => {
    if (!audioUnlocked) {
      unlockAudio();
      setAudioUnlocked(true);
    }
    await fetch('/api/simulate/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  };

  const handleSimulateSocial = async (payload: {
    eventType: 'join' | 'follow' | 'like';
    nickname: string;
  }) => {
    await fetch('/api/simulate/social', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  };

  const handleSimulateGift = async (payload: {
    nickname: string;
    giftName: string;
    giftPictureUrl: string;
    diamondCount: number;
    repeatCount: number;
  }) => {
    if (!audioUnlocked) {
      unlockAudio();
      setAudioUnlocked(true);
    }
    await fetch('/api/simulate/gift', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  };

  const handleTestAiVoice = async (
    text: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!audioUnlocked) {
      unlockAudio();
      setAudioUnlocked(true);
    }
    const res = await fetch('/api/ai/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: data.error || 'สร้างเสียง AI ไม่สำเร็จ' };
    }
    return { ok: true };
  };

  const handleImportBackup = async (backup: {
    config?: Partial<GameConfig>;
    leaderboard?: ServerGameState['leaderboard'];
  }) => {
    await fetch('/api/backup/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(backup),
    });
  };

  const hideTopNav =
    activeSection === 'obs' && (isPureObsQuery || isFullscreenObs);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      <ParticleEffects
        triggerKey={confettiTrigger}
        enabled={gameState?.config.confettiEnabled ?? true}
        variant={confettiVariant}
      />

      {!hideTopNav && (
        <TopNav
          activeSection={activeSection}
          onNavigate={(section) => {
            setActiveSection(section);
            if (section !== 'obs') {
              setIsFullscreenObs(false);
            }
          }}
          audioUnlocked={audioUnlocked}
          onToggleAudio={handleToggleAudio}
        />
      )}

      {isPureObsQuery && !audioUnlocked && (
        <button
          type="button"
          onClick={handleToggleAudio}
          className="fixed right-4 top-4 z-[100] rounded-xl bg-slate-950/90 px-4 py-3 text-sm font-bold text-white shadow-xl ring-2 ring-[#FF3B5C]"
        >
          🔊 คลิกเพื่อเปิดเสียง AI / OBS
        </button>
      )}

      <main className="flex-1">
        {loadError && !gameState && (
          <div className="max-w-lg mx-auto mt-16 p-6 rounded-2xl bg-white border border-rose-200 text-center shadow-sm">
            <p className="text-base font-bold text-slate-900">
              ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เกมได้
            </p>
            <p className="text-xs text-rose-600 mt-1">{loadError}</p>
          </div>
        )}

        {!loadError && !gameState && (
          <div className="max-w-[1440px] mx-auto px-6 py-12 space-y-6 animate-pulse">
            <div className="h-10 w-72 bg-slate-200 rounded-lg" />
            <div className="h-64 bg-white rounded-2xl border border-slate-200" />
            <div className="h-48 bg-white rounded-2xl border border-slate-200" />
          </div>
        )}

        {gameState && activeSection === 'stage' && (
          <MainGameStage
            state={gameState}
            latestSpeech={latestSpeech}
            isSpeaking={isSpeaking}
            onOpenAdmin={() => setActiveSection('admin')}
            onOpenObs={() => setActiveSection('obs')}
            onControl={(action, mode) => void handleControl(action, mode)}
            onUpdateConfig={handleUpdateConfig}
            onLocalAnswer={async (nickname, answerText) => {
              await handleSimulateChat({ nickname, comment: answerText });
            }}
          />
        )}

        {gameState && activeSection === 'obs' && (
          <ObsLiveView
            state={gameState}
            latestSpeech={latestSpeech}
            isSpeaking={isSpeaking}
            isPureObsQuery={isPureObsQuery}
            isFullscreenObs={isFullscreenObs}
            onToggleFullscreenObs={() => setIsFullscreenObs((prev) => !prev)}
          />
        )}

        {gameState && activeSection === 'admin' && (
          <AdminBackendPanel
            state={gameState}
            onUpdateConfig={handleUpdateConfig}
            onConnectTikTok={handleConnectTikTok}
            onCheckTikTok={handleCheckTikTok}
            onDisconnectTikTok={handleDisconnectTikTok}
            onControl={handleControl}
            onSimulateChat={handleSimulateChat}
            onSimulateSocial={handleSimulateSocial}
            onSimulateGift={handleSimulateGift}
            onTestAiVoice={handleTestAiVoice}
            onImportBackup={handleImportBackup}
            onBackToStage={() => setActiveSection('stage')}
            onOpenObs={() => setActiveSection('obs')}
          />
        )}

        {gameState && activeSection === 'gifts' && (
          <GiftsShowcaseView
            state={gameState}
            onSimulateGift={handleSimulateGift}
          />
        )}
      </main>
    </div>
  );
}
