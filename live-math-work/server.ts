import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import JSZip from 'jszip';
import { WebSocketServer, WebSocket } from 'ws';
import { TikTokLiveConnection, WebcastEvent, ControlEvent } from 'tiktok-live-connector';
import { createServer as createViteServer } from 'vite';
import {
  AiSpeechPayload,
  ChatEvent,
  GameConfig,
  GameModeId,
  GiftEvent,
  LeaderboardEntry,
  MatchSummary,
  ServerGameState,
  WinnerAnnouncement,
  WsServerMessage,
} from './src/types/game.ts';
import { GAME_MODE_MAP, generateMathQuestion } from './src/utils/mathEngine.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cloud hosts (Railway/Render/etc.) assign PORT dynamically. Keep 3000 for local use.
const PORT = Number.parseInt(process.env.PORT || '3000', 10) || 3000;

const DEFAULT_CONFIG: GameConfig = { 
  orderMode: 'sequential',
  selectedMode: 'addition',
  enabledModes: ['addition', 'subtraction', 'multiplication', 'division', 'mixed'],
  modeSettings: {
    addition: { questionsCount: 2, points: 10, difficulty: 'medium' },
    subtraction: { questionsCount: 2, points: 10, difficulty: 'medium' },
    multiplication: { questionsCount: 2, points: 15, difficulty: 'medium' },
    division: { questionsCount: 2, points: 15, difficulty: 'medium' },
    mixed: { questionsCount: 2, points: 20, difficulty: 'medium' },
  },
  roundsPerGame: 2,
  matchTotalQuestions: 10,
  matchAutoRestartSec: 15,
  resetScoresOnNewMatch: true,
  difficulty: 'medium',
  roundDurationSec: 30,
  pointsPerCorrect: 10,
  speedBonusEnabled: true,
  streakBonusEnabled: true,
  feverModeEnabled: true,
  feverIntervalRounds: 5,
  autoHintEnabled: true,
  autoRevealAnswer: true,
  confettiEnabled: true,
  floatingSymbolsEnabled: true,
  sparkleParticlesEnabled: true,
  animatedEqPulseEnabled: true,
  neonAccentBorderEnabled: false,
  winnerFireworksEnabled: true,
  feverGlowOverlayEnabled: true,
  stickerFloatEnabled: true,
  countdownUrgentFlashEnabled: true,
  smoothCardGlassEnabled: true,
  showDifficultyBadge: true,
  showMatchProgressBar: true,
  showQuestionPointsTag: true,
  tickerEnabled: true,
  tickerText: 'ยินดีต้อนรับสู่ไลฟ์ตอบคำถามคณิตศาสตร์! พิมพ์ตัวเลขคำตอบในช่องแชทเพื่อรับคะแนนและขึ้นอันดับ 1',
  pinnedBannerEnabled: false,
  pinnedBannerText: 'กดติดตาม + กดหัวใจ เพื่อลุ้นรอบโบนัสคูณ 2!',
  gameScheduleEnabled: false,
  gameOpenAt: '',
  gameCloseAt: '',
  gameClosedMessage: 'เกมยังไม่เปิดให้เล่นในขณะนี้ โปรดกลับมาตามเวลาที่กำหนดครับ',
  gameManualState: 'auto',
  gameClosedTitle: 'กำลังเตรียมสนามเกม',
  gameClosedEffect: 'warp',
  gameClosedTextEffect: 'typewriter',
  gameClosedBackground: '#111827',
  gameClosedTextColor: '#ffffff',
  gameClosedAnimationSpeed: 1,
  gameClosedCountdownHours: 0,
  gameClosedCountdownMinutes: 5,
  gameClosedCountdownSeconds: 0,
  gameNoticeEndsAt: 0,
  welcomeJoinEnabled: true,
  followAlertEnabled: true,
  likeAlertEnabled: false,
  bgmEnabled: true,
  bgmAutoDuckEnabled: true,
  bgmTrack: 'arcade',
  bgmVolume: 0.35,
  customBgmUrl: '',
  sfxEnabled: true,
  sfxVolume: 0.75,
  countdownTickEnabled: true,
  aiVoiceEnabled: true,
  aiVoiceName: 'Kore',
  aiStyle: 'energetic',
  aiReadQuestion: false,
  aiCustomPrefix: 'สุดยอดเลยครับคุณ',
  backdropPresetId: 'studio_white_clean',
  arenaTitle: 'ศึกประลองคณิตศาสตร์ TikTok Live',
  stageSubtitle: 'พิมพ์คำตอบที่เป็นตัวเลขในคอมเมนต์ TikTok Live ได้เลย',
  customBackdropUrl: '/src/assets/images/arena_white_backdrop_1796579947773.jpg',
  customMascotUrl: '/src/assets/images/mascot_owl_light_1796579948394.jpg',
  stageCardStyle: 'classic',
  equationFontSize: 'lg',
  stageAccentColor: '#FF3B5C',
  stageBorderRadius: 'rounded-3xl',
  stickers: [
    {
      id: 'stk_trophy',
      label: 'ถ้วยรางวัลแชมป์',
      imageUrl: '/src/assets/images/trophy_winner_light_1796579948415.jpg',
    },
    {
      id: 'stk_crown',
      label: 'มงกุฎเกียรติยศ',
      imageUrl: '/src/assets/images/gift_crown_1796579310356.jpg',
    },
  ],
  showLiveChat: true,
  giftBonusEnabled: true,
  giftAiThankYouEnabled: true,
  giftConfettiBurstEnabled: true,
  giftTriggerFeverEnabled: true,
  obsClockEnabled: true,
  obsUptimeEnabled: true,
  obsRoomStatsEnabled: true,
  obsGameProgressEnabled: true,
  obsLiveChatEnabled: true,
  obsRecentGiftsEnabled: true,
  obsMascotBubbleEnabled: true,
  obsStudioFrameEnabled: true,
  obsLeaderboardEnabled: true,
  obsMatchPodiumEnabled: true,
  obsWinnerOverlayEnabled: true,
  obsSocialAlertEnabled: true,
  obsGiftPopupEnabled: true,
  obsStickersEnabled: true,
  podiumFloatingEnabled: true,
  leaderboardShowGiftsEnabled: true,
  giftMinDiamondsAlert: 1,
  giftPointsMultiplier: 2,
  giftDisplayDurationSec: 6,
  giftCustomThankPrefix: 'ขอบคุณมากๆ เลยครับคุณ',
  leaderboardLimit: 15,
  leaderboardObsLimit: 4,
  leaderboardShowStats: true,
  podiumTitleText: 'ทำเนียบแชมป์ Top 1 · 2 · 3',
  podiumTheme: 'royal_gold',
  podiumSpotlightEnabled: true,
  podiumCrownEffectEnabled: true,
  podiumSparkleBurstEnabled: true,
  podium3dPedestalEnabled: true,
  podiumShowRankTitleEnabled: true,
  podiumShowRunnerUpsInOverlay: true,
  podiumRank1BadgeText: 'แชมป์ไร้พ่าย',
  podiumRank2BadgeText: 'รองแชมป์ยอดเยี่ยม',
  podiumRank3BadgeText: 'ท็อป 3 สุดแกร่ง',
};

