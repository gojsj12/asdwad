export type GameModeId =
  | 'addition'
  | 'subtraction'
  | 'multiplication'
  | 'division'
  | 'mixed';

export type OrderMode = 'sequential' | 'random' | 'single';
export type DifficultyLevel = 'easy' | 'medium' | 'hard';
export type AiVoiceName = 'Kore' | 'Puck' | 'Zephyr' | 'Fenrir' | 'Charon';
export type AiStyle = 'energetic' | 'friendly' | 'formal';
export type MusicTrackId =
  | 'arcade'
  | 'lofi'
  | 'tension'
  | 'party'
  | 'chill_piano'
  | 'custom';

export type StageCardStyle = 'classic' | 'glass' | 'neon' | 'gold';
export type EquationFontSize = 'md' | 'lg' | 'xl';
export type StageBorderRadius = 'rounded-xl' | 'rounded-2xl' | 'rounded-3xl';
export type PodiumThemeId =
  | 'royal_gold'
  | 'diamond_crystal'
  | 'obsidian_vip'
  | 'aurora_stage';

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';
export type PlayStatus =
  | 'idle'
  | 'playing'
  | 'preparing'
  | 'paused'
  | 'round_winner'
  | 'time_up'
  | 'match_finished';

export interface ModeCustomConfig {
  questionsCount: number;
  points: number;
  difficulty: DifficultyLevel;
}

export interface MatchSummary {
  matchNumber: number;
  totalQuestions: number;
  winners: LeaderboardEntry[];
  aiScript: string;
  finishedAt: number;
  autoRestartInSec: number;
}

export interface GameModeMeta {
  id: GameModeId;
  index: number;
  name: string;
  shortName: string;
  symbol: string;
  description: string;
  accentColor: string;
}

export interface MathQuestion {
  id: string;
  mode: GameModeId;
  expression: string;
  answer: number;
  hint: string;
  difficulty: DifficultyLevel;
  createdAt: number;
  isFeverRound: boolean;
}

export interface WinnerAnnouncement {
  roundNumber: number;
  questionId: string;
  expression: string;
  answer: number;
  uniqueId: string;
  nickname: string;
  avatarUrl: string;
  pointsEarned: number;
  speedBonus: number;
  streakBonus: number;
  streakCount: number;
  isFever: boolean;
  timeTakenMs: number;
  aiScript: string;
  timestamp: number;
}

export interface LeaderboardEntry {
  uniqueId: string;
  nickname: string;
  avatarUrl: string;
  score: number;
  correctCount: number;
  streak: number;
  giftDiamonds: number;
  lastGiftName?: string;
  lastGiftImageUrl?: string;
  updatedAt: number;
}

export interface ChatEvent {
  id: string;
  uniqueId: string;
  nickname: string;
  avatarUrl: string;
  comment: string;
  isWinner?: boolean;
  eventType?: 'chat' | 'join' | 'follow' | 'like';
  timestamp: number;
}

export interface GiftEvent {
  id: string;
  uniqueId: string;
  nickname: string;
  avatarUrl: string;
  giftId: string;
  giftName: string;
  giftPictureUrl: string;
  diamondCount: number;
  repeatCount: number;
  totalDiamonds: number;
  bonusPoints: number;
  repeatEnd: boolean;
  timestamp: number;
}

export interface StickerAsset {
  id: string;
  label: string;
  imageUrl: string;
}

export interface GameConfig {
  orderMode: OrderMode;
  selectedMode: GameModeId;
  enabledModes: GameModeId[];
  modeSettings: Record<GameModeId, ModeCustomConfig>;
  roundsPerGame: number;
  matchTotalQuestions: number;
  matchAutoRestartSec: number;
  resetScoresOnNewMatch: boolean;
  difficulty: DifficultyLevel;
  roundDurationSec: number;
  pointsPerCorrect: number;

  // --- 50 System Feature Toggles ---
  // Group A: Stage FX & Visual Polish (10)
  confettiEnabled: boolean;
  floatingSymbolsEnabled: boolean;
  sparkleParticlesEnabled: boolean;
  animatedEqPulseEnabled: boolean;
  neonAccentBorderEnabled: boolean;
  winnerFireworksEnabled: boolean;
  feverGlowOverlayEnabled: boolean;
  stickerFloatEnabled: boolean;
  countdownUrgentFlashEnabled: boolean;
  smoothCardGlassEnabled: boolean;

  // Group B: Gameplay Mechanics (8)
  feverModeEnabled: boolean;
  feverIntervalRounds: number;
  streakBonusEnabled: boolean;
  speedBonusEnabled: boolean;
  autoHintEnabled: boolean;
  autoRevealAnswer: boolean;
  showDifficultyBadge: boolean;
  showMatchProgressBar: boolean;
  showQuestionPointsTag: boolean;

  // Group C: OBS Studio Display & Widgets (14)
  obsClockEnabled: boolean;
  obsUptimeEnabled: boolean;
  obsRoomStatsEnabled: boolean;
  obsGameProgressEnabled: boolean;
  obsLiveChatEnabled: boolean;
  obsRecentGiftsEnabled: boolean;
  obsMascotBubbleEnabled: boolean;
  obsStudioFrameEnabled: boolean;
  obsLeaderboardEnabled: boolean;
  obsMatchPodiumEnabled: boolean;
  obsWinnerOverlayEnabled: boolean;
  obsSocialAlertEnabled: boolean;
  obsGiftPopupEnabled: boolean;
  obsStickersEnabled: boolean;

