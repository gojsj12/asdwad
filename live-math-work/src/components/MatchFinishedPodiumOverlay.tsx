import {
  AudioLines,
  Crown,
  Flame,
  Gem,
  Medal,
  Play,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { AiSpeechPayload, GameConfig, MatchSummary } from '../types/game.ts';
import { getPodiumTheme } from '../utils/podiumThemes.ts';
import { GiftImage } from './GiftImage.tsx';
import { PlayerAvatar } from './PlayerAvatar.tsx';

interface MatchFinishedPodiumOverlayProps {
  summary: MatchSummary;
  latestSpeech: AiSpeechPayload | null;
  isSpeaking: boolean;
  onStartNewMatch?: () => void;
  compact?: boolean;
  titleText?: string;
  floatingEnabled?: boolean;
  config?: Partial<GameConfig>;
}

function LaurelWreathSvg({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      className="w-full h-full pointer-events-none"
    >
      <g fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round">
        <path d="M36 96 C20 80, 18 46, 36 24" opacity="0.85" />
        <path d="M84 96 C100 80, 102 46, 84 24" opacity="0.85" />
      </g>
      <g fill={color} opacity="0.9">
        <ellipse cx="24" cy="76" rx="5.5" ry="2.6" transform="rotate(-35 24 76)" />
        <ellipse cx="20" cy="60" rx="5.5" ry="2.6" transform="rotate(-15 20 60)" />
        <ellipse cx="23" cy="44" rx="5.5" ry="2.6" transform="rotate(10 23 44)" />
        <ellipse cx="30" cy="30" rx="5.2" ry="2.5" transform="rotate(30 30 30)" />
        <ellipse cx="96" cy="76" rx="5.5" ry="2.6" transform="rotate(35 96 76)" />
        <ellipse cx="100" cy="60" rx="5.5" ry="2.6" transform="rotate(15 100 60)" />
        <ellipse cx="97" cy="44" rx="5.5" ry="2.6" transform="rotate(-10 97 44)" />
        <ellipse cx="90" cy="30" rx="5.2" ry="2.5" transform="rotate(-30 90 30)" />
      </g>
    </svg>
  );
}

export function MatchFinishedPodiumOverlay({
  summary,
  latestSpeech,
  isSpeaking,
  onStartNewMatch,
  compact = false,
  titleText = 'ทำเนียบแชมป์ Top 1 · 2 · 3',
  floatingEnabled = true,
  config,
}: MatchFinishedPodiumOverlayProps) {
  const theme = getPodiumTheme(config?.podiumTheme);
  const spotlightOn = config?.podiumSpotlightEnabled ?? true;
  const crownFxOn = config?.podiumCrownEffectEnabled ?? true;
  const sparkleOn = config?.podiumSparkleBurstEnabled ?? true;
  const pedestal3dOn = config?.podium3dPedestalEnabled ?? true;
  const showRankTitle = config?.podiumShowRankTitleEnabled ?? true;
  const showRunnerUps = config?.podiumShowRunnerUpsInOverlay ?? true;
  const showStats = config?.leaderboardShowStats ?? true;
  const showGifts = config?.leaderboardShowGiftsEnabled ?? true;

  const rank1Badge = config?.podiumRank1BadgeText?.trim() || 'แชมป์ไร้พ่าย';
  const rank2Badge = config?.podiumRank2BadgeText?.trim() || 'รองแชมป์ยอดเยี่ยม';
  const rank3Badge = config?.podiumRank3BadgeText?.trim() || 'ท็อป 3 สุดแกร่ง';

  const first = summary.winners[0];
  const second = summary.winners[1];
  const third = summary.winners[2];
  const runnerUps = summary.winners.slice(3, 5);

  const speechText =
    latestSpeech?.reason === 'match_end' && latestSpeech.text
      ? latestSpeech.text
      : summary.aiScript;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className={`relative overflow-hidden rounded-3xl ${theme.stageShellClass} ${
        compact ? 'p-4 sm:p-5' : 'p-6 sm:p-8'
      }`}
    >
      {/* Concert Overhead Spotlight Cones */}
      {spotlightOn && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div
            className="animate-spotlight-breath absolute -top-8 left-1/2 -translate-x-1/2 w-[62%] h-[78%]"
            style={{
              background: `linear-gradient(180deg, ${theme.spotlightPrimary} 0%, transparent 92%)`,
              clipPath: 'polygon(34% 0%, 66% 0%, 100% 100%, 0% 100%)',
            }}
          />
          <div
            className="animate-spotlight-breath absolute -top-6 left-[12%] w-[34%] h-[68%]"
            style={{
              background: `linear-gradient(180deg, ${theme.spotlightSecondary} 0%, transparent 92%)`,
              clipPath: 'polygon(28% 0%, 72% 0%, 100% 100%, 0% 100%)',
              animationDelay: '0.8s',
            }}
          />
          <div
            className="animate-spotlight-breath absolute -top-6 right-[12%] w-[34%] h-[68%]"
            style={{
              background: `linear-gradient(180deg, ${theme.spotlightSecondary} 0%, transparent 92%)`,
              clipPath: 'polygon(28% 0%, 72% 0%, 100% 100%, 0% 100%)',
              animationDelay: '1.6s',
            }}
          />
        </div>
      )}

      {/* Ambient Sparkle Glints */}
      {sparkleOn && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <Sparkles
            className="animate-sparkle-twinkle absolute top-6 left-8 w-4 h-4 text-amber-400"
            style={{ animationDelay: '0s' }}
          />
          <Sparkles
            className="animate-sparkle-twinkle absolute top-10 right-10 w-5 h-5 text-amber-300"
            style={{ animationDelay: '0.9s' }}
          />
          <Sparkles
            className="animate-sparkle-twinkle absolute bottom-24 left-10 w-3.5 h-3.5 text-sky-400"
            style={{ animationDelay: '1.5s' }}
          />
          <Sparkles
            className="animate-sparkle-twinkle absolute bottom-28 right-12 w-4 h-4 text-amber-400"
            style={{ animationDelay: '0.5s' }}
          />
        </div>
      )}

      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Clean Match Finished Meta Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex items-center gap-2 text-xs font-bold ${theme.subtitleColorClass}`}
        >
          <Trophy className="w-4 h-4 shrink-0" style={{ color: theme.accentHex }} />
          <span>
            จบแมตช์ที่ {summary.matchNumber} · ครบ {summary.totalQuestions} ข้อ
          </span>
        </motion.div>

        <h2
          className={`mt-1.5 font-extrabold text-balance ${theme.titleColorClass} ${
            compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-4xl'
          }`}
        >
          {titleText}
        </h2>

        {/* Luxury Floating Top 2 - Top 1 - Top 3 Podium Stage */}
        {summary.winners.length === 0 ? (
          <div
            className={`my-6 py-6 px-4 rounded-2xl border w-full max-w-md ${theme.speechBoxClass}`}
          >
            <Sparkles
              className="w-8 h-8 mx-auto mb-2"
              style={{ color: theme.accentHex }}
            />
            <p className={`text-sm font-bold ${theme.name1TextClass}`}>
              ยังไม่มีผู้ทำคะแนนในแมตช์นี้
            </p>
            <p className={`text-xs mt-1 opacity-75 ${theme.speechTextClass}`}>
              เตรียมตัวพิมพ์คำตอบให้ไวในแมตช์ถัดไป!
            </p>
          </div>
        ) : (
          <div
            className={`w-full grid grid-cols-3 items-end gap-2 sm:gap-4 ${
              compact ? 'mt-5 mb-3 max-w-lg' : 'mt-7 mb-5 max-w-2xl'
            }`}
          >
            {/* 2nd Place (Left) */}
            <motion.div
              initial={{ opacity: 0, y: 70 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 18, delay: 0.16 }}
              className="flex flex-col items-center"
            >
              {second ? (
                <motion.div
                  animate={floatingEnabled ? { y: [0, -6, 0] } : undefined}
                  transition={{
                    repeat: Infinity,
                    duration: 3.1,
                    ease: 'easeInOut',
                    delay: 0.25,
                  }}
                  className="w-full flex flex-col items-center"
                >
                  <div className="relative mb-2 flex items-center justify-center">
                    {crownFxOn && (
                      <div
                        className={`pointer-events-none absolute ${
                          compact ? '-inset-2' : '-inset-2.5'
                        }`}
                      >
                        <LaurelWreathSvg color="#94A3B8" />
                      </div>
                    )}
                    <PlayerAvatar
                      src={second.avatarUrl}
                      name={second.nickname}
                      sizeClass={compact ? 'w-12 h-12 text-sm' : 'w-16 h-16 text-lg'}
                      ringClass="ring-3 ring-slate-300"
                    />
                    <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-700 text-white text-[10px] font-extrabold flex items-center justify-center border-2 border-white shadow-sm">
                      2
                    </span>
                  </div>

                  {showRankTitle && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border mb-1 truncate max-w-full ${theme.rankBadge2Class}`}
                    >
                      {rank2Badge}
                    </span>
                  )}

                  <div
                    className={`text-xs sm:text-sm font-extrabold truncate max-w-full px-1 ${theme.nameSubTextClass}`}
                  >
                    {second.nickname}
                  </div>
                  <div
                    className={`text-[11px] sm:text-xs font-mono-tabular font-bold ${theme.scoreSubTextClass}`}
                  >
                    {second.score.toLocaleString()} แต้ม
                  </div>

                  {showStats && (
                    <div
                      className={`mt-0.5 flex items-center gap-1.5 text-[10px] font-mono-tabular opacity-80 ${theme.scoreSubTextClass}`}
                    >
                      <span>{second.correctCount} ถูก</span>
                      {second.streak >= 2 && (
                        <span className="inline-flex items-center gap-0.5 text-amber-500 font-bold">
                          <Flame className="w-3 h-3" />
                          {second.streak}
                        </span>
                      )}
                    </div>
                  )}

                  {/* 3D Stepped Silver Pedestal */}
                  <div
                    className={`relative overflow-hidden mt-2 w-full rounded-t-2xl flex flex-col items-center justify-center ${
                      theme.pedestal2Class
                    } ${pedestal3dOn ? (compact ? 'h-20' : 'h-28') : compact ? 'h-12' : 'h-14'}`}
                  >
                    {pedestal3dOn && (
                      <div
                        className={`absolute top-0 left-0 right-0 h-1.5 ${theme.pedestal2TopLip}`}
                      />
                    )}
                    {sparkleOn && (
                      <div className="animate-podium-shimmer absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-white/45 to-transparent pointer-events-none" />
                    )}
                    <Medal className="w-5 h-5 opacity-85 relative z-10" />
                    <span
                      className={`font-mono-tabular text-xs font-extrabold relative z-10 ${theme.pedestal2TextClass}`}
                    >
                      อันดับ 2
                    </span>
                  </div>
                </motion.div>
              ) : (
                <div
                  className={`w-full rounded-t-2xl border border-dashed border-slate-300/60 flex items-center justify-center text-[11px] opacity-55 ${theme.nameSubTextClass} ${
                    compact ? 'h-20' : 'h-28'
                  }`}
                >
                  #2 ว่าง
                </div>
              )}
            </motion.div>

            {/* 1st Place (Center, Grand Royal Pedestal + Rotating Halo + Laurel Crown) */}
            <motion.div
              initial={{ opacity: 0, y: 95 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.04 }}
              className="flex flex-col items-center"
            >
              {first && (
                <motion.div
                  animate={floatingEnabled ? { y: [0, -10, 0] } : undefined}
                  transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}
                  className="w-full flex flex-col items-center"
                >
                  <motion.div
                    animate={
                      crownFxOn
                        ? { y: [0, -3, 0], rotate: [-3, 3, -3] }
                        : undefined
                    }
                    transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                  >
                    <Crown
                      className={`text-amber-400 fill-amber-400 mb-1 drop-shadow ${
                        compact ? 'w-7 h-7' : 'w-9 h-9'
                      }`}
                    />
                  </motion.div>

                  <div className="relative mb-2.5 flex items-center justify-center">
                    {crownFxOn && (
                      <>
                        {/* Rotating Dashed Gold Halo */}
                        <div
                          className={`animate-halo-spin pointer-events-none absolute rounded-full border-2 border-dashed ${
                            compact ? '-inset-3' : '-inset-3.5'
                          }`}
                          style={{ borderColor: theme.haloBorderColor }}
                        />
                        {/* Laurel Wreath Framing Champion */}
                        <div
                          className={`pointer-events-none absolute ${
                            compact ? '-inset-2.5' : '-inset-3'
                          }`}
                        >
                          <LaurelWreathSvg color={theme.accentHex} />
                        </div>
                      </>
                    )}
                    <PlayerAvatar
                      src={first.avatarUrl}
                      name={first.nickname}
                      sizeClass={compact ? 'w-16 h-16 text-xl' : 'w-22 h-22 text-2xl'}
                      ringClass="ring-4 ring-amber-400 shadow-md"
                    />
                    {showGifts && first.lastGiftImageUrl && (
                      <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-lg bg-white border border-amber-300 flex items-center justify-center shadow-sm">
                        <GiftImage
                          src={first.lastGiftImageUrl}
                          alt={first.lastGiftName || 'ของขวัญ'}
                          className="w-5 h-5"
                        />
                      </div>
                    )}
                  </div>

                  {showRankTitle && (
                    <span
                      className={`text-[10px] sm:text-[11px] font-extrabold px-2.5 py-0.5 rounded border mb-1 truncate max-w-full ${theme.rankBadge1Class}`}
                    >
                      {rank1Badge}
                    </span>
                  )}

                  <div
                    className={`font-extrabold truncate max-w-full px-1 ${theme.name1TextClass} ${
                      compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
                    }`}
                  >
                    {first.nickname}
                  </div>
                  <div
                    className={`text-xs sm:text-sm font-mono-tabular font-extrabold ${theme.score1TextClass}`}
                  >
                    {first.score.toLocaleString()} แต้ม
                  </div>

                  {showStats && (
                    <div
                      className={`mt-0.5 flex items-center justify-center gap-2 text-[10px] sm:text-[11px] font-mono-tabular ${theme.scoreSubTextClass}`}
                    >
                      <span>ถูก {first.correctCount} ข้อ</span>
                      {first.giftDiamonds > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-sky-500 font-bold">
                          <Gem className="w-3 h-3" />
                          {first.giftDiamonds}
                        </span>
                      )}
                    </div>
                  )}

                  {/* 3D Stepped Gold Champion Pedestal */}
                  <div
                    className={`relative overflow-hidden mt-2 w-full rounded-t-2xl flex flex-col items-center justify-center ${
                      theme.pedestal1Class
                    } ${pedestal3dOn ? (compact ? 'h-28' : 'h-36') : compact ? 'h-14' : 'h-16'}`}
                  >
                    {pedestal3dOn && (
                      <div
                        className={`absolute top-0 left-0 right-0 h-2 ${theme.pedestal1TopLip}`}
                      />
                    )}
                    {sparkleOn && (
                      <div className="animate-podium-shimmer absolute inset-y-0 w-14 bg-gradient-to-r from-transparent via-white/55 to-transparent pointer-events-none" />
                    )}
                    <Trophy
                      className={`relative z-10 ${compact ? 'w-6 h-6' : 'w-8 h-8'}`}
                    />
                    <span
                      className={`font-mono-tabular text-xs sm:text-sm font-extrabold mt-0.5 relative z-10 ${theme.pedestal1TextClass}`}
                    >
                      แชมป์ #1
                    </span>
                  </div>
                </motion.div>
              )}
            </motion.div>

            {/* 3rd Place (Right) */}
            <motion.div
              initial={{ opacity: 0, y: 65 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 18, delay: 0.28 }}
              className="flex flex-col items-center"
            >
              {third ? (
                <motion.div
                  animate={floatingEnabled ? { y: [0, -5, 0] } : undefined}
                  transition={{
                    repeat: Infinity,
                    duration: 3.3,
                    ease: 'easeInOut',
                    delay: 0.5,
                  }}
                  className="w-full flex flex-col items-center"
                >
                  <div className="relative mb-2 flex items-center justify-center">
                    {crownFxOn && (
                      <div
                        className={`pointer-events-none absolute ${
                          compact ? '-inset-2' : '-inset-2.5'
                        }`}
                      >
                        <LaurelWreathSvg color="#EA580C" />
                      </div>
                    )}
                    <PlayerAvatar
                      src={third.avatarUrl}
                      name={third.nickname}
                      sizeClass={compact ? 'w-11 h-11 text-sm' : 'w-14 h-14 text-base'}
                      ringClass="ring-3 ring-orange-300"
                    />
                    <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-orange-600 text-white text-[10px] font-extrabold flex items-center justify-center border-2 border-white shadow-sm">
                      3
                    </span>
                  </div>

                  {showRankTitle && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border mb-1 truncate max-w-full ${theme.rankBadge3Class}`}
                    >
                      {rank3Badge}
                    </span>
                  )}

                  <div
                    className={`text-xs sm:text-sm font-extrabold truncate max-w-full px-1 ${theme.nameSubTextClass}`}
                  >
                    {third.nickname}
                  </div>
                  <div
                    className={`text-[11px] sm:text-xs font-mono-tabular font-bold ${theme.scoreSubTextClass}`}
                  >
                    {third.score.toLocaleString()} แต้ม
                  </div>

                  {showStats && (
                    <div
                      className={`mt-0.5 flex items-center gap-1.5 text-[10px] font-mono-tabular opacity-80 ${theme.scoreSubTextClass}`}
                    >
                      <span>{third.correctCount} ถูก</span>
                      {third.streak >= 2 && (
                        <span className="inline-flex items-center gap-0.5 text-amber-500 font-bold">
                          <Flame className="w-3 h-3" />
                          {third.streak}
                        </span>
                      )}
                    </div>
                  )}

                  {/* 3D Stepped Bronze Pedestal */}
                  <div
                    className={`relative overflow-hidden mt-2 w-full rounded-t-2xl flex flex-col items-center justify-center ${
                      theme.pedestal3Class
                    } ${pedestal3dOn ? (compact ? 'h-16' : 'h-22') : compact ? 'h-11' : 'h-13'}`}
                  >
                    {pedestal3dOn && (
                      <div
                        className={`absolute top-0 left-0 right-0 h-1.5 ${theme.pedestal3TopLip}`}
                      />
                    )}
                    {sparkleOn && (
                      <div className="animate-podium-shimmer absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />
                    )}
                    <Medal className="w-4 h-4 opacity-85 relative z-10" />
                    <span
                      className={`font-mono-tabular text-xs font-extrabold relative z-10 ${theme.pedestal3TextClass}`}
                    >
                      อันดับ 3
                    </span>
                  </div>
                </motion.div>
              ) : (
                <div
                  className={`w-full rounded-t-2xl border border-dashed border-slate-300/60 flex items-center justify-center text-[11px] opacity-55 ${theme.nameSubTextClass} ${
                    compact ? 'h-16' : 'h-22'
                  }`}
                >
                  #3 ว่าง
                </div>
              )}
            </motion.div>
          </div>
        )}

        {/* Runner-up Ranks #4 & #5 Strip */}
        {showRunnerUps && runnerUps.length > 0 && (
          <div className="w-full max-w-xl mb-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {runnerUps.map((entry, idx) => (
              <div
                key={entry.uniqueId}
                className={`rounded-xl border px-3 py-1.5 flex items-center justify-between gap-2 text-xs shadow-sm ${theme.runnerUpRowClass}`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono-tabular font-extrabold opacity-70 shrink-0">
                    #{idx + 4}
                  </span>
                  <PlayerAvatar
                    src={entry.avatarUrl}
                    name={entry.nickname}
                    sizeClass="w-6 h-6 text-[10px]"
                  />
                  <span className="font-bold truncate">{entry.nickname}</span>
                </div>
                <span className="font-mono-tabular font-extrabold shrink-0">
                  {entry.score.toLocaleString()} แต้ม
                </span>
              </div>
            ))}
          </div>
        )}

        {/* AI Voice Announcer Speech Card */}
        <div
          className={`w-full max-w-xl rounded-2xl border px-3.5 py-2.5 flex items-center gap-2.5 shadow-sm text-left ${theme.speechBoxClass}`}
        >
          {isSpeaking ? (
            <AudioLines className="w-4 h-4 text-[#FF3B5C] shrink-0 animate-pulse" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#FF3B5C] shrink-0" />
          )}
          <span className={`text-xs font-medium line-clamp-2 ${theme.speechTextClass}`}>
            {speechText}
          </span>
        </div>

        {/* Countdown / Manual Restart Action */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
          {summary.autoRestartInSec > 0 && (
            <span
              className={`text-xs font-bold font-mono-tabular ${theme.scoreSubTextClass}`}
            >
              เริ่มแมตช์ใหม่อัตโนมัติใน {summary.autoRestartInSec} วินาที...
            </span>
          )}
          {onStartNewMatch && (
            <button
              type="button"
              onClick={onStartNewMatch}
              className="px-4 py-2 rounded-xl bg-[#FF3B5C] hover:bg-[#e33250] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Play className="w-3.5 h-3.5" />
              <span>เริ่มแมตช์ใหม่ทันที</span>
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
