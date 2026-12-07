import { Gift, Sparkles } from 'lucide-react';
import { ServerGameState } from '../types/game.ts';
import { GiftImage } from './GiftImage.tsx';
import { PlayerAvatar } from './PlayerAvatar.tsx';

interface GiftsShowcaseViewProps {
  state: ServerGameState;
  onSimulateGift: (gift: {
    nickname: string;
    giftName: string;
    giftPictureUrl: string;
    diamondCount: number;
    repeatCount: number;
  }) => Promise<void>;
}

const FEATURED_GIFTS = [
  {
    name: 'Rose (กุหลาบ)',
    diamondCount: 1,
    imageUrl: '/src/assets/images/gift_rose_1796579310040.jpg',
    description: 'ของขวัญยอดนิยม มอบกำลังใจให้ผู้จัดไลฟ์',
  },
  {
    name: 'Rocket (จรวดทะยานฟ้า)',
    diamondCount: 50,
    imageUrl: '/src/assets/images/gift_rocket_1796579310363.jpg',
    description: 'ปลดล็อกเอฟเฟกต์จรวดและโบนัสคะแนน',
  },
  {
    name: 'Royal Crown (มงกุฎแชมป์)',
    diamondCount: 199,
    imageUrl: '/src/assets/images/gift_crown_1796579310356.jpg',
    description: 'ของขวัญระดับแชมป์เปี้ยน พร้อมเสียง AI ขอบคุณพิเศษ',
  },
  {
    name: 'Galaxy (กาแล็กซี)',
    diamondCount: 1000,
    imageUrl: '/src/assets/images/gift_galaxy_1796579311399.jpg',
    description: 'สุดยอดของขวัญอลังการระดับจักรวาล',
  },
];

export function GiftsShowcaseView({
  state,
  onSimulateGift,
}: GiftsShowcaseViewProps) {
  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-3">
          <Gift className="w-7 h-7 text-amber-500" />
          <span>ของขวัญ TikTok Live และลูกเล่นรูปภาพ</span>
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          เมื่อผู้ชมส่งของขวัญจริงใน TikTok Live ระบบจะดึงรูปของขวัญจาก TikTok มาแสดงบนหน้าจอหลักและหน้า OBS ทันที หรือกดทดสอบตัวอย่างด้านล่าง
        </p>
      </div>

      {/* Featured Gift Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {FEATURED_GIFTS.map((gift) => (
          <div
            key={gift.name}
            className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4 shadow-sm"
          >
            <div>
              <div className="flex items-center gap-4">
                <GiftImage
                  src={gift.imageUrl}
                  alt={gift.name}
                  className="w-16 h-16"
                />
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-slate-900 truncate">
                    {gift.name}
                  </h2>
                  <p className="text-xs font-mono-tabular text-amber-600 font-semibold mt-0.5">
                    {gift.diamondCount} เพชร
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                {gift.description}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                void onSimulateGift({
                  nickname: 'ผู้สนับสนุนใจดี',
                  giftName: gift.name,
                  giftPictureUrl: gift.imageUrl,
                  diamondCount: gift.diamondCount,
                  repeatCount: 1,
                })
              }
              className="w-full py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-[#FF3B5C] text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              ทดลองแสดงของขวัญนี้บนเวที
            </button>
          </div>
        ))}
      </div>

      {/* Received Gift History */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-amber-500" />
          <span>ประวัติของขวัญที่ได้รับในไลฟ์นี้</span>
        </h2>

        {state.giftHistory.length === 0 ? (
          <p className="text-sm text-slate-400 py-8 text-center">
            ยังไม่มีประวัติการรับของขวัญในรอบนี้
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.giftHistory.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <GiftImage
                    src={item.giftPictureUrl}
                    alt={item.giftName}
                    className="w-12 h-12"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <PlayerAvatar
                        src={item.avatarUrl}
                        name={item.nickname}
                        sizeClass="w-6 h-6 text-[10px]"
                      />
                      <span className="text-sm font-bold text-slate-900 truncate">
                        {item.nickname}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {item.giftName} · {item.totalDiamonds} เพชร
                    </p>
                  </div>
                </div>
                <span className="font-mono-tabular text-lg font-extrabold text-amber-600 shrink-0">
                  ×{item.repeatCount}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
