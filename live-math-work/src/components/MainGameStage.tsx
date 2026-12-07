import { FormEvent, useEffect, useState } from 'react';
import {
  AudioLines,
  Calculator,
  Clock,
  Divide,
  Eye,
  Flame,
  Gift,
  Heart,
  HelpCircle,
  Megaphone,
  MessageSquare,
  Minus,
  MonitorPlay,
  Music,
  Pause,
  Play,
  Plus,
  Radio,
  Send,
  SkipForward,
  Sparkles,
  UserPlus,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AiSpeechPayload,
  GameModeId,
  GameConfig,
  ServerGameState,
} from '../types/game.ts';
import { GAME_MODE_MAP, GAME_MODES } from '../utils/mathEngine.ts';
import { GiftImage } from './GiftImage.tsx';
import { LeaderboardSection } from './LeaderboardSection.tsx';
import { MatchFinishedPodiumOverlay } from './MatchFinishedPodiumOverlay.tsx';
import { PlayerAvatar } from './PlayerAvatar.tsx';
import { StudioBackdropLayer } from './StudioBackdropLayer.tsx';
import { GameNoticeBanner } from './GameNoticeBanner.tsx';

interface MainGameStageProps {
  state: ServerGameState;
  latestSpeech: AiSpeechPayload | null;
  isSpeaking: boolean;
  onOpenAdmin: () => void;
  onUpdateConfig: (partial: Partial<GameConfig>) => Promise<void>;
  onOpenObs: () => void;
  onControl: (
    action:
      | 'start'
      | 'pause'
      | 'resume'
      | 'next'
      | 'switch_mode'
      | 'trigger_fever'
      | 'finish_match'
      | 'new_match',
    mode?: GameModeId
  ) => void;
  onLocalAnswer: (nickname: string, answerText: string) => Promise<void>;
}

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

const DIFFICULTY_LABELS: Record<string, string> = {
  easy: 'ระดับง่าย',
  medium: 'ระดับปานกลาง',
  hard: 'ระดับท้าทาย',
};