const state: ServerGameState = {
  channelHandle: '',
  connectionStatus: 'disconnected',
  connectionError: null,
  viewerCount: 0,
  likeCount: 0,
  roomTitle: null,
  sessionStartedAt: Date.now(),
  totalQuestionsAnswered: 0,
  matchNumber: 1,
  matchSummary: null,
  playStatus: 'idle',
  prestartEndsAt: 0,
  currentModeIndex: 0,
  currentQuestion: generateMathQuestion('addition', DEFAULT_CONFIG.difficulty, false),
  revealedAnswer: null,
  roundNumber: 1,
  modeRoundIndex: 1,
  timeLeftSec: DEFAULT_CONFIG.roundDurationSec,
  lastWinner: null,
  lastSocialAlert: null,
  leaderboard: [],
  recentChats: [],
  activeGift: null,
  giftHistory: [],
  config: DEFAULT_CONFIG,
};

let tiktokConn: TikTokLiveConnection | null = null;
const cachedGiftMap = new Map<string, { name: string; imageUrl: string; diamondCount: number }>();
let nextRoundTimeout: NodeJS.Timeout | null = null;
let activeGiftClearTimeout: NodeJS.Timeout | null = null;
let socialAlertClearTimeout: NodeJS.Timeout | null = null;
// Throttle welcome voice so busy live rooms never produce rapid-fire speech.
let lastJoinWelcomeSpeechAt = 0;
const joinWelcomeSpeechByUser = new Map<string, number>();

const app = express();
app.use(express.json({ limit: '20mb' }));

// Lightweight health check for cloud-hosting health probes.
app.get('/health', (_req, res) => {
  res.status(200).json({ ok: true, service: 'live-math-arena' });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

function broadcast(message: WsServerMessage) {
  const raw = JSON.stringify(message);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(raw);
    }
  });
}

function broadcastState() {
  broadcast({ type: 'STATE_SYNC', payload: state });
}

wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ type: 'STATE_SYNC', payload: state } satisfies WsServerMessage));
});

function sortLeaderboard() {
  state.leaderboard.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
    return b.giftDiamonds - a.giftDiamonds;
  });
}

function upsertLeaderboardPlayer(
  uniqueId: string,
  nickname: string,
  avatarUrl: string
): LeaderboardEntry {
  const existing = state.leaderboard.find((p) => p.uniqueId === uniqueId);
  if (existing) {
    existing.nickname = nickname || existing.nickname;
    if (avatarUrl) existing.avatarUrl = avatarUrl;
    existing.updatedAt = Date.now();
    return existing;
  }
  const entry: LeaderboardEntry = {
    uniqueId,
    nickname: nickname || uniqueId,
    avatarUrl: avatarUrl || '',
    score: 0,
    correctCount: 0,
    streak: 0,
    giftDiamonds: 0,
    updatedAt: Date.now(),
  };
  state.leaderboard.push(entry);
  return entry;
}

function chooseNextMode(): GameModeId {
  const enabled =
    state.config.enabledModes.length > 0
      ? state.config.enabledModes
      : (['addition'] as GameModeId[]);

  if (state.config.orderMode === 'single') {
    return enabled.includes(state.config.selectedMode)
      ? state.config.selectedMode
      : enabled[0];
  }

  if (state.config.orderMode === 'random') {
    const idx = Math.floor(Math.random() * enabled.length);
    state.currentModeIndex = idx;
    return enabled[idx];
  }

  state.currentModeIndex = (state.currentModeIndex + 1) % enabled.length;
  return enabled[state.currentModeIndex];
}

function getCurrentModeId(): GameModeId {
  const enabled =
    state.config.enabledModes.length > 0
      ? state.config.enabledModes
      : (['addition'] as GameModeId[]);

  if (state.config.orderMode === 'single') {
    return enabled.includes(state.config.selectedMode)
      ? state.config.selectedMode
      : enabled[0];
  }
  const safeIndex = state.currentModeIndex % enabled.length;
  return enabled[safeIndex];
}

function isMatchLimitReached(): boolean {
  const limit = state.config.matchTotalQuestions || 0;
  return limit > 0 && state.roundNumber >= limit;
}

function finishCurrentMatch() {
  if (nextRoundTimeout) {
    clearTimeout(nextRoundTimeout);
    nextRoundTimeout = null;
  }

  sortLeaderboard();
  const top3 = state.leaderboard.slice(0, 3);
  const totalQ =
    state.config.matchTotalQuestions > 0
      ? state.config.matchTotalQuestions
      : state.roundNumber;

  let aiScript = '';
  if (top3.length === 0) {
    aiScript = `จบการแข่งขันแมตช์ที่ ${state.matchNumber} ครบ ${totalQ} ข้อแล้วครับ ยังไม่มีผู้ทำคะแนน มาเริ่มแมตช์ใหม่กันเลย!`;
  } else {
    const rankParts = top3.map((p, idx) => {
      const rankNum = idx + 1;
      const prefix = rankNum === 1 ? 'แชมป์อันดับ 1' : `อันดับที่ ${rankNum}`;
      return `${prefix} คุณ ${p.nickname} ${p.score} คะแนน`;
    });
    aiScript = `จบการแข่งขันแมตช์ที่ ${state.matchNumber} ครบ ${totalQ} ข้อแล้วครับ! ขอแสดงความยินดีกับ ${rankParts.join(', ')} สุดยอดมากๆ เลยครับ!`;
  }

  const summary: MatchSummary = {
    matchNumber: state.matchNumber,
    totalQuestions: totalQ,
    winners: top3,
    aiScript,
    finishedAt: Date.now(),
    autoRestartInSec: state.config.matchAutoRestartSec || 0,
  };

  state.matchSummary = summary;
  state.playStatus = 'match_finished';
  broadcast({ type: 'MATCH_FINISHED', payload: summary });
  broadcastState();

  if (state.config.aiVoiceEnabled) {
    void generateAndBroadcastAiSpeech(aiScript, 'match_end', true).then(
      (speechPayload) => {
        if (
          state.playStatus === 'match_finished' &&
          state.matchSummary &&
          state.matchSummary.matchNumber === summary.matchNumber
        ) {
          state.matchSummary.aiScript = speechPayload.text;
          broadcastState();
        }
      }
    );
  }
}

function getGameOpeningDeadline(): number {
  const now = Date.now();
  if (state.playStatus === 'idle' && state.config.gameManualState !== 'closed') {
    return now + 10_000;
  }
  if (state.config.gameManualState === 'closed') {
    if (Number(state.config.gameNoticeEndsAt) > now) return Number(state.config.gameNoticeEndsAt);
    const seconds = Math.max(0,
      (Number(state.config.gameClosedCountdownHours) || 0) * 3600 +
      (Number(state.config.gameClosedCountdownMinutes) || 0) * 60 +
      (Number(state.config.gameClosedCountdownSeconds) || 0));
    return seconds > 0 ? now + seconds * 1000 : 0;
  }
  if (state.config.gameScheduleEnabled && state.config.gameOpenAt) {
    const openAt = new Date(state.config.gameOpenAt).getTime();
    if (Number.isFinite(openAt) && openAt > now) return openAt;
  }
  return 0;
}