  // Group D: Gift & Social Events (7)
  giftBonusEnabled: boolean;
  giftAiThankYouEnabled: boolean;
  giftConfettiBurstEnabled: boolean;
  giftTriggerFeverEnabled: boolean;
  welcomeJoinEnabled: boolean;
  followAlertEnabled: boolean;
  likeAlertEnabled: boolean;

  // Group E: Music, SFX & AI (6)
  bgmEnabled: boolean;
  bgmAutoDuckEnabled: boolean;
  sfxEnabled: boolean;
  countdownTickEnabled: boolean;
  aiVoiceEnabled: boolean;
  aiReadQuestion: boolean;

  // Group F: Main Stage, Banners & Champion Board (5)
  showLiveChat: boolean;
  pinnedBannerEnabled: boolean;
  tickerEnabled: boolean;
  podiumFloatingEnabled: boolean;
  leaderboardShowGiftsEnabled: boolean;

  // --- Music & AI Details ---
  bgmTrack: MusicTrackId;
  bgmVolume: number;
  customBgmUrl: string;
  sfxVolume: number;
  aiVoiceName: AiVoiceName;
  aiStyle: AiStyle;
  aiCustomPrefix: string;

  // --- 20 Backgrounds + 10 Stage Customization Fields ---
  backdropPresetId: string;
  customBackdropUrl: string;
  arenaTitle: string;
  stageSubtitle: string;
  customMascotUrl: string;
  stageCardStyle: StageCardStyle;
  equationFontSize: EquationFontSize;
  stageAccentColor: string;
  stageBorderRadius: StageBorderRadius;
  tickerText: string;
  pinnedBannerText: string;
  gameScheduleEnabled: boolean;
  gameOpenAt: string;
  gameCloseAt: string;
  gameClosedMessage: string;
  gameManualState: 'auto' | 'closed';
  gameClosedTitle: string;
  gameClosedEffect: 'warp' | 'cartoon' | 'fade';
  gameClosedTextEffect: 'typewriter' | 'fade' | 'none';
  gameClosedBackground: string;
  gameClosedTextColor: string;
  gameClosedAnimationSpeed: number;
  gameClosedCountdownHours: number;
  gameClosedCountdownMinutes: number;
  gameClosedCountdownSeconds: number;
  gameNoticeEndsAt: number;
  stickers: StickerAsset[];

  // --- Gift Settings ---
  giftMinDiamondsAlert: number;
  giftPointsMultiplier: number;
  giftDisplayDurationSec: number;
  giftCustomThankPrefix: string;

  // --- Champion Board & Leaderboard Settings ---
  leaderboardLimit: number;
  leaderboardObsLimit: number;
  leaderboardShowStats: boolean;
  podiumTitleText: string;
  podiumTheme: PodiumThemeId;
  podiumSpotlightEnabled: boolean;
  podiumCrownEffectEnabled: boolean;
  podiumSparkleBurstEnabled: boolean;
  podium3dPedestalEnabled: boolean;
  podiumShowRankTitleEnabled: boolean;
  podiumShowRunnerUpsInOverlay: boolean;
  podiumRank1BadgeText: string;
  podiumRank2BadgeText: string;
  podiumRank3BadgeText: string;
}

export interface ServerGameState {
  channelHandle: string;
  connectionStatus: ConnectionStatus;
  connectionError: string | null;
  viewerCount: number;
  likeCount: number;
  roomTitle: string | null;
  sessionStartedAt: number;
  totalQuestionsAnswered: number;
  matchNumber: number;
  matchSummary: MatchSummary | null;
  playStatus: PlayStatus;
  prestartEndsAt?: number;
  currentModeIndex: number;
  currentQuestion: MathQuestion | null;
  revealedAnswer: number | null;
  roundNumber: number;
  modeRoundIndex: number;
  timeLeftSec: number;
  lastWinner: WinnerAnnouncement | null;
  lastSocialAlert: ChatEvent | null;
  leaderboard: LeaderboardEntry[];
  recentChats: ChatEvent[];
  activeGift: GiftEvent | null;
  giftHistory: GiftEvent[];
  config: GameConfig;
}

export interface AiSpeechPayload {
  id: string;
  text: string;
  audioBase64?: string;
  error?: string;
  reason: 'winner' | 'gift' | 'question' | 'match_end' | 'test' | 'prestart' | 'notice' | 'join';
  timestamp: number;
}

export type WsServerMessage =
  | { type: 'STATE_SYNC'; payload: ServerGameState }
  | { type: 'AI_SPEECH'; payload: AiSpeechPayload }
  | { type: 'CHAT_RECEIVED'; payload: ChatEvent }
  | { type: 'GIFT_RECEIVED'; payload: GiftEvent }
  | { type: 'ROUND_WINNER'; payload: WinnerAnnouncement }
  | { type: 'MATCH_FINISHED'; payload: MatchSummary };
