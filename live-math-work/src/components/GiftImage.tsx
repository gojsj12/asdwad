import { Gift } from 'lucide-react';
import { useState } from 'react';

interface GiftImageProps {
  src?: string;
  alt: string;
  className?: string;
}

export function GiftImage({ src, alt, className = 'w-16 h-16' }: GiftImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${className} rounded-xl bg-gradient-to-br from-amber-50 to-rose-50 border border-amber-200 flex items-center justify-center shrink-0`}
        aria-label={alt}
      >
        <Gift className="w-1/2 h-1/2 text-amber-500" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} rounded-xl object-cover shrink-0 bg-white border border-slate-200`}
    />
  );
}