function beginGameOrPrepare() {
  const deadline = getGameOpeningDeadline();
  const manuallyClosedWithoutTimer = state.config.gameManualState === 'closed' && deadline <= Date.now();
  if (manuallyClosedWithoutTimer) {
    state.playStatus = 'paused';
    state.prestartEndsAt = 0;
    broadcastState();
    return;
  }
  if (deadline > Date.now()) {
    state.playStatus = 'preparing';
    state.prestartEndsAt = deadline;
    state.timeLeftSec = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    broadcastState();
    if (state.config.aiVoiceEnabled) {
      void generateAndBroadcastAiSpeech(
        'กรุณาเตรียมความพร้อมครับ',
        'prestart'
      );
    }
    return;
  }
  state.prestartEndsAt = 0;
  if (!state.currentQuestion || state.playStatus === 'match_finished' || state.playStatus === 'idle') {
    startNewMatch();
  } else {
    state.playStatus = 'playing';
    broadcastState();
  }
}

function startNewMatch() {
  if (nextRoundTimeout) {
    clearTimeout(nextRoundTimeout);
    nextRoundTimeout = null;
  }
  state.matchNumber += 1;
  state.matchSummary = null;
  if (state.config.resetScoresOnNewMatch) {
    state.leaderboard = [];
  }
  state.lastWinner = null;
  state.revealedAnswer = null;
  state.roundNumber = 0;
  state.modeRoundIndex = 0;
  state.currentModeIndex = 0;
  const startMode =
    state.config.orderMode === 'single'
      ? state.config.selectedMode
      : state.config.enabledModes[0] || 'addition';
  advanceToNextQuestion(startMode);
}

function advanceToNextQuestion(forceModeId?: GameModeId) {
  if (nextRoundTimeout) {
    clearTimeout(nextRoundTimeout);
    nextRoundTimeout = null;
  }

  const currentMode = getCurrentModeId();
  let targetMode: GameModeId;
  if (forceModeId) {
    const idx = state.config.enabledModes.indexOf(forceModeId);
    if (idx >= 0) state.currentModeIndex = idx;
    targetMode = forceModeId;
    state.modeRoundIndex = 1;
  } else {
    const modeRounds =
      state.config.modeSettings?.[currentMode]?.questionsCount ||
      state.config.roundsPerGame ||
      1;
    const roundsPerGame = Math.max(1, modeRounds);
    if (state.modeRoundIndex >= roundsPerGame || state.roundNumber === 0) {
      targetMode = state.roundNumber === 0 ? currentMode : chooseNextMode();
      state.modeRoundIndex = 1;
    } else {
      state.modeRoundIndex += 1;
      targetMode =
        state.config.orderMode === 'random'
          ? chooseNextMode()
          : getCurrentModeId();
    }
  }

  state.roundNumber += 1;
  const interval = Math.max(2, state.config.feverIntervalRounds || 5);
  const isFever =
    state.config.feverModeEnabled && state.roundNumber % interval === 0;

  const modeDifficulty =
    state.config.modeSettings?.[targetMode]?.difficulty ||
    state.config.difficulty;

  state.revealedAnswer = null;
  state.matchSummary = null;
  state.currentQuestion = generateMathQuestion(
    targetMode,
    modeDifficulty,
    isFever
  );
  state.timeLeftSec = state.config.roundDurationSec;
  state.playStatus = 'playing';
  state.prestartEndsAt = 0;
  broadcastState();

  if (state.config.aiVoiceEnabled && state.config.aiReadQuestion && state.currentQuestion) {
    const spokenExpr = state.currentQuestion.expression
      .replace('+', 'บวก')
      .replace('−', 'ลบ')
      .replace('-', 'ลบ')
      .replace('×', 'คูณ')
      .replace('÷', 'หาร')
      .replace('= ?', 'เท่ากับเท่าไหร่ครับ');
    const prefix = isFever ? 'รอบโบนัสคูณสอง! ' : 'ข้อต่อไปครับ ';
    void generateAndBroadcastAiSpeech(`${prefix}${spokenExpr}`, 'question', false);
  }
}

async function generateAndBroadcastAiSpeech(
  rawPrompt: string,
  reason: AiSpeechPayload['reason'],
  _rewriteWithGemini = true
): Promise<AiSpeechPayload> {
  // ส่งข้อความให้หน้าเว็บอ่านด้วย SpeechSynthesis ของ Chrome/Edge
  // ไม่มีการเรียก Gemini, TTS API หรือบริการเสียงภายนอก
  const id = `speech_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const payload: AiSpeechPayload = {
    id,
    text: String(rawPrompt || '').trim(),
    reason,
    timestamp: Date.now(),
  };
  broadcast({ type: 'AI_SPEECH', payload });
  return payload;
}

function extractNumericAnswer(comment: string): number | null {
  const cleaned = comment.replace(/,/g, '').trim();
  if (!cleaned) return null;
  const direct = cleaned.match(/^-?\d+$/);
  if (direct) {
    const num = Number(direct[0]);
    return Number.isFinite(num) ? num : null;
  }
  const phrased =
    cleaned.match(/^(?:ตอบ|คำตอบ(?:คือ)?|=)\s*(-?\d+)/i) ||
    cleaned.match(/^(-?\d+)\s*(?:ครับ|ค่ะ|ค่า|คับ|จ้า|!|\.)*$/i);
  if (!phrased) return null;
  const num = Number(phrased[1]);
  return Number.isFinite(num) ? num : null;
}

function pushSocialAlert(
  eventType: 'join' | 'follow' | 'like',
  uniqueId: string,
  nickname: string,
  avatarUrl: string,
  comment: string
) {
  const alertEvent: ChatEvent = {
    id: `soc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    uniqueId,
    nickname,
    avatarUrl,
    comment,
    eventType,
    timestamp: Date.now(),
  };
  state.lastSocialAlert = alertEvent;
  state.recentChats = [alertEvent, ...state.recentChats].slice(0, 25);
  broadcast({ type: 'CHAT_RECEIVED', payload: alertEvent });
  broadcastState();

  // Keep every join visible, but announce the welcome phrase only occasionally.
  // A global cooldown handles bursts; a per-user cooldown avoids repeat MEMBER events.
  if (eventType === 'join' && state.config.aiVoiceEnabled) {
    const now = Date.now();
    const lastUserWelcome = joinWelcomeSpeechByUser.get(uniqueId) || 0;
    const globalCooldownMs = 45_000;
    const perUserCooldownMs = 10 * 60_000;
    if (now - lastJoinWelcomeSpeechAt >= globalCooldownMs && now - lastUserWelcome >= perUserCooldownMs) {
      lastJoinWelcomeSpeechAt = now;
      joinWelcomeSpeechByUser.set(uniqueId, now);
      void generateAndBroadcastAiSpeech('มาเล่นเกมด้วยกันครับ', 'join', false);
    }
    // Bound memory use in very long-running streams.
    if (joinWelcomeSpeechByUser.size > 500) {
      for (const [userId, timestamp] of joinWelcomeSpeechByUser) {
        if (now - timestamp > perUserCooldownMs) joinWelcomeSpeechByUser.delete(userId);
      }
    }
  }

  if (socialAlertClearTimeout) clearTimeout(socialAlertClearTimeout);
  socialAlertClearTimeout = setTimeout(() => {
    if (state.lastSocialAlert?.id === alertEvent.id) {
      state.lastSocialAlert = null;
      broadcastState();
    }
  }, 4000);
}