export function MainGameStage({
  state,
  latestSpeech,
  isSpeaking,
  onOpenAdmin,
  onUpdateConfig,
  onOpenObs,
  onControl,
  onLocalAnswer,
}: MainGameStageProps) {
  const [playerName, setPlayerName] = useState('ผู้เล่นหน้าจอ');
  const [answerInput, setAnswerInput] = useState('');
  const [manualHint, setManualHint] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [mascotFailed, setMascotFailed] = useState(false);
  const [typedBanner, setTypedBanner] = useState('');

  useEffect(() => {
    const text = state.config.pinnedBannerText || '';
    setTypedBanner('');
    if (!text) return;
    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setTypedBanner(text.slice(0, index));
      if (index >= text.length) window.clearInterval(timer);
    }, 34);
    return () => window.clearInterval(timer);
  }, [state.config.pinnedBannerText]);


  const currentQuestion = state.currentQuestion;
  const currentModeId = currentQuestion?.mode || 'addition';
  const currentModeMeta = GAME_MODE_MAP[currentModeId];
  const ModeIcon = getModeIcon(currentModeId);
  const isFever = Boolean(currentQuestion?.isFeverRound);

  const autoHintActive =
    state.config.autoHintEnabled &&
    state.config.roundDurationSec > 0 &&
    state.timeLeftSec <= 10 &&
    state.playStatus === 'playing';
  const showHint = manualHint || autoHintActive;

  const timerPercent =
    state.config.roundDurationSec > 0
      ? Math.max(
          0,
          Math.min(100, (state.timeLeftSec / state.config.roundDurationSec) * 100)
        )
      : 100;

  const handleSubmitAnswer = async (e: FormEvent) => {
    e.preventDefault();
    if (!answerInput.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onLocalAnswer(playerName.trim() || 'ผู้เล่นหน้าจอ', answerInput.trim());
      setAnswerInput('');
      setManualHint(false);
    } finally {
      setSubmitting(false);
    }
  };

  const mascotUrl =
    state.config.customMascotUrl ||
    '/src/assets/images/mascot_owl_light_1796579948394.jpg';

  const topLeader = state.leaderboard[0];
  const cfg = state.config;
  const radiusClass = cfg.stageBorderRadius || 'rounded-3xl';
  const eqSizeClass =
    cfg.equationFontSize === 'md'
      ? 'text-4xl sm:text-5xl xl:text-6xl'
      : cfg.equationFontSize === 'xl'
        ? 'text-6xl sm:text-7xl xl:text-8xl'
        : 'text-5xl sm:text-6xl xl:text-7xl';

  const cardThemeClass = isFever
    ? 'border-amber-400 bg-gradient-to-br from-amber-50/90 via-white to-rose-50/80 ring-2 ring-amber-400/20'
    : cfg.stageCardStyle === 'neon' || cfg.neonAccentBorderEnabled
      ? 'border-sky-400 bg-white/95 shadow-[0_0_24px_rgba(56,189,248,0.22)]'
      : cfg.stageCardStyle === 'gold'
        ? 'border-amber-300 bg-gradient-to-br from-amber-50/70 via-white to-white'
        : cfg.smoothCardGlassEnabled || cfg.stageCardStyle === 'glass'
          ? 'border-slate-200/90 bg-white/85 backdrop-blur-md'
          : 'border-slate-200 bg-white';

  const modePoints =
    cfg.modeSettings?.[currentModeId]?.points || cfg.pointsPerCorrect;
  const modeDifficulty =
    cfg.modeSettings?.[currentModeId]?.difficulty || cfg.difficulty;

  return (
    <div className="relative isolate min-h-[calc(100vh-4rem)] overflow-hidden bg-[#F8FAFC]">
      <StudioBackdropLayer config={cfg} isFever={isFever} />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
        {/* Optional Host Pinned Announcement Banner */}
        {state.config.pinnedBannerEnabled && state.config.pinnedBannerText && (
          <div className="mb-4 rounded-xl bg-gradient-to-r from-[#FF3B5C] to-amber-500 text-white px-4 py-2.5 flex items-center justify-center gap-2.5 text-xs sm:text-sm font-bold shadow-sm">
            <Megaphone className="w-4 h-4 shrink-0" />
            <span className="truncate typewriter-text">{typedBanner}<span className="typing-caret">|</span></span>
          </div>
        )}
        {/* Clean Unboxed Metadata Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
              {state.config.arenaTitle}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                <Radio
                  className={`w-3.5 h-3.5 ${
                    state.connectionStatus === 'connected'
                      ? 'text-emerald-500'
                      : state.connectionStatus === 'connecting'
                        ? 'text-amber-500'
                        : 'text-slate-400'
                  }`}
                />
                {state.connectionStatus === 'connected'
                  ? `เชื่อมต่อ @${state.channelHandle} อยู่`
                  : state.connectionStatus === 'connecting'
                    ? `กำลังเชื่อมต่อ @${state.channelHandle}...`
                    : 'ยังไม่ได้เชื่อมต่อช่อง TikTok Live'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono-tabular">
                <Eye className="w-3.5 h-3.5 text-slate-400" />
                {state.viewerCount.toLocaleString()} คนดู
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono-tabular">
                <Heart className="w-3.5 h-3.5 text-rose-500" />
                {state.likeCount.toLocaleString()} ถูกใจ
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular font-semibold text-slate-800">
                {state.config.matchTotalQuestions > 0
                  ? `แมตช์ #${state.matchNumber} · ข้อที่ ${Math.min(state.roundNumber, state.config.matchTotalQuestions)}/${state.config.matchTotalQuestions}`
                  : `ข้อรวม #${state.roundNumber}`}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {DIFFICULTY_LABELS[
                  state.config.modeSettings?.[currentModeId]?.difficulty ||
                    state.config.difficulty
                ]}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Music className="w-3.5 h-3.5 text-slate-400" />
                {state.config.bgmEnabled ? 'เพลงเปิดอยู่' : 'ปิดเพลง'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onControl('trigger_fever')}
              className="px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-xs font-bold text-white flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-sm"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>เรียกรอบโบนัส ×2</span>
            </button>
            <button
              type="button"
              onClick={onOpenObs}
              className="px-3.5 py-2 rounded-lg bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <MonitorPlay className="w-3.5 h-3.5 text-rose-400" />
              <span>หน้าเฉพาะ OBS</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onControl(state.playStatus === 'paused' || state.playStatus === 'idle' ? 'resume' : 'pause')
              }
              className="px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-sm"
            >
              {state.playStatus === 'paused' || state.playStatus === 'idle' ? (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{state.playStatus === 'idle' ? 'เริ่มเกม' : 'เล่นต่อ'}</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 text-amber-500" />
                  <span>{state.playStatus === 'preparing' ? 'ยกเลิกการเตรียม' : 'พักเกม'}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onControl('next')}
              className="px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-sm"
            >
              <SkipForward className="w-3.5 h-3.5 text-sky-600" />
              <span>ข้ามข้อ</span>
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="px-3.5 py-2 rounded-lg bg-[#FF3B5C] text-xs font-semibold text-white hover:bg-[#e33250] whitespace-nowrap cursor-pointer"
            >
              ตั้งค่าหลังบ้าน
            </button>
          </div>
        </div>

        {/* 5 Math Games Selector Strip */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {GAME_MODES.map((mode) => {
            const Icon = getModeIcon(mode.id);
            const isActive = mode.id === currentModeId;
            const isEnabled = state.config.enabledModes.includes(mode.id);

            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onControl('switch_mode', mode.id)}
                className={`text-left px-3.5 py-2.5 rounded-xl border transition-all cursor-pointer flex items-center gap-3 ${
                  isActive
                    ? 'bg-white border-[#FF3B5C] text-slate-900 shadow-sm ring-2 ring-[#FF3B5C]/15'
                    : isEnabled
                      ? 'bg-white/90 border-slate-200 text-slate-700 hover:border-slate-300'
                      : 'bg-slate-100/80 border-slate-200/70 text-slate-400 hover:text-slate-600'
                }`}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 font-bold"
                  style={{
                    backgroundColor: isActive ? mode.accentColor : `${mode.accentColor}1A`,
                    color: isActive ? '#FFFFFF' : mode.accentColor,
                  }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">
                    เกม {mode.index} · {mode.shortName}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {isActive ? 'กำลังเล่นอยู่' : isEnabled ? 'เปิดใช้งาน' : 'ปิดไว้'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Main 12-Column Arena Grid */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left / Center Primary Game Stage (8 cols) */}
          <div className="lg:col-span-8 space-y-5">
            {state.playStatus === 'match_finished' && state.matchSummary ? (
              <MatchFinishedPodiumOverlay
                summary={state.matchSummary}
                latestSpeech={latestSpeech}
                isSpeaking={isSpeaking}
                onStartNewMatch={() => onControl('new_match')}
                titleText={cfg.podiumTitleText}
                floatingEnabled={cfg.podiumFloatingEnabled}
                config={cfg}
              />
            ) : (
            <div
              className={`relative ${radiusClass} border p-6 sm:p-8 shadow-sm overflow-hidden transition-colors ${cardThemeClass}`}
            >
              {/* Countdown Progress Bar */}
              {state.config.roundDurationSec > 0 && (
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-slate-100">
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

              {/* Mode Header & Timer */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: `${currentModeMeta.accentColor}1A`,
                      color: currentModeMeta.accentColor,
                    }}
                  >
                    <ModeIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 flex flex-wrap items-center gap-2">
                      <span>{currentModeMeta.name}</span>
                      {cfg.showDifficultyBadge && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                          {DIFFICULTY_LABELS[modeDifficulty]}
                        </span>
                      )}
                      {cfg.showQuestionPointsTag && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono-tabular">
                          +{isFever ? modePoints * 2 : modePoints} แต้ม
                        </span>
                      )}
                      {isFever && (
                        <span className="text-xs font-extrabold text-amber-600 inline-flex items-center gap-1">
                          <Zap className="w-4 h-4 fill-amber-500 text-amber-500" />
                          รอบโบนัส คะแนน ×2
                        </span>
                      )}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {currentModeMeta.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setManualHint((prev) => !prev)}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4 text-amber-500" />
                    <span>{showHint ? 'ซ่อนคำใบ้' : 'ดูคำใบ้'}</span>
                  </button>

                  {state.config.roundDurationSec > 0 && (
                    <div
                      className={`font-mono-tabular text-lg sm:text-xl font-extrabold flex items-center gap-1.5 ${
                        state.timeLeftSec <= 5
                          ? `text-[#FF3B5C] ${cfg.countdownUrgentFlashEnabled ? 'animate-pulse' : ''}`
                          : 'text-slate-900'
                      }`}
                    >
                      <Clock className="w-5 h-5 text-slate-400" />
                      <span>{state.timeLeftSec}s</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Match Progress Bar */}
              {cfg.showMatchProgressBar && cfg.matchTotalQuestions > 0 && (
                <div className="mt-3 flex items-center gap-2.5 text-[11px] text-slate-500 font-mono-tabular">
                  <span>
                    แมตช์ #{state.matchNumber} · ข้อที่{' '}
                    {Math.min(state.roundNumber, cfg.matchTotalQuestions)}/{cfg.matchTotalQuestions}
                  </span>
                  <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, (state.roundNumber / cfg.matchTotalQuestions) * 100)}%`,
                        backgroundColor: cfg.stageAccentColor || '#FF3B5C',
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Center Equation + Mascot Row */}
              <div className="my-8 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex-1 min-w-0 text-center sm:text-left">
                  <div className="mb-4">
                    <GameNoticeBanner config={cfg} compact />
                  </div>
                  {state.playStatus === 'preparing' && (
                    <div className="mb-4 rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 via-white to-orange-50 p-4 sm:p-5 text-center shadow-inner">
                      <div className="text-sm sm:text-base font-black text-amber-800">กรุณาเตรียมความพร้อม เกมกำลังจะเริ่มแล้วครับ</div>
                      <div className="mt-1 text-4xl sm:text-5xl font-black font-mono tabular-nums text-amber-600">
                        {Math.floor((state.timeLeftSec || 0) / 60).toString().padStart(2, '0')}:{((state.timeLeftSec || 0) % 60).toString().padStart(2, '0')}
                      </div>
                      <div className="mt-1 text-xs text-amber-700">เมื่อหมดเวลาจะเริ่มเกมพร้อมกันอัตโนมัติ</div>
                    </div>
                  )}
                  <p className="text-xs font-medium text-slate-500 mb-2">
                    {cfg.stageSubtitle || 'พิมพ์คำตอบที่เป็นตัวเลขในคอมเมนต์ TikTok Live ได้เลย'}
                  </p>
                  {state.playStatus === 'preparing' ? (
                    <div className="py-6 text-2xl sm:text-3xl font-extrabold text-amber-600">
                      เตรียมตัวให้พร้อม อีกไม่นานเกมจะเริ่มแล้ว!
                    </div>
                  ) : state.playStatus === 'paused' ? (
                    <div className="py-6 text-3xl sm:text-4xl font-extrabold text-amber-600">
                      พักการแข่งขันชั่วคราว
                    </div>
                  ) : state.playStatus === 'time_up' && state.revealedAnswer !== null ? (
                    <div className="py-4">
                      <div className="text-sm font-bold text-rose-600 mb-1">
                        หมดเวลาแล้ว! เฉลยคำตอบคือ
                      </div>
                      <div className="font-mono-tabular text-5xl sm:text-6xl font-extrabold text-slate-900">
                        {state.revealedAnswer}
                      </div>
                    </div>
                  ) : (
                    <motion.div
                      key={currentQuestion?.id}
                      initial={cfg.animatedEqPulseEnabled ? { opacity: 0, y: 8, scale: 0.96 } : false}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.22 }}
                      className={`font-mono-tabular font-extrabold tracking-tight text-slate-950 ${eqSizeClass}`}
                    >
                      {currentQuestion?.expression || '...'}
                    </motion.div>
                  )}

                  {showHint && currentQuestion && state.playStatus === 'playing' && (
                    <p className="mt-3 text-sm text-amber-600 font-semibold">
                      คำใบ้: {currentQuestion.hint}
                    </p>
                  )}
                </div>

                {/* Mascot / Custom Channel Graphic */}
                <div className="shrink-0 flex flex-col items-center">
                  {!mascotFailed ? (
                    <img
                      src={mascotUrl}
                      alt="มาสคอตประจำเกมไลฟ์"
                      referrerPolicy="no-referrer"
                      onError={() => setMascotFailed(true)}
                      className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover border border-slate-200 shadow-sm animate-float-slow bg-white"
                    />
                  ) : (
                    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center">
                      <Calculator className="w-12 h-12 text-amber-500" />
                    </div>
                  )}
                </div>
              </div>

              {/* Winner Alert Overlay right inside the Question Card */}
              <AnimatePresence>
                {state.playStatus === 'round_winner' && state.lastWinner && (
                  <motion.div
                    key={state.lastWinner.questionId}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.2 }}
                    className="mb-6 rounded-2xl border-2 border-emerald-400 bg-gradient-to-r from-emerald-50 via-white to-amber-50 p-5 shadow-sm"
                  >
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <PlayerAvatar
                          src={state.lastWinner.avatarUrl}
                          name={state.lastWinner.nickname}
                          sizeClass="w-16 h-16 text-2xl"
                          ringClass="ring-3 ring-emerald-400"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-emerald-600 flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4" />
                            <span>แจ้งเตือนผู้ตอบถูก! กำลังเปลี่ยนไปเกมถัดไป...</span>
                          </div>
                          <h3 className="text-xl font-extrabold text-slate-900 truncate flex items-center gap-2">
                            <span>{state.lastWinner.nickname}</span>
                            {state.lastWinner.streakCount >= 2 && (
                              <span className="text-xs font-bold text-amber-600 inline-flex items-center gap-1">
                                <Flame className="w-3.5 h-3.5" />
                                {state.lastWinner.streakCount} ติด
                              </span>
                            )}
                          </h3>
                          <p className="text-xs text-slate-600 font-mono-tabular">
                            คำตอบ {state.lastWinner.answer} · ใช้เวลา{' '}
                            {(state.lastWinner.timeTakenMs / 1000).toFixed(1)} วินาที
                            {state.lastWinner.streakBonus > 0 &&
                              ` · โบนัสสตรีค +${state.lastWinner.streakBonus}`}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-mono-tabular text-2xl font-extrabold text-emerald-600">
                          +{state.lastWinner.pointsEarned} คะแนน
                        </div>
                        {state.lastWinner.isFever && (
                          <div className="text-xs font-bold text-amber-600">
                            คูณ 2 รอบโบนัส!
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Social Welcome / Follow / Like Alert Toast */}
              <AnimatePresence>
                {state.lastSocialAlert && (
                  <motion.div
                    key={state.lastSocialAlert.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="mb-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 flex items-center gap-3"
                  >
                    <PlayerAvatar
                      src={state.lastSocialAlert.avatarUrl}
                      name={state.lastSocialAlert.nickname}
                      sizeClass="w-8 h-8 text-xs"
                    />
                    <div className="text-xs sm:text-sm font-semibold text-slate-800 flex items-center gap-2 truncate">
                      {state.lastSocialAlert.eventType === 'follow' ? (
                        <UserPlus className="w-4 h-4 text-[#FF3B5C] shrink-0" />
                      ) : state.lastSocialAlert.eventType === 'like' ? (
                        <Heart className="w-4 h-4 text-rose-500 shrink-0" />
                      ) : (
                        <Sparkles className="w-4 h-4 text-sky-600 shrink-0" />
                      )}
                      <span className="truncate">
                        <strong>{state.lastSocialAlert.nickname}</strong>{' '}
                        {state.lastSocialAlert.comment}
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Custom Stickers Strip */}
              {state.config.stickers.length > 0 && (
                <div className="mb-5 flex flex-wrap items-center gap-2.5 pt-4 border-t border-slate-100">
                  <span className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>รูปตกแต่งเวที:</span>
                  </span>
                  {state.config.stickers.map((stk) => (
                    <div
                      key={stk.id}
                      className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1"
                    >
                      <GiftImage
                        src={stk.imageUrl}
                        alt={stk.label}
                        className="w-6 h-6"
                      />
                      <span className="text-xs text-slate-700 font-medium max-w-[120px] truncate">
                        {stk.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Local Play / Quick Test Input */}
              <form
                onSubmit={handleSubmitAnswer}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-4 border-t border-slate-100"
              >
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="ชื่อผู้เล่น"
                  aria-label="ชื่อผู้เล่นทดสอบ"
                  className="sm:w-44 px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#FF3B5C]"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  value={answerInput}
                  onChange={(e) => setAnswerInput(e.target.value)}
                  placeholder="พิมพ์คำตอบที่นี่เพื่อเล่นหรือทดสอบระบบ..."
                  aria-label="ช่องพิมพ์คำตอบ"
                  className="flex-1 px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#FF3B5C] font-mono-tabular"
                />
                <button
                  type="submit"
                  disabled={submitting || !answerInput.trim()}
                  className="px-5 py-2.5 rounded-lg bg-[#FF3B5C] hover:bg-[#e33250] disabled:opacity-50 text-sm font-semibold text-white flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>ส่งคำตอบ</span>
                </button>
              </form>
            </div>
            )}

            {/* AI Voice Script Banner */}
            {state.lastWinner && (
              <div className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-sm flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#FF3B5C] flex items-center justify-center shrink-0">
                  {isSpeaking ? (
                    <AudioLines className="w-5 h-5 animate-pulse" />
                  ) : (
                    <Volume2 className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-slate-500 flex items-center gap-2">
                    <span>ข้อความเอไออ่านออกเสียง ({state.config.aiVoiceName})</span>
                    {isSpeaking && (
                      <span className="text-[#FF3B5C] font-bold">กำลังอ่าน...</span>
                    )}
                  </div>
                  <p className="text-sm sm:text-base text-slate-900 font-medium mt-0.5 leading-relaxed">
                    {latestSpeech?.text || state.lastWinner.aiScript}
                  </p>
                  {latestSpeech?.error && (
                    <p className="text-xs text-amber-600 mt-1">
                      หมายเหตุเสียง AI: {latestSpeech.error}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Real TikTok Gift Celebration Overlay Card */}
            <AnimatePresence>
              {state.activeGift && (
                <motion.div
                  key={state.activeGift.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 via-white to-rose-50 p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <GiftImage
                      src={state.activeGift.giftPictureUrl}
                      alt={state.activeGift.giftName}
                      className="w-20 h-20"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-amber-600 flex items-center gap-1.5">
                        <Gift className="w-4 h-4" />
                        <span>ได้รับของขวัญจาก TikTok Live!</span>
                      </div>
                      <div className="mt-1 flex items-center gap-2.5">
                        <PlayerAvatar
                          src={state.activeGift.avatarUrl}
                          name={state.activeGift.nickname}
                          sizeClass="w-8 h-8 text-xs"
                        />
                        <span className="text-lg font-extrabold text-slate-900 truncate">
                          {state.activeGift.nickname}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mt-0.5">
                        ส่ง <strong className="text-slate-900">{state.activeGift.giftName}</strong> ·{' '}
                        <span className="font-mono-tabular text-amber-600 font-bold">
                          {state.activeGift.totalDiamonds} เพชร
                        </span>
                        {state.activeGift.bonusPoints > 0 && (
                          <span className="text-emerald-600 font-semibold">
                            {' '}
                            (+{state.activeGift.bonusPoints} คะแนนพิเศษ)
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="font-mono-tabular text-4xl font-extrabold text-amber-600 shrink-0">
                    ×{state.activeGift.repeatCount}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Sidebar: Compact In-Frame Leaderboard + Live Chat + Gift History (4 cols) */}
          <div className="lg:col-span-4 space-y-5">
            <LeaderboardSection
              entries={state.leaderboard}
              variant="compact"
              maxCompactItems={5}
            />

            {state.config.showLiveChat && (
              <div className="rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-sm p-4 shadow-sm">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-sky-600" />
                    <span>แชทและกิจกรรมสด</span>
                  </h3>
                  <span className="text-xs text-slate-500 font-mono-tabular">
                    {state.recentChats.length} รายการ
                  </span>
                </div>

                <div className="mt-2.5 space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {state.recentChats.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center">
                      ยังไม่มีคอมเมนต์เข้ามา พิมพ์คำตอบในไลฟ์สดหรือทดลองส่งคำตอบได้เลย
                    </p>
                  ) : (
                    state.recentChats.map((chat) => (
                      <div
                        key={chat.id}
                        className={`flex items-start gap-2.5 p-2 rounded-xl border ${
                          chat.isWinner
                            ? 'bg-emerald-50 border-emerald-200'
                            : chat.eventType && chat.eventType !== 'chat'
                              ? 'bg-sky-50/70 border-sky-100'
                              : 'bg-slate-50 border-slate-100'
                        }`}
                      >
                        <PlayerAvatar
                          src={chat.avatarUrl}
                          name={chat.nickname}
                          sizeClass="w-8 h-8 text-xs"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-800 truncate">
                              {chat.nickname}
                            </span>
                            {chat.isWinner && (
                              <span className="text-[11px] font-bold text-emerald-600 shrink-0">
                                ถูกต้อง!
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-slate-900 break-words font-mono-tabular">
                            {chat.comment}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-sm p-4 shadow-sm">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Gift className="w-4 h-4 text-amber-500" />
                  <span>ของขวัญล่าสุด (รูปจริง)</span>
                </h3>
                <span className="text-xs text-slate-500 font-mono-tabular">
                  {state.giftHistory.length} รายการ
                </span>
              </div>

              <div className="mt-2.5 space-y-2 max-h-[200px] overflow-y-auto pr-1">
                {state.giftHistory.length === 0 ? (
                  <p className="text-xs text-slate-400 py-5 text-center">
                    เมื่อมีผู้ชมส่งของขวัญ รูปของขวัญจริงและชื่อผู้ส่งจะขึ้นที่นี่
                  </p>
                ) : (
                  state.giftHistory.slice(0, 6).map((g) => (
                    <div
                      key={g.id}
                      className="flex items-center justify-between gap-3 p-2 rounded-xl bg-slate-50 border border-slate-100"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <GiftImage
                          src={g.giftPictureUrl}
                          alt={g.giftName}
                          className="w-10 h-10"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">
                            {g.nickname}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {g.giftName} · {g.totalDiamonds} เพชร
                          </p>
                        </div>
                      </div>
                      <span className="font-mono-tabular text-sm font-extrabold text-amber-600 shrink-0">
                        ×{g.repeatCount}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Optional Scrolling Live Ticker */}
        {state.config.tickerEnabled && (
          <div className="mt-6 rounded-xl bg-white border border-slate-200 px-4 py-2.5 overflow-hidden shadow-sm">
            <div className="animate-marquee text-xs sm:text-sm font-semibold text-slate-700 gap-10">
              <span>
                {state.config.tickerText}
                {topLeader &&
                  ` · อันดับ 1 ตอนนี้: ${topLeader.nickname} (${topLeader.score.toLocaleString()} คะแนน)`}
              </span>
              <span aria-hidden="true">
                {state.config.tickerText}
                {topLeader &&
                  ` · อันดับ 1 ตอนนี้: ${topLeader.nickname} (${topLeader.score.toLocaleString()} คะแนน)`}
              </span>
            </div>
          </div>
        )}

        {/* Full Podium & Complete Leaderboard below */}
        <LeaderboardSection
          entries={state.leaderboard}
          onOpenAdmin={onOpenAdmin}
          maxFullItems={cfg.leaderboardLimit || 15}
          showStats={cfg.leaderboardShowStats}
          showGifts={cfg.leaderboardShowGiftsEnabled}
          podiumTitle={cfg.podiumTitleText || 'ทำเนียบแชมป์และตารางคะแนนสด'}
          config={cfg}
        />
      </div>
    </div>
  );
}
