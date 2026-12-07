import { useEffect, useState } from 'react';
import {
  AudioLines,
  Calculator,
  Calendar,
  Check,
  Clock,
  Copy,
  Crown,
  Divide,
  Eye,
  Flame,
  Gem,
  Gift,
  Heart,
  Maximize2,
  Megaphone,
  MessageSquare,
  Minimize2,
  Minus,
  Monitor,
  Plus,
  Radio,
  Smartphone,
  Sparkles,
  Timer,
  Trophy,
  UserPlus,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AiSpeechPayload, GameModeId, ServerGameState } from '../types/game.ts';
import { GAME_MODES, GAME_MODE_MAP } from '../utils/mathEngine.ts';
import { GiftImage } from './GiftImage.tsx';
import { MatchFinishedPodiumOverlay } from './MatchFinishedPodiumOverlay.tsx';
import { PlayerAvatar } from './PlayerAvatar.tsx';
import { StudioBackdropLayer } from './StudioBackdropLayer.tsx';
import { GameNoticeBanner } from './GameNoticeBanner.tsx';

interface ObsLiveViewProps {
  state: ServerGameState;
  latestSpeech: AiSpeechPayload | null;
  isSpeaking: boolean;
  isPureObsQuery: boolean;
  isFullscreenObs: boolean;
  onToggleFullscreenObs: () => void;
}

const DIFFICULTY_LABELS: Record<string, string> = {
  easy: 'ง่าย',
  medium: 'ปานกลาง',
  hard: 'ท้าทาย',
};

function getModeIcon(modeId: GameModeId) {
  switch (modeId) {
    case 'addition':
      return Plus;
    case 'subtraction':
      return Minus;
    case 'multiplication':
      return X;
    case 'division':
      return Divide;
    case 'mixed':
      return Calculator;
  }
}

function formatDurationHms(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
}