function handleChatMessage(
  uniqueId: string,
  nickname: string,
  avatarUrl: string,
  comment: string
) {
  const chatId = `chat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const parsed = extractNumericAnswer(comment);
  const question = state.currentQuestion;
  const isCorrect =
    state.playStatus === 'playing' &&
    question !== null &&
    parsed !== null &&
    parsed === question.answer;

  const chatEvent: ChatEvent = {
    id: chatId,
    uniqueId,
    nickname,
    avatarUrl,
    comment,
    isWinner: isCorrect,
    eventType: 'chat',
    timestamp: Date.now(),
  };

  state.recentChats = [chatEvent, ...state.recentChats].slice(0, 25);
  broadcast({ type: 'CHAT_RECEIVED', payload: chatEvent });

  if (isCorrect && question) {
    state.playStatus = 'round_winner';
    state.totalQuestionsAnswered += 1;
    const timeTakenMs = Math.max(200, Date.now() - question.createdAt);
    const speedBonus =
      state.config.speedBonusEnabled && timeTakenMs < 5000 ? 5 : 0;

    // Reset streaks for players who did not win this round? Better: increment winner's streak
    const player = upsertLeaderboardPlayer(uniqueId, nickname, avatarUrl);
    player.correctCount += 1;
    player.streak += 1;

    const streakBonus =
      state.config.streakBonusEnabled && player.streak >= 2
        ? Math.min(20, (player.streak - 1) * 3)
        : 0;

    const modeBasePoints =
      state.config.modeSettings?.[question.mode]?.points ||
      state.config.pointsPerCorrect;
    const baseTotal = modeBasePoints + speedBonus + streakBonus;
    const pointsEarned = question.isFeverRound ? baseTotal * 2 : baseTotal;
    player.score += pointsEarned;
    sortLeaderboard();

    const feverText = question.isFeverRound ? ' รอบโบนัสคูณสอง!' : '';
    const baseAnnouncement = `${state.config.aiCustomPrefix} ${nickname} ตอบถูก! คำตอบคือ ${question.answer}${feverText} รับไป ${pointsEarned} คะแนนครับ`;

    const winner: WinnerAnnouncement = {
      roundNumber: state.roundNumber,
      questionId: question.id,
      expression: question.expression,
      answer: question.answer,
      uniqueId,
      nickname,
      avatarUrl,
      pointsEarned,
      speedBonus,
      streakBonus,
      streakCount: player.streak,
      isFever: question.isFeverRound,
      timeTakenMs,
      aiScript: baseAnnouncement,
      timestamp: Date.now(),
    };

    state.lastWinner = winner;
    broadcast({ type: 'ROUND_WINNER', payload: winner });
    broadcastState();

    const matchDone = isMatchLimitReached();

    if (state.config.aiVoiceEnabled && !matchDone) {
      void generateAndBroadcastAiSpeech(baseAnnouncement, 'winner', true).then(
        (speechPayload) => {
          if (state.lastWinner && state.lastWinner.questionId === question.id) {
            state.lastWinner.aiScript = speechPayload.text;
            broadcastState();
          }
        }
      );
    }

    nextRoundTimeout = setTimeout(() => {
      if (matchDone) {
        finishCurrentMatch();
      } else {
        advanceToNextQuestion();
      }
    }, matchDone ? 2400 : 3800);
  } else {
    broadcastState();
  }
}

function handleIncomingGift(
  gift: Omit<GiftEvent, 'id' | 'timestamp' | 'totalDiamonds' | 'bonusPoints'>
) {
  const mult = Math.max(1, state.config.giftPointsMultiplier || 2);
  const totalDiamonds = Math.max(1, gift.diamondCount * gift.repeatCount);
  const bonusPoints = state.config.giftBonusEnabled
    ? Math.max(5, totalDiamonds * mult)
    : 0;

  const giftEvent: GiftEvent = {
    ...gift,
    id: `gift_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    totalDiamonds,
    bonusPoints,
    timestamp: Date.now(),
  };

  if (totalDiamonds >= (state.config.giftMinDiamondsAlert || 1)) {
    state.activeGift = giftEvent;
  }
  state.giftHistory = [giftEvent, ...state.giftHistory].slice(0, 30);

  const player = upsertLeaderboardPlayer(
    gift.uniqueId,
    gift.nickname,
    gift.avatarUrl
  );
  player.giftDiamonds += gift.diamondCount;
  player.lastGiftName = gift.giftName;
  player.lastGiftImageUrl = gift.giftPictureUrl;
  if (state.config.giftBonusEnabled) {
    player.score += Math.max(2, gift.diamondCount * mult);
  }
  sortLeaderboard();

  if (
    state.config.giftTriggerFeverEnabled &&
    totalDiamonds >= 50 &&
    state.currentQuestion &&
    state.playStatus === 'playing'
  ) {
    state.currentQuestion.isFeverRound = true;
  }

  broadcast({ type: 'GIFT_RECEIVED', payload: giftEvent });
  broadcastState();

  if (state.activeGift?.id === giftEvent.id) {
    if (activeGiftClearTimeout) {
      clearTimeout(activeGiftClearTimeout);
    }
    const durationMs = Math.max(2, state.config.giftDisplayDurationSec || 6) * 1000;
    activeGiftClearTimeout = setTimeout(() => {
      if (state.activeGift?.id === giftEvent.id) {
        state.activeGift = null;
        broadcastState();
      }
    }, durationMs);
  }

  if (
    state.config.aiVoiceEnabled &&
    state.config.giftAiThankYouEnabled &&
    (gift.repeatEnd || gift.repeatCount === 1)
  ) {
    const prefix = state.config.giftCustomThankPrefix || 'ขอบคุณคุณ';
    const giftPrompt = `${prefix} ${gift.nickname} ที่ส่งของขวัญ ${gift.giftName} จำนวน ${gift.repeatCount} ชิ้น มูลค่า ${totalDiamonds} เพชร ให้ช่องของเราด้วยนะครับ`;
    void generateAndBroadcastAiSpeech(giftPrompt, 'gift', true);
  }
}

