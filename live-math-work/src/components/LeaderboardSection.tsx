import { Crown, Flame, Gem, Medal, Sparkles, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import { GameConfig, LeaderboardEntry } from '../types/game.ts';
import { getPodiumTheme } from '../utils/podiumThemes.ts';
import { GiftImage } from './GiftImage.tsx';
import { PlayerAvatar } from './PlayerAvatar.tsx';

interface LeaderboardSectionProps {
  entries: LeaderboardEntry[];
  onOpenAdmin?: () => void;
  variant?: 'full' | 'compact';
  maxCompactItems?: number;
  maxFullItems?: number;
  showStats?: boolean;
  showGifts?: boolean;
  podiumTitle?: string;
  config?: Partial<GameConfig>;
}

function LaurelSvg({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      className="w-full h-full pointer-events-none"
    >
      <g fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round">
        <path d="M36 96 C20 80, 18 46, 36 24" opacity="0.85" />
        <path d="M84 96 C100 80, 102 46, 84 24" opacity="0.85" />
      </g>
      <g fill={color} opacity="0.9">
        <ellipse cx="24" cy="76" rx="5.4" ry="2.5" transform="rotate(-35 24 76)" />
        <ellipse cx="20" cy="60" rx="5.4" ry="2.5" transform="rotate(-15 20 60)" />
        <ellipse cx="23" cy="44" rx="5.4" ry="2.5" transform="rotate(10 23 44)" />
        <ellipse cx="30" cy="30" rx="5.0" ry="2.4" transform="rotate(30 30 30)" />
        <ellipse cx="96" cy="76" rx="5.4" ry="2.5" transform="rotate(35 96 76)" />
        <ellipse cx="100" cy="60" rx="5.4" ry="2.5" transform="rotate(15 100 60)" />
        <ellipse cx="97" cy="44" rx="5.4" ry="2.5" transform="rotate(-10 97 44)" />
        <ellipse cx="90" cy="30" rx="5.0" ry="2.4" transform="rotate(-30 90 30)" />
      </g>
    </svg>
  );
}

export function LeaderboardSection({
  entries,
  onOpenAdmin,
  variant = 'full',
  maxCompactItems = 5,
  maxFullItems = 15,
  showStats = true,
  showGifts = true,
  podiumTitle = 'ทำเนียบแชมป์และตารางคะแนนสด',
  config,
}: LeaderboardSectionProps) {
  if (variant === 'compact') {
    const topItems = entries.slice(0, maxCompactItems);
    return (
      <div className="rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-sm p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
            <span>ตารางคะแนนสด (ที่ 1–{maxCompactItems})</span>
          </h3>
          <span className="text-xs text-slate-500 font-mono-tabular">
            {entries.length} คน
          </span>
        </div>

        {topItems.length === 0 ? (
          <p className="text-xs text-slate-500 py-5 text-center">
            ยังไม่มีคะแนน รอผู้ตอบถูกคนแรกในไลฟ์!
          </p>
        ) : (
          <div className="mt-2.5 space-y-1.5">
            {topItems.map((entry, idx) => {
              const rank = idx + 1;
              const rowStyle =
                rank === 1
                  ? 'bg-amber-50/90 border-amber-200'
                  : rank === 2
                    ? 'bg-slate-50 border-slate-200'
                    : rank === 3
                      ? 'bg-orange-50/70 border-orange-200'
                      : 'bg-white border-slate-100';

              const rankBadgeColor =
                rank === 1
                  ? 'text-amber-600'
                  : rank === 2
                    ? 'text-slate-600'
                    : rank === 3
                      ? 'text-orange-600'
                      : 'text-slate-400';

              return (
                <div
                  key={entry.uniqueId}
                  className={`flex items-center justify-between gap-2.5 px-2.5 py-1.5 rounded-xl border ${rowStyle}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-6 text-center font-mono-tabular text-xs font-extrabold shrink-0 flex items-center justify-center ${rankBadgeColor}`}
                    >
                      {rank === 1 ? (
                        <Crown className="w-4 h-4 text-amber-500" />
                      ) : (
                        `#${rank}`
                      )}
                    </span>
                    <PlayerAvatar
                      src={entry.avatarUrl}
                      name={entry.nickname}
                      sizeClass="w-8 h-8 text-xs"
                      ringClass={
                        rank === 1
                          ? 'ring-2 ring-amber-400'
                          : 'ring-1 ring-slate-200'
                      }
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {entry.nickname}
                      </p>
                      <p className="text-[10px] text-slate-500 font-mono-tabular truncate">
                        ถูก {entry.correctCount} ข้อ
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono-tabular text-sm font-extrabold text-slate-900">
                      {entry.score.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-500 ml-1">แต้ม</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  const theme = getPodiumTheme(config?.podiumTheme);
  const spotlightOn = config?.podiumSpotlightEnabled ?? true;
  const crownFxOn = config?.podiumCrownEffectEnabled ?? true;
  const sparkleOn = config?.podiumSparkleBurstEnabled ?? true;
  const pedestal3dOn = config?.podium3dPedestalEnabled ?? true;
  const floatingOn = config?.podiumFloatingEnabled ?? true;
  const showRankTitle = config?.podiumShowRankTitleEnabled ?? true;
  const rank1Badge = config?.podiumRank1BadgeText?.trim() || 'แชมป์ไร้พ่าย';
  const rank2Badge = config?.podiumRank2BadgeText?.trim() || 'รองแชมป์ยอดเยี่ยม';
  const rank3Badge = config?.podiumRank3BadgeText?.trim() || 'ท็อป 3 สุดแกร่ง';

  const first = entries[0] || null;
  const second = entries[1] || null;
  const third = entries[2] || null;
  const rest = entries.slice(3, Math.max(3, maxFullItems));

  const renderLuxuryPodiumSlot = (entry: LeaderboardEntry | null, rank: 1 | 2 | 3) => {
    const isFirst = rank === 1;
    const isSecond = rank === 2;

    const cardSurface = isFirst
      ? theme.card1Class
      : isSecond
        ? theme.card2Class
        : theme.card3Class;

    const pedestalSurface = isFirst
      ? theme.pedestal1Class
      : isSecond
        ? theme.pedestal2Class
        : theme.pedestal3Class;

    const topLipClass = isFirst
      ? theme.pedestal1TopLip
      : isSecond
        ? theme.pedestal2TopLip
        : theme.pedestal3TopLip;

    const pedestalTextClass = isFirst
      ? theme.pedestal1TextClass
      : isSecond
        ? theme.pedestal2TextClass
        : theme.pedestal3TextClass;

    const ringColor = isFirst
      ? 'ring-4 ring-amber-400'
      : isSecond
        ? 'ring-3 ring-slate-300'
        : 'ring-3 ring-orange-300';

    const rankBadgeClass = isFirst
      ? theme.rankBadge1Class
      : isSecond
        ? theme.rankBadge2Class
        : theme.rankBadge3Class;

    const rankTitleText = isFirst
      ? rank1Badge
      : isSecond
        ? rank2Badge
        : rank3Badge;

    const laurelColor = isFirst ? theme.accentHex : isSecond ? '#94A3B8' : '#EA580C';

    return (
      <motion.div
        animate={
          floatingOn && entry
            ? { y: isFirst ? [0, -8, 0] : isSecond ? [0, -5, 0] : [0, -4, 0] }
            : undefined
        }
        transition={{
          repeat: Infinity,
          duration: isFirst ? 2.8 : isSecond ? 3.2 : 3.5,
          ease: 'easeInOut',
          delay: isFirst ? 0 : isSecond ? 0.35 : 0.65,
        }}
        className="flex flex-col items-center"
      >
        {/* Upper Luxury Champion Card */}
        <div
          className={`relative overflow-hidden w-full rounded-t-3xl ${
            pedestal3dOn ? 'rounded-b-md' : 'rounded-b-3xl'
          } p-4 sm:p-5 flex flex-col items-center text-center ${cardSurface}`}
        >
          {sparkleOn && entry && (
            <div className="animate-podium-shimmer absolute inset-y-0 w-12 bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none" />
          )}

          {/* Crown / Medal Header */}
          <div className="flex items-center gap-1.5 text-xs font-extrabold mb-3 relative z-10">
            {isFirst ? (
              <Crown className="w-5 h-5 text-amber-400 fill-amber-400" />
            ) : (
              <Medal
                className={`w-4 h-4 ${isSecond ? 'text-slate-400' : 'text-orange-500'}`}
              />
            )}
            <span className={isFirst ? theme.score1TextClass : theme.scoreSubTextClass}>
              อันดับที่ {rank}
            </span>
          </div>

          {entry ? (
            <div className="relative z-10 flex flex-col items-center w-full">
              {/* Avatar with Rotating Halo & Laurel Wreath */}
              <div className="relative mb-3 flex items-center justify-center">
                {crownFxOn && isFirst && (
                  <div
                    className="animate-halo-spin pointer-events-none absolute -inset-3 rounded-full border-2 border-dashed"
                    style={{ borderColor: theme.haloBorderColor }}
                  />
                )}
                {crownFxOn && (
                  <div className="pointer-events-none absolute -inset-2.5">
                    <LaurelSvg color={laurelColor} />
                  </div>
                )}
                <PlayerAvatar
                  src={entry.avatarUrl}
                  name={entry.nickname}
                  sizeClass={isFirst ? 'w-20 h-20 text-2xl' : 'w-16 h-16 text-xl'}
                  ringClass={ringColor}
                />
                {showGifts && entry.lastGiftImageUrl && (
                  <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-lg bg-white border border-amber-300 flex items-center justify-center shadow-sm">
                    <GiftImage
                      src={entry.lastGiftImageUrl}
                      alt={entry.lastGiftName || 'ของขวัญ'}
                      className="w-5 h-5"
                    />
                  </div>
                )}
              </div>

              {showRankTitle && (
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded border mb-1.5 truncate max-w-full ${rankBadgeClass}`}
                >
                  {rankTitleText}
                </span>
              )}

              <p
                className={`text-base sm:text-lg font-extrabold truncate max-w-[200px] ${
                  isFirst ? theme.name1TextClass : theme.nameSubTextClass
                }`}
              >
                {entry.nickname}
              </p>
              <p className={`text-xs opacity-70 truncate max-w-[200px] ${theme.scoreSubTextClass}`}>
                @{entry.uniqueId}
              </p>

              <div
                className={`mt-2.5 font-mono-tabular text-2xl sm:text-3xl font-extrabold ${
                  isFirst ? theme.score1TextClass : theme.scoreSubTextClass
                }`}
              >
                {entry.score.toLocaleString()}{' '}
                <span className="text-xs font-semibold opacity-75">คะแนน</span>
              </div>

              {showStats && (
                <div
                  className={`mt-2 flex items-center justify-center gap-2 text-xs font-mono-tabular opacity-85 ${theme.scoreSubTextClass}`}
                >
                  <span>ถูก {entry.correctCount} ข้อ</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-0.5 text-amber-500 font-bold">
                    <Flame className="w-3.5 h-3.5" />
                    {entry.streak}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-0.5 text-sky-500 font-bold">
                    <Gem className="w-3.5 h-3.5" />
                    {entry.giftDiamonds}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className={`py-8 text-xs opacity-55 relative z-10 ${theme.scoreSubTextClass}`}>
              รอผู้ท้าชิงอันดับที่ {rank}
            </div>
          )}
        </div>

        {/* 3D Stepped Metallic Base Pedestal */}
        {pedestal3dOn && (
          <div
            className={`relative overflow-hidden w-full rounded-b-2xl flex items-center justify-center gap-2 ${pedestalSurface} ${
              isFirst ? 'h-16 sm:h-20' : isSecond ? 'h-12 sm:h-14' : 'h-10 sm:h-11'
            }`}
          >
            <div className={`absolute top-0 left-0 right-0 h-1.5 ${topLipClass}`} />
            {sparkleOn && (
              <div className="animate-podium-shimmer absolute inset-y-0 w-14 bg-gradient-to-r from-transparent via-white/45 to-transparent pointer-events-none" />
            )}
            <span
              className={`font-mono-tabular text-sm font-extrabold tracking-wide relative z-10 ${pedestalTextClass}`}
            >
              {isFirst ? 'CHAMPION · #1' : isSecond ? 'RUNNER-UP · #2' : 'TOP 3 · #3'}
            </span>
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <section
      className="mt-8 border-t border-slate-200 pt-8"
      aria-label="ตารางอันดับคะแนนผู้เล่น"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-amber-500 shrink-0" />
            <span>{podiumTitle}</span>
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            กระดานเวทีเกียรติยศอันดับ 1 · 2 · 3 พร้อมแสงสปอตไลต์ วงแหวนมงกุฎ และตารางคะแนนสด
          </p>
        </div>

        <div className="text-xs text-slate-500 font-mono-tabular">
          ผู้ร่วมสนุกทั้งหมด {entries.length} คน
        </div>
      </div>

      {entries.length === 0 ? (
        <div
          className={`relative overflow-hidden rounded-3xl p-8 text-center ${theme.stageShellClass}`}
        >
          {spotlightOn && (
            <div
              className="animate-spotlight-breath pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 w-[55%] h-[80%]"
              style={{
                background: `linear-gradient(180deg, ${theme.spotlightPrimary} 0%, transparent 92%)`,
                clipPath: 'polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)',
              }}
            />
          )}
          <div className="relative z-10">
            <Trophy
              className="w-11 h-11 mx-auto mb-3"
              style={{ color: theme.accentHex }}
            />
            <p className={`text-base font-bold ${theme.name1TextClass}`}>
              ยังไม่มีผู้ทำคะแนนขึ้นแท่นเวทีแชมป์ในรอบนี้
            </p>
            <p className={`text-sm mt-1 max-w-md mx-auto opacity-80 ${theme.scoreSubTextClass}`}>
              พิมพ์คำตอบที่เป็นตัวเลขในช่องแชท TikTok Live หรือทดลองตอบคำถามจากหน้าจอหลักเพื่อขึ้นแท่นอันดับ 1
            </p>
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="mt-4 px-4 py-2 rounded-lg bg-[#FF3B5C] text-white text-xs font-semibold hover:bg-[#e33250] transition-colors cursor-pointer"
              >
                ไปที่หลังบ้านเพื่อเชื่อมต่อช่องไลฟ์
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Grand Luxury Podium Top 1-2-3 Stage */}
          <div
            className={`relative overflow-hidden rounded-3xl p-5 sm:p-7 ${theme.stageShellClass}`}
          >
            {spotlightOn && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div
                  className="animate-spotlight-breath absolute -top-10 left-1/2 -translate-x-1/2 w-[48%] h-[85%]"
                  style={{
                    background: `linear-gradient(180deg, ${theme.spotlightPrimary} 0%, transparent 90%)`,
                    clipPath: 'polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)',
                  }}
                />
                <div
                  className="animate-spotlight-breath absolute -top-8 left-[8%] w-[30%] h-[72%]"
                  style={{
                    background: `linear-gradient(180deg, ${theme.spotlightSecondary} 0%, transparent 90%)`,
                    clipPath: 'polygon(28% 0%, 72% 0%, 100% 100%, 0% 100%)',
                    animationDelay: '0.7s',
                  }}
                />
                <div
                  className="animate-spotlight-breath absolute -top-8 right-[8%] w-[30%] h-[72%]"
                  style={{
                    background: `linear-gradient(180deg, ${theme.spotlightSecondary} 0%, transparent 90%)`,
                    clipPath: 'polygon(28% 0%, 72% 0%, 100% 100%, 0% 100%)',
                    animationDelay: '1.4s',
                  }}
                />
              </div>
            )}

            {sparkleOn && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <Sparkles className="animate-sparkle-twinkle absolute top-5 left-7 w-4 h-4 text-amber-400" />
                <Sparkles
                  className="animate-sparkle-twinkle absolute top-7 right-8 w-5 h-5 text-amber-300"
                  style={{ animationDelay: '0.8s' }}
                />
                <Sparkles
                  className="animate-sparkle-twinkle absolute bottom-6 left-1/4 w-3.5 h-3.5 text-sky-400"
                  style={{ animationDelay: '1.3s' }}
                />
              </div>
            )}

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div className="order-2 md:order-1">
                {renderLuxuryPodiumSlot(second, 2)}
              </div>
              <div className="order-1 md:order-2">
                {renderLuxuryPodiumSlot(first, 1)}
              </div>
              <div className="order-3 md:order-3">
                {renderLuxuryPodiumSlot(third, 3)}
              </div>
            </div>
          </div>

          {/* Ranks #4+ Table */}
          {rest.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4 w-20">อันดับ</th>
                      <th className="py-3 px-4">ผู้เล่น</th>
                      <th className="py-3 px-4 text-right">ตอบถูก</th>
                      <th className="py-3 px-4 text-right">ต่อเนื่อง</th>
                      <th className="py-3 px-4 text-right">ของขวัญ</th>
                      <th className="py-3 px-4 text-right">คะแนนรวม</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {rest.map((entry, idx) => (
                      <tr
                        key={entry.uniqueId}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-3 px-4 font-mono-tabular font-bold text-slate-600">
                          #{idx + 4}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <PlayerAvatar
                              src={entry.avatarUrl}
                              name={entry.nickname}
                              sizeClass="w-9 h-9 text-xs"
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900 truncate">
                                {entry.nickname}
                              </p>
                              <p className="text-xs text-slate-500 truncate">
                                @{entry.uniqueId}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-mono-tabular text-slate-700">
                          {entry.correctCount}
                        </td>
                        <td className="py-3 px-4 text-right font-mono-tabular text-amber-600 font-semibold">
                          <span className="inline-flex items-center justify-end gap-1">
                            <Flame className="w-3.5 h-3.5" />
                            {entry.streak}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono-tabular text-sky-600 font-semibold">
                          <span className="inline-flex items-center justify-end gap-1.5">
                            {showGifts && entry.lastGiftImageUrl ? (
                              <img
                                src={entry.lastGiftImageUrl}
                                alt={entry.lastGiftName || 'ของขวัญ'}
                                referrerPolicy="no-referrer"
                                className="w-5 h-5 rounded object-cover border border-slate-200"
                              />
                            ) : (
                              <Gem className="w-3.5 h-3.5" />
                            )}
                            {entry.giftDiamonds}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono-tabular font-bold text-slate-900">
                          {entry.score.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
