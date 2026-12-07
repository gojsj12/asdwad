import { useState } from 'react';

interface PlayerAvatarProps {
  src?: string;
  name: string;
  sizeClass?: string;
  ringClass?: string;
}

const AVATAR_PALETTES = [
  'bg-rose-500 text-white',
  'bg-amber-500 text-white',
  'bg-emerald-600 text-white',
  'bg-sky-600 text-white',
  'bg-violet-600 text-white',
  'bg-indigo-600 text-white',
];

function getPaletteForName(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length];
}

export function PlayerAvatar({
  src,
  name,
  sizeClass = 'w-10 h-10 text-sm',
  ringClass = 'ring-2 ring-slate-200',
}: PlayerAvatarProps) {
  const [imgError, setImgError] = useState(false);
  const initial = (name || '?').trim().charAt(0).toUpperCase();
  const palette = getPaletteForName(name || 'user');

  if (!src || imgError) {
    return (
      <div
        className={`${sizeClass} ${ringClass} ${palette} rounded-full flex items-center justify-center font-bold shrink-0 select-none`}
        aria-label={name}
      >
        {initial}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`รูปโปรไฟล์ของ ${name}`}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${sizeClass} ${ringClass} rounded-full object-cover shrink-0 bg-slate-100`}
    />
  );
}