// 1-second authoritative round countdown loop
setInterval(() => {
  if (state.playStatus === 'preparing') {
    const remaining = Math.max(0, Math.ceil(((state.prestartEndsAt || 0) - Date.now()) / 1000));
    if (remaining !== state.timeLeftSec) {
      state.timeLeftSec = remaining;
      broadcastState();
    }
    if (remaining <= 0) {
      state.prestartEndsAt = 0;
      if (state.config.aiVoiceEnabled) {
        void generateAndBroadcastAiSpeech('หมดเวลาเตรียมความพร้อม เริ่มเกมได้เลยครับ', 'notice');
      }
      if (!state.currentQuestion || state.playStatus === 'match_finished' || state.roundNumber <= 0) {
        startNewMatch();
      } else {
        state.playStatus = 'playing';
        state.timeLeftSec = state.config.roundDurationSec;
        broadcastState();
        if (state.config.aiVoiceEnabled && state.config.aiReadQuestion && state.currentQuestion) {
          const expr = state.currentQuestion.expression.replace('+','บวก').replace('−','ลบ').replace('-','ลบ').replace('×','คูณ').replace('÷','หาร').replace('= ?','เท่ากับเท่าไหร่ครับ');
          void generateAndBroadcastAiSpeech(`ข้อแรกครับ ${expr}`, 'question');
        }
      }
    }
  } else if (state.playStatus === 'playing' && state.config.roundDurationSec > 0) {
    if (state.timeLeftSec > 0) {
      state.timeLeftSec -= 1;
      broadcastState();
    } else {
      const matchDone = isMatchLimitReached();
      if (state.config.autoRevealAnswer && state.currentQuestion) {
        state.playStatus = 'time_up';
        state.revealedAnswer = state.currentQuestion.answer;
        broadcastState();
        if (nextRoundTimeout) clearTimeout(nextRoundTimeout);
        nextRoundTimeout = setTimeout(() => {
          if (matchDone) {
            finishCurrentMatch();
          } else {
            advanceToNextQuestion();
          }
        }, 2200);
      } else if (matchDone) {
        finishCurrentMatch();
      } else {
        advanceToNextQuestion();
      }
    }
  } else if (
    state.playStatus === 'match_finished' &&
    state.matchSummary &&
    state.config.matchAutoRestartSec > 0
  ) {
    if (state.matchSummary.autoRestartInSec > 1) {
      state.matchSummary.autoRestartInSec -= 1;
      broadcastState();
    } else {
      startNewMatch();
    }
  }
}, 1000);

// REST API Endpoints
app.get('/api/state', (_req, res) => {
  res.json(state);
});

app.post('/api/config', (req, res) => {
  const partial = req.body as Partial<GameConfig>;
  const previousConfig = state.config;
  const previousManualState = state.config.gameManualState;
  state.config = {
    ...state.config,
    ...partial,
    modeSettings: {
      ...state.config.modeSettings,
      ...(partial.modeSettings || {}),
    },
  };
  if (partial.gameManualState === 'closed' && previousManualState !== 'closed') {
    let duration = Math.max(0,
      (Number(state.config.gameClosedCountdownHours) || 0) * 3600 +
      (Number(state.config.gameClosedCountdownMinutes) || 0) * 60 +
      (Number(state.config.gameClosedCountdownSeconds) || 0));
    if (duration > 0 && state.config.aiVoiceEnabled) duration = Math.max(duration, 6);
    state.config.gameNoticeEndsAt = duration > 0 ? Date.now() + duration * 1000 : 0;
    if (state.playStatus === 'playing' || state.playStatus === 'idle' || state.playStatus === 'preparing') {
      // Stop accepting answers immediately while the game is closed.
      state.playStatus = duration > 0 ? 'preparing' : 'paused';
      state.prestartEndsAt = duration > 0 ? state.config.gameNoticeEndsAt : 0;
      state.timeLeftSec = duration > 0 ? Math.ceil(duration) : state.config.roundDurationSec;
      if (duration > 0 && state.config.aiVoiceEnabled) {
        void generateAndBroadcastAiSpeech('ขออนุญาตพักเกมสักครู่นะครับ กรุณาเตรียมความพร้อม เกมจะเริ่มอีกครั้งเมื่อหมดเวลานับถอยหลังครับ', 'prestart');
      }
    }
  } else if (partial.gameManualState === 'auto') {
    state.config.gameNoticeEndsAt = 0;
    if (state.playStatus === 'preparing' || state.playStatus === 'paused') {
      // Reopening after a closed period gets one fresh preparation window.
      state.playStatus = 'idle';
      state.prestartEndsAt = 0;
      beginGameOrPrepare();
    }
  } else if (state.config.gameManualState === 'closed' && (
    partial.gameClosedCountdownHours !== undefined ||
    partial.gameClosedCountdownMinutes !== undefined ||
    partial.gameClosedCountdownSeconds !== undefined
  )) {
    let duration = Math.max(0,
      (Number(state.config.gameClosedCountdownHours) || 0) * 3600 +
      (Number(state.config.gameClosedCountdownMinutes) || 0) * 60 +
      (Number(state.config.gameClosedCountdownSeconds) || 0));
    if (duration > 0 && state.config.aiVoiceEnabled) duration = Math.max(duration, 6);
    state.config.gameNoticeEndsAt = duration > 0 ? Date.now() + duration * 1000 : 0;
    state.prestartEndsAt = state.config.gameNoticeEndsAt;
    state.playStatus = duration > 0 ? 'preparing' : 'paused';
    state.timeLeftSec = duration > 0 ? duration : state.config.roundDurationSec;
  }
  if (!state.config.enabledModes || state.config.enabledModes.length === 0) {
    state.config.enabledModes = ['addition'];
  }

  // Announce meaningful admin-side schedule/notice edits. Do not speak for
  // unrelated config keystrokes, and do not suppress later distinct updates.
  if (state.config.aiVoiceEnabled) {
    const changed = (key: keyof GameConfig) =>
      partial[key] !== undefined && partial[key] !== previousConfig[key];
    const timeFieldsChanged = [
      'gameOpenAt', 'gameCloseAt', 'gameClosedCountdownHours',
      'gameClosedCountdownMinutes', 'gameClosedCountdownSeconds',
    ].some((key) => changed(key as keyof GameConfig));
    const noticeChanged = ['gameClosedTitle', 'gameClosedMessage'].some(
      (key) => changed(key as keyof GameConfig)
    );
    const manualChanged = changed('gameManualState');
    if (timeFieldsChanged || noticeChanged || manualChanged) {
      const parts: string[] = [];
      if (manualChanged) {
        parts.push(state.config.gameManualState === 'closed'
          ? 'ผู้ดูแลปิดเกมชั่วคราว'
          : 'ผู้ดูแลเปิดสถานะเกมกลับมาแล้ว');
      }
      if (timeFieldsChanged) {
        const openAt = state.config.gameOpenAt ? new Date(state.config.gameOpenAt) : null;
        const validOpenAt = openAt && Number.isFinite(openAt.getTime());
        const duration = Math.max(0,
          (Number(state.config.gameClosedCountdownHours) || 0) * 3600 +
          (Number(state.config.gameClosedCountdownMinutes) || 0) * 60 +
          (Number(state.config.gameClosedCountdownSeconds) || 0));
        if (state.config.gameManualState === 'closed' && duration > 0) {
          parts.push(`ปรับเวลานับถอยหลังเป็น ${Math.floor(duration / 3600)} ชั่วโมง ${Math.floor((duration % 3600) / 60)} นาที ${duration % 60} วินาที`);
        } else if (validOpenAt) {
          parts.push(`กำหนดเวลาเปิดเกมเป็น ${openAt!.toLocaleString('th-TH', { dateStyle: 'long', timeStyle: 'short' })}`);
        } else {
          parts.push('มีการปรับกำหนดเวลาเปิดปิดเกม');
        }
      }
      if (noticeChanged) parts.push('มีประกาศใหม่จากผู้ดูแล');
      void generateAndBroadcastAiSpeech(`${parts.join(' และ ')}ครับ`, 'notice');
    }
  }
  if (partial.roundDurationSec !== undefined && state.playStatus === 'playing') {
    state.timeLeftSec = partial.roundDurationSec;
  }
  broadcastState();
  res.json({ ok: true, config: state.config });
});