export function ObsLiveView({
  state,
  latestSpeech,
  isSpeaking,
  isPureObsQuery,
  isFullscreenObs,
  onToggleFullscreenObs,
}: ObsLiveViewProps) {
  const [aspectMode, setAspectMode] = useState<'vertical' | 'wide'>('vertical');
  const [copied, setCopied] = useState(false);
  const [mascotFailed, setMascotFailed] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const cfg = state.config;
  const currentQuestion = state.currentQuestion;
  const currentModeId = currentQuestion?.mode || 'addition';
  const currentModeMeta = GAME_MODE_MAP[currentModeId];
  const ModeIcon = getModeIcon(currentModeId);
  const isFever = Boolean(currentQuestion?.isFeverRound);

  const modePoints =
    cfg.modeSettings?.[currentModeId]?.points || cfg.pointsPerCorrect;
  const modeDifficulty =
    cfg.modeSettings?.[currentModeId]?.difficulty || cfg.difficulty;

  const autoHintActive =
    cfg.autoHintEnabled &&
    cfg.roundDurationSec > 0 &&
    state.timeLeftSec <= 10 &&
    state.playStatus === 'playing';

  const timerPercent =
    cfg.roundDurationSec > 0
      ? Math.max(
          0,
          Math.min(100, (state.timeLeftSec / cfg.roundDurationSec) * 100)
        )
      : 100;

  const mascotUrl =
    cfg.customMascotUrl ||
    '/src/assets/images/mascot_owl_light_1796579948394.jpg';

  const obsShareUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/?obs=1` : '/?obs=1';

  const handleCopyObsLink = async () => {
    try {
      await navigator.clipboard.writeText(obsShareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const showControls = !isPureObsQuery && !isFullscreenObs;
  const obsRankLimit = Math.max(2, cfg.leaderboardObsLimit || 4);
  const topPlayers = state.leaderboard.slice(0, obsRankLimit);
  const topLeader = state.leaderboard[0];
  const recentChats = state.recentChats.slice(0, aspectMode === 'vertical' ? 3 : 4);
  const recentGifts = state.giftHistory.slice(0, 4);
  const totalDiamonds = state.giftHistory.reduce(
    (sum, item) => sum + (item.totalDiamonds || 0),
    0
  );

  const nowDate = new Date(nowMs);
  const timeText = nowDate.toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const dateText = nowDate.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: '2-digit',
  });
  const uptimeText = formatDurationHms(nowMs - (state.sessionStartedAt || nowMs));

  const mascotSpeechText =
    isSpeaking && latestSpeech?.text
      ? latestSpeech.text
      : state.playStatus === 'round_winner' && state.lastWinner
        ? `เก่งมาก! คุณ ${state.lastWinner.nickname} ตอบถูก!`
        : isFever
          ? 'รอบโบนัส Fever ×2! รีบพิมพ์คำตอบให้ไวเลย!'
          : autoHintActive && currentQuestion
            ? `คำใบ้: ${currentQuestion.hint}`
            : cfg.stageSubtitle || 'พิมพ์ตัวเลขคำตอบลงในช่องแชทเลย!';

  const radiusClass = cfg.stageBorderRadius || 'rounded-3xl';
  const eqSizeClass =
    cfg.equationFontSize === 'md'
      ? aspectMode === 'vertical'
        ? 'text-4xl sm:text-5xl'
        : 'text-5xl sm:text-6xl'
      : cfg.equationFontSize === 'xl'
        ? aspectMode === 'vertical'
          ? 'text-6xl sm:text-7xl'
          : 'text-7xl sm:text-8xl'
        : aspectMode === 'vertical'
          ? 'text-5xl sm:text-6xl'
          : 'text-6xl sm:text-7xl';

  const cardThemeClass = isFever
    ? 'border-amber-400 bg-gradient-to-br from-amber-50 via-white to-rose-50'
    : cfg.stageCardStyle === 'neon' || cfg.neonAccentBorderEnabled
      ? 'border-sky-400 bg-white/95 shadow-[0_0_24px_rgba(56,189,248,0.22)]'
      : cfg.stageCardStyle === 'gold'
        ? 'border-amber-300 bg-gradient-to-br from-amber-50/75 via-white to-white'
        : cfg.smoothCardGlassEnabled || cfg.stageCardStyle === 'glass'
          ? 'border-slate-200/90 bg-white/90 backdrop-blur-md'
          : 'border-slate-200 bg-white';

  return (
    <div
      className={`min-h-screen bg-[#E2E8F0] flex flex-col items-center ${
        showControls ? 'py-5 px-4' : 'p-0 justify-center'
      }`}
    >
      {/* OBS Studio Toolbar */}
      {showControls && (
        <div className="w-full max-w-[1280px] mb-5 rounded-2xl bg-white border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div>
            <h1 className="text-sm sm:text-base font-extrabold text-slate-900">
              สตูดิโอหน้าจอ OBS / TikTok Live Studio
            </h1>
            <p className="text-xs text-slate-500">
              แสดงเวลาจริง สถิติห้อง 20 พื้นหลัง และลูกเล่นเดียวกับหน้าหลักครบทุกส่วน (ตั้งค่าเปิด-ปิดทุกชิ้นได้ในหลังบ้าน)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setAspectMode('vertical')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  aspectMode === 'vertical'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>แนวตั้ง 9:16</span>
              </button>
              <button
                type="button"
                onClick={() => setAspectMode('wide')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  aspectMode === 'wide'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>แนวนอน 16:9</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => void handleCopyObsLink()}
              className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>คัดลอกลิงก์แล้ว</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>คัดลอกลิงก์ OBS</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleFullscreenObs}
              className="px-4 py-2 rounded-lg bg-[#FF3B5C] hover:bg-[#e33250] text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>ซ่อนแถบเมนู (โหมดถ่ายทอด)</span>
            </button>
          </div>
        </div>
      )}

      {!isPureObsQuery && isFullscreenObs && (
        <button
          type="button"
          onClick={onToggleFullscreenObs}
          className="fixed top-3 right-3 z-50 px-3 py-1.5 rounded-lg bg-white/90 hover:bg-white text-slate-700 border border-slate-200 text-xs font-semibold shadow-sm opacity-45 hover:opacity-100 transition-opacity flex items-center gap-1.5 cursor-pointer"
        >
          <Minimize2 className="w-3.5 h-3.5" />
          <span>ออกจากโหมดเต็มจอ</span>
        </button>
      )}

      {/* OBS Capture Frame */}
      <div
        className={`relative overflow-hidden bg-white flex flex-col justify-between ${
          aspectMode === 'vertical'
            ? isPureObsQuery || isFullscreenObs
              ? 'w-full max-w-[500px] min-h-screen'
              : 'w-full max-w-[460px] min-h-[820px] rounded-3xl border border-slate-300 shadow-2xl'
            : isPureObsQuery || isFullscreenObs
              ? 'w-full min-h-screen'
              : 'w-full max-w-[1280px] min-h-[720px] rounded-3xl border border-slate-300 shadow-2xl'
        }`}
      >
        {/* 20 Selectable Backgrounds + Studio Corner Lighting + Floating Math Flair */}
        <StudioBackdropLayer config={cfg} isFever={isFever} isObs />

        {/* Inner Broadcast Studio Grid */}
        <div className="relative z-10 flex-1 flex flex-col justify-between p-4 sm:p-5 gap-2.5">
          {/* 1. Top Studio Header + Real-Time Clock + Live Uptime */}
          <div className="space-y-2">
            {cfg.pinnedBannerEnabled && cfg.pinnedBannerText && (
              <div className="rounded-xl bg-gradient-to-r from-[#FF3B5C] via-rose-500 to-amber-500 text-white px-3 py-1.5 flex items-center justify-center gap-1.5 text-[11px] font-bold shadow-sm">
                <Megaphone className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{cfg.pinnedBannerText}</span>
              </div>
            )}
            <div className="rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 px-3.5 py-2.5 shadow-sm flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0 flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0 shadow-sm"
                  style={{ backgroundColor: cfg.stageAccentColor || '#FF3B5C' }}
                >
                  <Radio className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-extrabold tracking-wide ${
                        state.connectionStatus === 'connected'
                          ? 'bg-[#FF3B5C] text-white'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      <span>
                        {state.connectionStatus === 'connected' ? 'LIVE' : 'STUDIO'}
                      </span>
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                      {cfg.arenaTitle}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 truncate mt-0.5">
                    {state.connectionStatus === 'connected'
                      ? `ช่อง @${state.channelHandle}${state.roomTitle ? ` · ${state.roomTitle}` : ''}`
                      : cfg.stageSubtitle || 'ห้องถ่ายทอดสดคณิตศาสตร์อัจฉริยะ'}
                  </div>
                </div>
              </div>

              {/* Real-Time Clock & Session Uptime */}
              {(cfg.obsClockEnabled || cfg.obsUptimeEnabled) && (
                <div className="flex items-center gap-2 shrink-0">
                  {cfg.obsClockEnabled && (
                    <div className="px-2.5 py-1 rounded-xl bg-slate-50 border border-slate-200 text-right">
                      <div className="font-mono-tabular text-xs font-extrabold text-slate-900 flex items-center justify-end gap-1">
                        <Clock
                          className="w-3 h-3"
                          style={{ color: cfg.stageAccentColor || '#FF3B5C' }}
                        />
                        <span>{timeText}</span>
                      </div>
                      <div className="text-[10px] text-slate-500 flex items-center justify-end gap-1">
                        <Calendar className="w-2.5 h-2.5" />
                        <span>{dateText}</span>
                      </div>
                    </div>
                  )}
                  {cfg.obsUptimeEnabled && (
                    <div className="px-2.5 py-1 rounded-xl bg-sky-50 border border-sky-200 text-right">
                      <div className="text-[10px] font-bold text-sky-700">เวลาไลฟ์</div>
                      <div className="font-mono-tabular text-xs font-extrabold text-slate-900">
                        {uptimeText}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Room Stats Bar + 5-Game Mode Stepper */}
            {(cfg.obsRoomStatsEnabled || cfg.obsGameProgressEnabled) && (
              <div
                className={`grid gap-2 ${
                  aspectMode === 'wide' &&
                  cfg.obsRoomStatsEnabled &&
                  cfg.obsGameProgressEnabled
                    ? 'grid-cols-12'
                    : 'grid-cols-1'
                }`}
              >
                {cfg.obsRoomStatsEnabled && (
                  <div
                    className={`${
                      aspectMode === 'wide' && cfg.obsGameProgressEnabled
                        ? 'col-span-5'
                        : ''
                    } grid grid-cols-4 gap-1.5`}
                  >
                    <div className="rounded-xl bg-white/95 border border-slate-200 px-2.5 py-1.5 shadow-sm">
                      <div className="text-[10px] text-slate-500 flex items-center gap-1">
                        <Eye className="w-3 h-3 text-sky-500" />
                        <span>คนดู</span>
                      </div>
                      <div className="font-mono-tabular text-xs font-extrabold text-slate-900">
                        {state.viewerCount.toLocaleString()}
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/95 border border-slate-200 px-2.5 py-1.5 shadow-sm">
                      <div className="text-[10px] text-slate-500 flex items-center gap-1">
                        <Heart className="w-3 h-3 text-rose-500" />
                        <span>หัวใจ</span>
                      </div>
                      <div className="font-mono-tabular text-xs font-extrabold text-slate-900">
                        {state.likeCount.toLocaleString()}
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/95 border border-slate-200 px-2.5 py-1.5 shadow-sm">
                      <div className="text-[10px] text-slate-500 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-emerald-500" />
                        <span>ตอบแล้ว</span>
                      </div>
                      <div className="font-mono-tabular text-xs font-extrabold text-slate-900">
                        {state.totalQuestionsAnswered.toLocaleString()}
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/95 border border-slate-200 px-2.5 py-1.5 shadow-sm">
                      <div className="text-[10px] text-slate-500 flex items-center gap-1">
                        <Gem className="w-3 h-3 text-amber-500" />
                        <span>เพชร</span>
                      </div>
                      <div className="font-mono-tabular text-xs font-extrabold text-slate-900">
                        {totalDiamonds.toLocaleString()}
                      </div>
                    </div>
                  </div>
                )}

                {cfg.obsGameProgressEnabled && (
                  <div
                    className={`${
                      aspectMode === 'wide' && cfg.obsRoomStatsEnabled
                        ? 'col-span-7'
                        : ''
                    } rounded-xl bg-white/95 border border-slate-200 px-2.5 py-1.5 shadow-sm flex items-center justify-between gap-2`}
                  >
                    <div className="flex items-center gap-1">
                      {GAME_MODES.map((m) => {
                        const isActive = m.id === currentModeId;
                        const isEnabled = cfg.enabledModes.includes(m.id);
                        return (
                          <div
                            key={m.id}
                            className={`px-2 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all ${
                              isActive
                                ? 'text-white shadow-sm'
                                : isEnabled
                                  ? 'bg-slate-100 text-slate-600'
                                  : 'bg-slate-50 text-slate-300'
                            }`}
                            style={
                              isActive ? { backgroundColor: m.accentColor } : undefined
                            }
                          >
                            <span>{m.symbol}</span>
                            <span className="hidden sm:inline">{m.shortName}</span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="text-[11px] font-bold text-slate-700 font-mono-tabular shrink-0">
                      {cfg.matchTotalQuestions > 0
                        ? `ข้อที่ ${Math.min(state.roundNumber, cfg.matchTotalQuestions)}/${cfg.matchTotalQuestions}`
                        : `ข้อที่ ${state.roundNumber}`}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 2. Center Studio Stage (Equation + Mascot Bubble + Bottom Widgets) */}
          {state.playStatus === 'match_finished' &&
          state.matchSummary &&
          cfg.obsMatchPodiumEnabled ? (
            <div className="flex-1 flex flex-col justify-center">
              <MatchFinishedPodiumOverlay
                summary={state.matchSummary}
                latestSpeech={latestSpeech}
                isSpeaking={isSpeaking}
                compact
                titleText={cfg.podiumTitleText}
                floatingEnabled={cfg.podiumFloatingEnabled}
                config={cfg}
              />
            </div>
          ) : (
            <div
              className={`relative flex-1 grid gap-2.5 ${
                aspectMode === 'wide' ? 'grid-cols-12 items-stretch' : 'grid-cols-1'
              }`}
            >
              {/* Main Question Card Column */}
              <div
                className={`flex flex-col justify-between gap-2.5 ${
                  aspectMode === 'wide' ? 'col-span-7' : ''
                }`}
              >
                <div
                  className={`relative flex-1 flex flex-col justify-between ${radiusClass} border p-4 sm:p-6 shadow-md overflow-hidden ${cardThemeClass}`}
                >
                  {cfg.roundDurationSec > 0 && (
                    <div className="absolute top-0 left-0 right-0 h-2 bg-slate-100">
                      <div
                        className="h-full transition-all duration-500"
                        style={{
                          width: `${timerPercent}%`,
                          backgroundColor:
                            state.timeLeftSec <= 5
                              ? '#FF3B5C'
                              : isFever
                                ? '#F59E0B'
                                : cfg.stageAccentColor || currentModeMeta.accentColor,
                        }}
                      />
                    </div>
                  )}

                  {/* Card Header: Game Mode + Difficulty + Points + Countdown Clock */}
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: `${currentModeMeta.accentColor}1A`,
                          color: currentModeMeta.accentColor,
                        }}
                      >
                        <ModeIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs sm:text-sm font-extrabold text-slate-900 flex flex-wrap items-center gap-1.5">
                          <span>{currentModeMeta.name}</span>
                          {cfg.showDifficultyBadge && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold">
                              {DIFFICULTY_LABELS[modeDifficulty]}
                            </span>
                          )}
                          {cfg.showQuestionPointsTag && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold font-mono-tabular">
                              +{isFever ? modePoints * 2 : modePoints}
                            </span>
                          )}
                          {isFever && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500 text-white text-[10px] font-extrabold inline-flex items-center gap-0.5">
                              <Zap className="w-3 h-3 fill-white" />
                              ×2 FEVER
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {cfg.speedBonusEnabled ? 'ตอบไวรับโบนัส +5 คะแนน' : currentModeMeta.description}
                        </div>
                      </div>
                    </div>

                    {cfg.roundDurationSec > 0 && (
                      <div
                        className={`px-3 py-1.5 rounded-xl border font-mono-tabular text-base font-extrabold flex items-center gap-1.5 shrink-0 ${
                          state.timeLeftSec <= 5
                            ? `bg-rose-50 border-rose-300 text-[#FF3B5C] ${cfg.countdownUrgentFlashEnabled ? 'animate-pulse' : ''}`
                            : 'bg-slate-50 border-slate-200 text-slate-900'
                        }`}
                      >
                        <Timer className="w-4 h-4" />
                        <span>{state.timeLeftSec}s</span>
                      </div>
                    )}
                  </div>

                  {/* Match Progress Bar inside Question Card */}
                  {cfg.showMatchProgressBar && cfg.matchTotalQuestions > 0 && (
                    <div className="mt-2 flex items-center gap-2 text-[10px] text-slate-500 font-mono-tabular">
                      <span>แมตช์ #{state.matchNumber}</span>
                      <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full transition-all duration-500"
                          style={{
                            width: `${Math.min(100, (state.roundNumber / cfg.matchTotalQuestions) * 100)}%`,
                            backgroundColor: cfg.stageAccentColor || '#FF3B5C',
                          }}
                        />
                      </div>
                      <span>
                        {Math.min(state.roundNumber, cfg.matchTotalQuestions)}/{cfg.matchTotalQuestions}
                      </span>
                    </div>
                  )}

                  {/* Countdown notices stay inside the live equation board */}
                  <div className="mb-3">
                    <GameNoticeBanner config={cfg} compact />
                  </div>
                  {state.playStatus === 'preparing' && (
                    <div className="mb-3 rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 via-white to-orange-50 p-3 sm:p-4 text-center shadow-inner">
                      <div className="text-xs sm:text-sm font-black text-amber-800">กรุณาเตรียมความพร้อม เกมกำลังจะเริ่มแล้วครับ</div>
                      <div className="mt-1 text-3xl sm:text-4xl font-black font-mono tabular-nums text-amber-600">
                        {Math.floor((state.timeLeftSec || 0) / 60).toString().padStart(2, '0')}:{((state.timeLeftSec || 0) % 60).toString().padStart(2, '0')}
                      </div>
                      <div className="mt-1 text-[10px] text-amber-700">เมื่อหมดเวลาจะเริ่มเกมพร้อมกันอัตโนมัติ</div>
                    </div>
                  )}

                  {/* Massive Equation Display */}
                  <div className="my-3 text-center">
                    {state.playStatus === 'preparing' ? (
                      <div className="py-2 text-sm font-bold text-amber-700">กำลังเตรียมโจทย์และซิงก์เวลาเริ่มเกม...</div>
                    ) : state.playStatus === 'paused' ? (
                      <div className="py-6 text-2xl font-extrabold text-amber-600">
                        พักการแข่งขันชั่วคราว
                      </div>
                    ) : state.playStatus === 'time_up' && state.revealedAnswer !== null ? (
                      <div className="py-2">
                        <div className="text-xs font-bold text-rose-600">
                          หมดเวลา! เฉลยที่ถูกต้องคือ
                        </div>
                        <div className="font-mono-tabular text-5xl sm:text-6xl font-extrabold text-slate-900 mt-1">
                          {state.revealedAnswer}
                        </div>
                      </div>
                    ) : (
                      <motion.div
                        key={currentQuestion?.id}
                        initial={
                          cfg.animatedEqPulseEnabled
                            ? { opacity: 0, scale: 0.94 }
                            : false
                        }
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.22 }}
                        className={`font-mono-tabular font-extrabold tracking-tight text-slate-950 ${eqSizeClass}`}
                      >
                        {currentQuestion?.expression || '...'}
                      </motion.div>
                    )}

                    {autoHintActive && currentQuestion && (
                      <p className="mt-2 text-xs font-bold text-amber-600">
                        คำใบ้อัตโนมัติ: {currentQuestion.hint}
                      </p>
                    )}
                  </div>

                  {/* Mascot + Speech Bubble + Custom Stickers */}
                  {(cfg.obsMascotBubbleEnabled || (cfg.obsStickersEnabled && cfg.stickers.length > 0)) && (
                    <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        {!mascotFailed && (
                          <img
                            src={mascotUrl}
                            alt="มาสคอตประจำห้อง"
                            referrerPolicy="no-referrer"
                            onError={() => setMascotFailed(true)}
                            className={`w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0 ${
                              cfg.stickerFloatEnabled ? 'animate-float-slow' : ''
                            }`}
                          />
                        )}
                        {cfg.obsMascotBubbleEnabled && (
                          <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-700 min-w-0 flex-1 flex items-center gap-2">
                            {isSpeaking ? (
                              <AudioLines className="w-4 h-4 text-[#FF3B5C] shrink-0 animate-pulse" />
                            ) : (
                              <Volume2 className="w-4 h-4 text-sky-600 shrink-0" />
                            )}
                            <span className="line-clamp-2 font-medium">
                              {mascotSpeechText}
                            </span>
                          </div>
                        )}
                      </div>

                      {cfg.obsStickersEnabled && cfg.stickers.length > 0 && (
                        <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                          {cfg.stickers.slice(0, 3).map((stk) => (
                            <div
                              key={stk.id}
                              title={stk.label}
                              className={`w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 p-1 flex items-center justify-center ${
                                cfg.stickerFloatEnabled ? 'animate-float-slow' : ''
                              }`}
                            >
                              <GiftImage src={stk.imageUrl} alt={stk.label} className="w-7 h-7" />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Winner Celebration Overlay */}
                  <AnimatePresence>
                    {cfg.obsWinnerOverlayEnabled &&
                      state.playStatus === 'round_winner' &&
                      state.lastWinner && (
                        <motion.div
                          key={state.lastWinner.questionId}
                          initial={{ opacity: 0, scale: 0.94 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.94 }}
                          transition={{ duration: 0.2 }}
                          className="absolute inset-0 z-20 bg-white/95 backdrop-blur-md p-5 flex flex-col justify-center items-center text-center border-2 border-emerald-400 rounded-3xl"
                        >
                          <div className="text-xs font-extrabold text-emerald-600 flex items-center gap-1.5 mb-2">
                            <Sparkles className="w-4 h-4" />
                            <span>มีคนตอบถูกแล้ว! กำลังไปข้อถัดไป...</span>
                          </div>

                          <PlayerAvatar
                            src={state.lastWinner.avatarUrl}
                            name={state.lastWinner.nickname}
                            sizeClass="w-20 h-20 text-2xl"
                            ringClass="ring-4 ring-emerald-400"
                          />

                          <h3 className="mt-2.5 text-xl font-extrabold text-slate-900 truncate max-w-full flex items-center gap-2">
                            <span>{state.lastWinner.nickname}</span>
                            {state.lastWinner.streakCount >= 2 && (
                              <span className="text-xs font-bold text-amber-600 inline-flex items-center gap-0.5">
                                <Flame className="w-3.5 h-3.5" />
                                {state.lastWinner.streakCount}
                              </span>
                            )}
                          </h3>
                          <p className="text-sm font-bold text-emerald-600 font-mono-tabular">
                            คำตอบ {state.lastWinner.answer} · +{state.lastWinner.pointsEarned} คะแนน
                            {state.lastWinner.isFever ? ' (×2!)' : ''}
                          </p>

                          <div className="mt-2.5 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 max-w-full flex items-center gap-2">
                            {isSpeaking ? (
                              <AudioLines className="w-4 h-4 text-[#FF3B5C] shrink-0 animate-pulse" />
                            ) : (
                              <Volume2 className="w-4 h-4 text-[#FF3B5C] shrink-0" />
                            )}
                            <span className="line-clamp-2 text-left">
                              {latestSpeech?.text || state.lastWinner.aiScript}
                            </span>
                          </div>
                        </motion.div>
                      )}
                  </AnimatePresence>
                </div>

                {/* Active Gift Banner / Social Alert */}
                <AnimatePresence>
                  {cfg.obsGiftPopupEnabled && state.activeGift && (
                    <motion.div
                      key={state.activeGift.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 via-white to-rose-50 px-4 py-2.5 shadow-md flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <GiftImage
                          src={state.activeGift.giftPictureUrl}
                          alt={state.activeGift.giftName}
                          className="w-11 h-11"
                        />
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-amber-600 flex items-center gap-1">
                            <Gift className="w-3.5 h-3.5" />
                            <span>ส่งของขวัญ {state.activeGift.giftName}</span>
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <PlayerAvatar
                              src={state.activeGift.avatarUrl}
                              name={state.activeGift.nickname}
                              sizeClass="w-5 h-5 text-[10px]"
                            />
                            <span className="text-sm font-extrabold text-slate-900 truncate">
                              {state.activeGift.nickname}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="font-mono-tabular text-2xl font-extrabold text-amber-600 shrink-0">
                        ×{state.activeGift.repeatCount}
                      </div>
                    </motion.div>
                  )}

                  {cfg.obsSocialAlertEnabled &&
                    !state.activeGift &&
                    state.lastSocialAlert && (
                      <motion.div
                        key={state.lastSocialAlert.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="rounded-xl border border-sky-200 bg-white/95 px-3 py-2 shadow-sm flex items-center gap-2.5"
                      >
                        <PlayerAvatar
                          src={state.lastSocialAlert.avatarUrl}
                          name={state.lastSocialAlert.nickname}
                          sizeClass="w-7 h-7 text-[10px]"
                        />
                        <div className="text-xs font-semibold text-slate-800 flex items-center gap-1.5 truncate">
                          {state.lastSocialAlert.eventType === 'follow' ? (
                            <UserPlus className="w-3.5 h-3.5 text-[#FF3B5C] shrink-0" />
                          ) : state.lastSocialAlert.eventType === 'like' ? (
                            <Heart className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                          )}
                          <span className="truncate">
                            <strong>{state.lastSocialAlert.nickname}</strong>{' '}
                            {state.lastSocialAlert.comment}
                          </span>
                        </div>
                      </motion.div>
                    )}
                </AnimatePresence>
              </div>

              {/* Side / Bottom Studio Modules Column (Leaderboard + Live Chat + Recent Gifts) */}
              {(cfg.obsLeaderboardEnabled ||
                cfg.obsLiveChatEnabled ||
                cfg.obsRecentGiftsEnabled) && (
                <div
                  className={`flex flex-col justify-between gap-2.5 ${
                    aspectMode === 'wide' ? 'col-span-5' : ''
                  }`}
                >
                  {/* Compact Leaderboard */}
                  {cfg.obsLeaderboardEnabled && (
                    <div className="rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-sm p-3 shadow-sm">
                      <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-100">
                        <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                          <Trophy className="w-4 h-4 text-amber-500" />
                          <span>ตารางคะแนนสดในห้อง</span>
                        </div>
                        <span className="text-[11px] text-slate-500 font-mono-tabular">
                          Top {topPlayers.length || obsRankLimit}
                        </span>
                      </div>

                      {topPlayers.length === 0 ? (
                        <p className="text-xs text-slate-400 py-2.5 text-center">
                          ยังไม่มีผู้ทำคะแนน · ตอบถูกคนแรกรับมงกุฎเลย!
                        </p>
                      ) : (
                        <div className="mt-2 space-y-1">
                          {topPlayers.map((entry, idx) => {
                            const rank = idx + 1;
                            return (
                              <div
                                key={entry.uniqueId}
                                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border ${
                                  rank === 1
                                    ? 'bg-amber-50/90 border-amber-200'
                                    : 'bg-slate-50/80 border-slate-100'
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="w-5 text-center font-mono-tabular text-xs font-extrabold text-slate-600 shrink-0 flex items-center justify-center">
                                    {rank === 1 ? (
                                      <Crown className="w-3.5 h-3.5 text-amber-500" />
                                    ) : (
                                      `#${rank}`
                                    )}
                                  </span>
                                  <PlayerAvatar
                                    src={entry.avatarUrl}
                                    name={entry.nickname}
                                    sizeClass="w-6 h-6 text-[10px]"
                                  />
                                  <span className="text-xs font-bold text-slate-900 truncate">
                                    {entry.nickname}
                                  </span>
                                  {cfg.leaderboardShowGiftsEnabled &&
                                    entry.lastGiftImageUrl && (
                                      <GiftImage
                                        src={entry.lastGiftImageUrl}
                                        alt={entry.lastGiftName || 'ของขวัญ'}
                                        className="w-4 h-4 shrink-0"
                                      />
                                    )}
                                </div>
                                <span className="font-mono-tabular text-xs font-extrabold text-slate-900 shrink-0">
                                  {entry.score.toLocaleString()}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Mini Live Chat + Recent Gifts Row/Stack */}
                  <div
                    className={`grid gap-2.5 ${
                      aspectMode === 'vertical' &&
                      cfg.obsLiveChatEnabled &&
                      cfg.obsRecentGiftsEnabled
                        ? 'grid-cols-2'
                        : 'grid-cols-1'
                    }`}
                  >
                    {cfg.obsLiveChatEnabled && (
                      <div className="rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-sm p-3 shadow-sm">
                        <div className="text-[11px] font-extrabold text-slate-900 flex items-center gap-1.5 pb-1.5 border-b border-slate-100">
                          <MessageSquare className="w-3.5 h-3.5 text-sky-600" />
                          <span>แชทสดล่าสุด</span>
                        </div>
                        <div className="mt-1.5 space-y-1.5">
                          {recentChats.length === 0 ? (
                            <p className="text-[11px] text-slate-400 py-2 text-center">
                              รอคอมเมนต์จากห้องไลฟ์...
                            </p>
                          ) : (
                            recentChats.map((chat) => (
                              <div
                                key={chat.id}
                                className={`flex items-center gap-1.5 text-[11px] px-2 py-1 rounded-lg ${
                                  chat.isWinner
                                    ? 'bg-emerald-50 text-emerald-900 font-semibold'
                                    : 'bg-slate-50 text-slate-700'
                                }`}
                              >
                                <PlayerAvatar
                                  src={chat.avatarUrl}
                                  name={chat.nickname}
                                  sizeClass="w-5 h-5 text-[9px]"
                                />
                                <span className="font-bold truncate max-w-[75px]">
                                  {chat.nickname}:
                                </span>
                                <span className="truncate flex-1">{chat.comment}</span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}

                    {cfg.obsRecentGiftsEnabled && (
                      <div className="rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-sm p-3 shadow-sm">
                        <div className="text-[11px] font-extrabold text-slate-900 flex items-center gap-1.5 pb-1.5 border-b border-slate-100">
                          <Gift className="w-3.5 h-3.5 text-amber-500" />
                          <span>ของขวัญเข้าห้องล่าสุด</span>
                        </div>
                        {recentGifts.length === 0 ? (
                          <div className="py-2 flex items-center justify-center gap-2 opacity-75">
                            <GiftImage
                              src="/src/assets/images/gift_rose_1796579310040.jpg"
                              alt="Rose"
                              className="w-6 h-6"
                            />
                            <GiftImage
                              src="/src/assets/images/gift_crown_1796579310356.jpg"
                              alt="Crown"
                              className="w-6 h-6"
                            />
                            <GiftImage
                              src="/src/assets/images/gift_galaxy_1796579311399.jpg"
                              alt="Galaxy"
                              className="w-6 h-6"
                            />
                          </div>
                        ) : (
                          <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                            {recentGifts.map((g) => (
                              <div
                                key={g.id}
                                className="flex items-center gap-1.5 bg-amber-50/70 border border-amber-200/70 rounded-lg px-2 py-1 min-w-0"
                              >
                                <GiftImage
                                  src={g.giftPictureUrl}
                                  alt={g.giftName}
                                  className="w-6 h-6 shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="text-[10px] font-bold text-slate-900 truncate">
                                    {g.nickname}
                                  </div>
                                  <div className="text-[9px] text-amber-700 font-mono-tabular">
                                    ×{g.repeatCount}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. Live Marquee Ticker inside OBS Frame */}
          {cfg.tickerEnabled && (
            <div className="rounded-xl bg-white/95 border border-slate-200 px-3 py-1.5 overflow-hidden shadow-sm">
              <div className="animate-marquee text-[11px] font-semibold text-slate-700 gap-8">
                <span>
                  {cfg.tickerText}
                  {topLeader &&
                    ` · อันดับ 1 ตอนนี้: ${topLeader.nickname} (${topLeader.score.toLocaleString()} คะแนน)`}
                </span>
                <span aria-hidden="true">
                  {cfg.tickerText}
                  {topLeader &&
                    ` · อันดับ 1 ตอนนี้: ${topLeader.nickname} (${topLeader.score.toLocaleString()} คะแนน)`}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
