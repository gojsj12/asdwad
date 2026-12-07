import { Volume2, VolumeX } from 'lucide-react';

export type AppSection = 'stage' | 'obs' | 'admin' | 'gifts';

interface TopNavProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  audioUnlocked: boolean;
  onToggleAudio: () => void;
}

export function TopNav({
  activeSection,
  onNavigate,
  audioUnlocked,
  onToggleAudio,
}: TopNavProps) {
  const navItems: { id: AppSection; label: string }[] = [
    { id: 'stage', label: 'หน้าหลักเกมไลฟ์' },
    { id: 'obs', label: 'หน้า OBS ไลฟ์' },
    { id: 'admin', label: 'หลังบ้านตั้งค่า' },
    { id: 'gifts', label: 'ของขวัญและลูกเล่น' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate('stage')}
          className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-[#FF3B5C] transition-colors cursor-pointer"
        >
          ไลฟ์แมทช์ อารีนา
        </button>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                  isActive
                    ? 'text-slate-950 font-semibold border-[#FF3B5C]'
                    : 'text-slate-500 border-transparent hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleAudio}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              audioUnlocked
                ? 'bg-[#FF3B5C] text-white hover:bg-[#e33250]'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {audioUnlocked ? (
              <Volume2 className="w-4 h-4 shrink-0" />
            ) : (
              <VolumeX className="w-4 h-4 shrink-0" />
            )}
            <span>{audioUnlocked ? 'เสียง AI พร้อมอ่าน' : 'เปิดเสียง AI อ่าน'}</span>
          </button>
        </div>
      </div>

      {/* Compact mobile tab switcher */}
      <div className="flex md:hidden items-center gap-4 px-4 pb-2.5 overflow-x-auto text-xs font-medium border-t border-slate-100 pt-2">
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`whitespace-nowrap shrink-0 pb-1 border-b-2 ${
                isActive
                  ? 'text-slate-900 font-semibold border-[#FF3B5C]'
                  : 'text-slate-500 border-transparent'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