app.post('/api/game/control', (req, res) => {
  const { action, mode } = req.body as {
    action:
      | 'start'
      | 'pause'
      | 'resume'
      | 'next'
      | 'reset_scores'
      | 'switch_mode'
      | 'trigger_fever'
      | 'finish_match'
      | 'new_match';
    mode?: GameModeId;
  };

  if (action === 'pause') {
    state.playStatus = 'paused';
    state.prestartEndsAt = 0;
    state.timeLeftSec = state.config.roundDurationSec;
    broadcastState();
  } else if (action === 'resume' || action === 'start') {
    // Repeated start/resume requests while preparing must not restart the
    // announcement or toggle the game back to paused.
    if (state.playStatus !== 'preparing' && state.playStatus !== 'playing') {
      beginGameOrPrepare();
    }
  } else if (action === 'next') {
    if (isMatchLimitReached()) {
      finishCurrentMatch();
    } else {
      advanceToNextQuestion();
    }
  } else if (action === 'finish_match') {
    finishCurrentMatch();
  } else if (action === 'new_match') {
    startNewMatch();
  } else if (action === 'trigger_fever') {
    const targetMode = getCurrentModeId();
    state.roundNumber += 1;
    state.revealedAnswer = null;
    state.matchSummary = null;
    state.currentQuestion = generateMathQuestion(
      targetMode,
      state.config.modeSettings?.[targetMode]?.difficulty || state.config.difficulty,
      true
    );
    state.timeLeftSec = state.config.roundDurationSec;
    state.playStatus = 'playing';
    broadcastState();
  } else if (action === 'switch_mode' && mode && GAME_MODE_MAP[mode]) {
    advanceToNextQuestion(mode);
  } else if (action === 'reset_scores') {
    state.leaderboard = [];
    state.lastWinner = null;
    state.recentChats = [];
    state.giftHistory = [];
    state.activeGift = null;
    state.lastSocialAlert = null;
    state.roundNumber = 0;
    state.modeRoundIndex = 0;
    state.matchNumber = 1;
    state.matchSummary = null;
    state.totalQuestionsAnswered = 0;
    state.sessionStartedAt = Date.now();
    advanceToNextQuestion(getCurrentModeId());
  }

  res.json({ ok: true, state });
});

app.post('/api/backup/import', (req, res) => {
  const { config, leaderboard } = req.body as {
    config?: Partial<GameConfig>;
    leaderboard?: LeaderboardEntry[];
  };
  if (config) {
    state.config = { ...state.config, ...config };
  }
  if (Array.isArray(leaderboard)) {
    state.leaderboard = leaderboard;
    sortLeaderboard();
  }
  broadcastState();
  res.json({ ok: true, state });
});

// Full Project ZIP Download Endpoint
const EXCLUDED_DIRS = new Set(['node_modules', 'dist', '.git', '.next']);

function addDirectoryToZip(zip: JSZip, rootDir: string, currentDir: string) {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  for (const entry of entries) {
    if (EXCLUDED_DIRS.has(entry.name)) continue;
    const fullPath = path.join(currentDir, entry.name);
    const relPath = path.relative(rootDir, fullPath).replace(/\\/g, '/');
    if (entry.isDirectory()) {
      addDirectoryToZip(zip, rootDir, fullPath);
    } else if (entry.isFile()) {
      const content = fs.readFileSync(fullPath);
      zip.file(relPath, content);
    }
  }
}

app.get('/api/project/download', async (_req, res) => {
  try {
    const zip = new JSZip();
    addDirectoryToZip(zip, __dirname, __dirname);
    const buffer = await zip.generateAsync({
      type: 'nodebuffer',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    });
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="livemath-tiktok-game-project.zip"'
    );
    res.send(buffer);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'ไม่สามารถสร้างไฟล์โปรเจ็กต์ได้' });
  }
});

