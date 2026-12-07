import { useEffect, useMemo, useState } from 'react';
import { Clock, Megaphone, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import type { GameConfig } from '../types/game.ts';

interface GameNoticeBannerProps {
  config: GameConfig;
  compact?: boolean;
}

const pad = (value: number) => String(value).padStart(2, '0');

export function GameNoticeBanner({ config, compact = false }: GameNoticeBannerProps) {
  const [now, setNow] = useState(Date.now());
  const [deadline, setDeadline] = useState<number | null>(null);
  const [typedText, setTypedText] = useState('');

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const openAt = config.gameOpenAt ? new Date(config.gameOpenAt).getTime() : NaN;
  const closeAt = config.gameCloseAt ? new Date(config.gameCloseAt).getTime() : NaN;
  const scheduleNotice = config.gameScheduleEnabled && (
    (Number.isFinite(openAt) && now < openAt) ||
    (Number.isFinite(closeAt) && now >= closeAt)
  );
  const visible = config.gameManualState === 'closed' ||
    (config.gameManualState === 'auto' && scheduleNotice);

  useEffect(() => {
    if (!visible) {
      setDeadline(null);
      return;
    }
    if (config.gameManualState !== 'closed' && Number.isFinite(openAt) && openAt > Date.now()) {
      setDeadline(openAt);
      return;
    }
    if (config.gameManualState === 'closed' && Number(config.gameNoticeEndsAt) > 0) {
      setDeadline(Number(config.gameNoticeEndsAt));
      return;
    }
    const seconds = Math.max(0,
      (Number(config.gameClosedCountdownHours) || 0) * 3600 +
      (Number(config.gameClosedCountdownMinutes) || 0) * 60 +
      (Number(config.gameClosedCountdownSeconds) || 0));
    setDeadline(seconds > 0 ? Date.now() + seconds * 1000 : null);
  }, [visible, config.gameManualState, config.gameOpenAt, config.gameCloseAt,
      config.gameClosedCountdownHours, config.gameClosedCountdownMinutes,
      config.gameClosedCountdownSeconds, config.gameNoticeEndsAt]);

  const message = config.gameClosedMessage || 'กำลังเตรียมสนามเกม โปรดติดตามประกาศ';
  useEffect(() => {
    setTypedText('');
    if (!visible || config.gameClosedTextEffect !== 'typewriter') return;
    let index = 0;
    const speed = Math.max(15, 55 / Math.max(0.3, config.gameClosedAnimationSpeed || 1));
    const timer = window.setInterval(() => {
      index += 1;
      setTypedText(message.slice(0, index));
      if (index >= message.length) window.clearInterval(timer);
    }, speed);
    return () => window.clearInterval(timer);
  }, [visible, message, config.gameClosedTextEffect, config.gameClosedAnimationSpeed]);

  const remaining = deadline === null ? 0 : Math.max(0, Math.ceil((deadline - now) / 1000));
  const shouldShow = visible && (deadline === null || deadline > now);
  const hours = Math.floor(remaining / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;
  const effect = config.gameClosedEffect || 'warp';
  const animation = useMemo(() => {
    if (effect === 'cartoon') return { initial: { opacity: 0, scale: 0.82, y: 12, rotate: -1.5 }, animate: { opacity: 1, scale: 1, y: 0, rotate: 0 } };
    if (effect === 'fade') return { initial: { opacity: 0 }, animate: { opacity: 1 } };
    return { initial: { opacity: 0, scale: 0.94, filter: 'blur(8px)' }, animate: { opacity: 1, scale: 1, filter: 'blur(0px)' } };
  }, [effect]);

  if (!shouldShow) return null;

  return (
    <motion.section
      initial={animation.initial}
      animate={animation.animate}
      transition={{ duration: Math.max(0.2, 0.55 / Math.max(0.3, config.gameClosedAnimationSpeed || 1)), ease: 'easeOut' }}
      className={`relative flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 text-amber-900 ${compact ? 'px-2.5 py-2' : 'px-3 py-2.5'}`}
      aria-live="polite"
    >
      <div className="shrink-0 rounded-lg bg-amber-100 p-1.5 text-amber-700">
        <Megaphone className="h-3.5 w-3.5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold">
          <Sparkles className="h-3 w-3 shrink-0 text-amber-600" />
          <span className="truncate">{config.gameClosedTitle || 'ประกาศจากผู้ดูแลเกม'}</span>
        </div>
        <p className="mt-0.5 text-[10px] sm:text-[11px] leading-snug text-amber-800">
          {config.gameClosedTextEffect === 'typewriter' ? typedText : message}
          {config.gameClosedTextEffect === 'typewriter' && <span className="typing-caret">|</span>}
        </p>
      </div>
      {deadline !== null && (
        <div className="shrink-0 rounded-lg border border-amber-200 bg-white/80 px-2 py-1 font-mono tabular-nums text-xs font-black text-amber-700">
          {pad(hours)}:{pad(minutes)}:{pad(seconds)}
        </div>
      )}
    </motion.section>
  );
}