function sanitizeTikTokHandle(raw: string): string {
  const trimmed = raw.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
  if (!trimmed) return '';
  const urlMatch = trimmed.match(/tiktok\.com\/@([a-zA-Z0-9_.]+)/i);
  if (urlMatch) return urlMatch[1];
  return trimmed.replace(/^@+/, '').split(/[/?#\s]/)[0] || '';
}

async function resolveTikTokInput(
  rawInput: string,
  explicitRoomId?: string
): Promise<{ handle: string; roomId?: string }> {
  let cleaned = rawInput.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
  const cleanExplicitRoomId = (explicitRoomId || '').replace(/\D/g, '');

  // If user pasted a short mobile share link (vt.tiktok.com / vm.tiktok.com), follow redirects
  if (/^https?:\/\/(vt|vm)\.tiktok\.com\//i.test(cleaned)) {
    try {
      const resp = await fetch(cleaned, {
        method: 'GET',
        redirect: 'follow',
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
        },
        signal: AbortSignal.timeout(5000),
      });
      if (resp.url) {
        cleaned = resp.url;
      }
    } catch {
      // Fallback to raw input parsing
    }
  }

  // If user pasted a pure numeric Room ID (>= 15 digits) directly in the main box
  if (/^\d{15,24}$/.test(cleaned)) {
    return {
      handle: `room_${cleaned.slice(-6)}`,
      roomId: cleaned,
    };
  }

  const handle = sanitizeTikTokHandle(cleaned);
  return {
    handle,
    roomId: cleanExplicitRoomId || undefined,
  };
}

function formatTikTokConnectError(err: unknown, label: string): string {
  const errObj = err as any;
  const errName = String(errObj?.name || '');
  const rawMsg = err instanceof Error ? err.message : String(err || '');
  const combined = `${errName} ${rawMsg}`.toLowerCase();

  if (
    combined.includes('offline') ||
    combined.includes('userofflineerror') ||
    combined.includes("isn't online")
  ) {
    return `ช่อง ${label} ยังไม่ได้เปิดไลฟ์สดในขณะนี้ (ต้องกดเริ่มไลฟ์บน TikTok ก่อนจึงจะเชื่อมต่อได้)`;
  }

  if (combined.includes('429') || combined.includes('ratelimit') || combined.includes('too many connections')) {
    return `เชื่อมต่อถี่เกินไปชั่วคราว (Rate Limit) กรุณารอ 30 วินาทีแล้วลองใหม่ หรือใส่ Sign API Key`;
  }

  if (
    combined.includes('failed to retrieve room id') ||
    combined.includes('sigi_state') ||
    combined.includes('blocked by tiktok')
  ) {
    return `ไม่พบห้องไลฟ์ของ ${label} หรือถูกจำกัดการดึงข้อมูลชั่วคราว (ลองตรวจตัวสะกด @ชื่อช่อง หรือใส่ Room ID ในตัวเลือกขั้นสูง)`;
  }

  if (combined.includes('premium') || combined.includes('business plan')) {
    return `ปลายทางเสริมต้องใช้แผนพรีเมียม (${rawMsg})`;
  }

  return `ไม่สามารถเชื่อมต่อ ${label}: ${rawMsg}`;
}

function attachTikTokListeners(conn: TikTokLiveConnection) {
  conn.on(ControlEvent.CONNECTED, (connState) => {
    state.connectionStatus = 'connected';
    state.connectionError = null;
    state.sessionStartedAt = Date.now();
    const roomInfo = (connState as any)?.roomInfo;
    const roomData = roomInfo?.data || roomInfo;
    if (roomData?.title) {
      state.roomTitle = roomData.title;
    }
    if (typeof roomData?.user_count === 'number') {
      state.viewerCount = roomData.user_count;
    }
    broadcastState();
  });

  conn.on(ControlEvent.DISCONNECTED, () => {
    if (tiktokConn === conn) {
      state.connectionStatus = 'disconnected';
      broadcastState();
    }
  });

  conn.on(ControlEvent.ERROR, (err) => {
    if (tiktokConn === conn) {
      const msg = err?.message || String(err || '');
      // Ignore harmless non-fatal decode/warning events while stream remains connected
      if (conn.isConnected && !msg.toLowerCase().includes('closed')) {
        return;
      }
      state.connectionError = formatTikTokConnectError(
        err,
        state.channelHandle ? `@${state.channelHandle}` : 'TikTok'
      );
      broadcastState();
    }
  });

  conn.on(WebcastEvent.ROOM_USER, (data) => {
    const count = Number((data as any)?.viewerCount ?? data?.total ?? 0);
    if (Number.isFinite(count)) {
      state.viewerCount = count;
      broadcastState();
    }
  });

  conn.on(WebcastEvent.MEMBER, (data) => {
    if (!state.config.welcomeJoinEnabled) return;
    const uid = data.user?.displayId || (data.user as any)?.uniqueId || 'viewer';
    const nick = data.user?.nickname || uid;
    const avatar =
      data.user?.avatarMedium?.urlList?.[0] ||
      data.user?.avatarThumb?.urlList?.[0] ||
      '';
    pushSocialAlert('join', uid, nick, avatar, 'เพิ่งเข้าร่วมไลฟ์สด');
  });

  conn.on(WebcastEvent.FOLLOW, (data) => {
    if (!state.config.followAlertEnabled) return;
    const uid = data.user?.displayId || (data.user as any)?.uniqueId || 'follower';
    const nick = data.user?.nickname || uid;
    const avatar =
      data.user?.avatarMedium?.urlList?.[0] ||
      data.user?.avatarThumb?.urlList?.[0] ||
      '';
    pushSocialAlert('follow', uid, nick, avatar, 'กดติดตามช่องแล้ว!');
  });

  conn.on(WebcastEvent.LIKE, (data) => {
    const raw = data as any;
    const total = Number(data?.total ?? raw?.totalLikeCount ?? 0);
    const count = Number(data?.count ?? raw?.likeCount ?? 1);
    if (total > state.likeCount) {
      state.likeCount = total;
    } else {
      state.likeCount += count;
    }
    if (state.config.likeAlertEnabled) {
      const uid = data.user?.displayId || raw?.user?.uniqueId || 'fan';
      const nick = data.user?.nickname || uid;
      const avatar =
        data.user?.avatarMedium?.urlList?.[0] ||
        data.user?.avatarThumb?.urlList?.[0] ||
        '';
      pushSocialAlert('like', uid, nick, avatar, `กดหัวใจรัวๆ +${count}`);
    } else {
      broadcastState();
    }
  });

  conn.on(WebcastEvent.CHAT, (data) => {
    const uid =
      data.user?.displayId ||
      (data.user as any)?.uniqueId ||
      data.user?.id ||
      'viewer';
    const nick = data.user?.nickname || uid;
    const avatar =
      data.user?.avatarMedium?.urlList?.[0] ||
      data.user?.avatarThumb?.urlList?.[0] ||
      data.user?.avatarLarge?.urlList?.[0] ||
      '';
    const comment = data.content || (data as any).comment || '';
    if (comment) {
      handleChatMessage(uid, nick, avatar, comment);
    }
  });

  conn.on(WebcastEvent.GIFT, (data) => {
    const raw = data as any;
    const uid =
      data.user?.displayId ||
      raw?.user?.uniqueId ||
      data.user?.id ||
      'supporter';
    const nick = data.user?.nickname || uid;
    const avatar =
      data.user?.avatarMedium?.urlList?.[0] ||
      data.user?.avatarThumb?.urlList?.[0] ||
      data.user?.avatarLarge?.urlList?.[0] ||
      '';
    const giftId = String(data.giftId || data.gift?.id || '');
    const cached = cachedGiftMap.get(giftId);

    const giftName =
      data.gift?.name ||
      raw?.extendedGiftInfo?.name ||
      raw?.giftName ||
      cached?.name ||
      'TikTok Gift';
    const giftPictureUrl =
      data.gift?.image?.urlList?.[0] ||
      data.gift?.icon?.urlList?.[0] ||
      data.gift?.previewImage?.urlList?.[0] ||
      raw?.extendedGiftInfo?.image?.url_list?.[0] ||
      raw?.extendedGiftInfo?.icon?.url_list?.[0] ||
      raw?.giftPictureUrl ||
      cached?.imageUrl ||
      '';
    const diamondCount = Number(
      data.gift?.diamondCount ||
        raw?.extendedGiftInfo?.diamond_count ||
        raw?.diamondCount ||
        cached?.diamondCount ||
        1
    );
    if (giftId && (giftName || giftPictureUrl)) {
      cachedGiftMap.set(giftId, {
        name: giftName,
        imageUrl: giftPictureUrl,
        diamondCount,
      });
    }

    const repeatCount = Number(data.repeatCount || 1);
    const repeatEnd = Boolean(data.repeatEnd);

    handleIncomingGift({
      uniqueId: uid,
      nickname: nick,
      avatarUrl: avatar,
      giftId,
      giftName,
      giftPictureUrl,
      diamondCount,
      repeatCount,
      repeatEnd,
    });
  });

  conn.on(WebcastEvent.STREAM_END, () => {
    state.connectionStatus = 'disconnected';
    state.connectionError = 'ไลฟ์สดของช่องนี้สิ้นสุดลงแล้ว';
    broadcastState();
  });
}

app.post('/api/tiktok/check', async (req, res) => {
  const { uniqueId, roomId, signApiKey } = req.body as {
    uniqueId?: string;
    roomId?: string;
    signApiKey?: string;
  };
  const resolved = await resolveTikTokInput(uniqueId || '', roomId);
  if (!resolved.handle && !resolved.roomId) {
    res.status(400).json({ error: 'กรุณาใส่ @ชื่อช่องไลฟ์ หรือลิงก์ไลฟ์ TikTok ก่อนตรวจสอบ' });
    return;
  }

  try {
    const checkConn = new TikTokLiveConnection(resolved.handle || 'tiktok', {
      processInitialData: false,
      enableExtendedGiftInfo: false,
      fetchRoomInfoOnConnect: true,
      signApiKey: signApiKey?.trim() || process.env.SIGN_API_KEY || undefined,
    });

    const targetRoomId = resolved.roomId || (await checkConn.fetchRoomId(resolved.handle));
    const roomInfo = await checkConn.fetchRoomInfo(targetRoomId);
    const roomData = (roomInfo as any)?.data || roomInfo;
    const statusNum = Number(roomData?.status ?? 4);
    const isLive = statusNum !== 4 && Boolean(targetRoomId);

    res.json({
      ok: true,
      handle: resolved.handle,
      roomId: targetRoomId,
      isLive,
      title: roomData?.title || null,
      viewerCount: Number(roomData?.user_count || 0),
    });
  } catch (err) {
    res.status(400).json({
      ok: false,
      error: formatTikTokConnectError(
        err,
        resolved.handle ? `@${resolved.handle}` : `Room ${resolved.roomId}`
      ),
    });
  }
});

app.post('/api/tiktok/connect', async (req, res) => {
  const { uniqueId, roomId, signApiKey } = req.body as {
    uniqueId?: string;
    roomId?: string;
    signApiKey?: string;
  };
  const resolved = await resolveTikTokInput(uniqueId || '', roomId);
  const cleanHandle = resolved.handle;

  if (!cleanHandle && !resolved.roomId) {
    res.status(400).json({ error: 'กรุณาใส่ @ชื่อช่องไลฟ์ TikTok ก่อนเชื่อมต่อ' });
    return;
  }

  if (tiktokConn) {
    try {
      await tiktokConn.disconnect();
    } catch {
      // ignore cleanup errors
    }
    tiktokConn = null;
  }

  cachedGiftMap.clear();
  state.channelHandle = cleanHandle;
  state.connectionStatus = 'connecting';
  state.connectionError = null;
  state.viewerCount = 0;
  state.likeCount = 0;
  state.roomTitle = null;
  broadcastState();

  const resolvedSignKey = signApiKey?.trim() || process.env.SIGN_API_KEY || undefined;
  const label = resolved.roomId && cleanHandle.startsWith('room_')
    ? `Room ${resolved.roomId}`
    : `@${cleanHandle}`;

  const tryConnect = async (
    targetRoomId: string | undefined,
    fetchRoomInfoOnConnect: boolean
  ) => {
    const conn = new TikTokLiveConnection(cleanHandle, {
      processInitialData: false,
      enableExtendedGiftInfo: false,
      fetchRoomInfoOnConnect,
      signApiKey: resolvedSignKey,
    });
    tiktokConn = conn;
    attachTikTokListeners(conn);
    await conn.connect(targetRoomId);
    return conn;
  };

  try {
    let resolvedRoomId = resolved.roomId;
    if (!resolvedRoomId) {
      const probeConn = new TikTokLiveConnection(cleanHandle, {
        processInitialData: false,
        enableExtendedGiftInfo: false,
        fetchRoomInfoOnConnect: false,
        signApiKey: resolvedSignKey,
      });
      resolvedRoomId = await probeConn.fetchRoomId(cleanHandle);
    }

    try {
      await tryConnect(resolvedRoomId, true);
    } catch (primaryErr: any) {
      const msg = String(primaryErr?.message || primaryErr?.name || '').toLowerCase();
      const isDefinitelyOffline =
        msg.includes('offline') || msg.includes("isn't online");
      if (isDefinitelyOffline || !resolvedRoomId) {
        throw primaryErr;
      }
      // Fallback: if room/info lookup failed transiently despite valid roomId, connect directly via WebSocket
      if (tiktokConn) {
        try {
          await (tiktokConn as TikTokLiveConnection).disconnect();
        } catch {
          // ignore
        }
        tiktokConn = null;
      }
      await tryConnect(resolvedRoomId, false);
    }

    res.json({ ok: true, state });
  } catch (err: unknown) {
    state.connectionStatus = 'error';
    state.connectionError = formatTikTokConnectError(err, label);
    tiktokConn = null;
    broadcastState();
    res.status(400).json({ error: state.connectionError, state });
  }
});

app.post('/api/tiktok/disconnect', async (_req, res) => {
  if (tiktokConn) {
    try {
      await tiktokConn.disconnect();
    } catch {
      // ignore
    }
    tiktokConn = null;
  }
  state.connectionStatus = 'disconnected';
  state.connectionError = null;
  state.viewerCount = 0;
  broadcastState();
  res.json({ ok: true, state });
});

app.post('/api/simulate/chat', (req, res) => {
  const { uniqueId, nickname, avatarUrl, comment } = req.body as {
    uniqueId?: string;
    nickname?: string;
    avatarUrl?: string;
    comment?: string;
  };
  if (!comment || !comment.trim()) {
    res.status(400).json({ error: 'กรุณาใส่ข้อความคำตอบ' });
    return;
  }
  const uid = (uniqueId || nickname || 'player_1').trim();
  handleChatMessage(
    uid,
    (nickname || uid).trim(),
    avatarUrl || '',
    comment.trim()
  );
  res.json({ ok: true });
});

app.post('/api/simulate/social', (req, res) => {
  const { eventType, nickname } = req.body as {
    eventType?: 'join' | 'follow' | 'like';
    nickname?: string;
  };
  const type = eventType || 'follow';
  const name = (nickname || 'แฟนคลับตัวจริง').trim();
  const text =
    type === 'join'
      ? 'เพิ่งเข้าร่วมไลฟ์สด'
      : type === 'follow'
        ? 'กดติดตามช่องแล้ว!'
        : 'กดหัวใจให้ +20';
  if (type === 'like') state.likeCount += 20;
  pushSocialAlert(type, name, name, '', text);
  res.json({ ok: true });
});

app.post('/api/simulate/gift', (req, res) => {
  const {
    uniqueId,
    nickname,
    avatarUrl,
    giftName,
    giftPictureUrl,
    diamondCount,
    repeatCount,
  } = req.body as {
    uniqueId?: string;
    nickname?: string;
    avatarUrl?: string;
    giftName?: string;
    giftPictureUrl?: string;
    diamondCount?: number;
    repeatCount?: number;
  };

  const uid = (uniqueId || nickname || 'vip_fan').trim();
  handleIncomingGift({
    uniqueId: uid,
    nickname: (nickname || uid).trim(),
    avatarUrl: avatarUrl || '',
    giftId: 'sim_gift',
    giftName: giftName || 'Rose',
    giftPictureUrl:
      giftPictureUrl || '/src/assets/images/gift_rose_1796579310040.jpg',
    diamondCount: Math.max(1, Number(diamondCount || 1)),
    repeatCount: Math.max(1, Number(repeatCount || 1)),
    repeatEnd: true,
  });
  res.json({ ok: true });
});

app.post('/api/ai/test', async (req, res) => {
  const { text } = req.body as { text?: string };
  const sample =
    text?.trim() ||
    'สวัสดีครับทุกคน ยินดีต้อนรับเข้าสู่เกมคณิตศาสตร์ TikTok Live มาร่วมสนุกตอบคำถามชิงอันดับหนึ่งกันเลย!';
  const payload = await generateAndBroadcastAiSpeech(sample, 'test', false);
  if (payload.error) {
    res.status(500).json({ error: payload.error, payload });
    return;
  }
  res.json({ ok: true, payload });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`LiveMath Arena server listening on 0.0.0.0:${PORT}`);
  });
}

startServer();
