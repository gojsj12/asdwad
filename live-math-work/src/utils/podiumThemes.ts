import { PodiumThemeId } from '../types/game.ts';

export interface PodiumThemeSpec {
  id: PodiumThemeId;
  name: string;
  subtitle: string;
  isDark: boolean;
  swatchGradient: string;
  stageShellClass: string;
  spotlightPrimary: string;
  spotlightSecondary: string;
  titleColorClass: string;
  subtitleColorClass: string;
  accentHex: string;
  card1Class: string;
  card2Class: string;
  card3Class: string;
  pedestal1Class: string;
  pedestal2Class: string;
  pedestal3Class: string;
  pedestal1TopLip: string;
  pedestal2TopLip: string;
  pedestal3TopLip: string;
  pedestal1TextClass: string;
  pedestal2TextClass: string;
  pedestal3TextClass: string;
  name1TextClass: string;
  nameSubTextClass: string;
  score1TextClass: string;
  scoreSubTextClass: string;
  rankBadge1Class: string;
  rankBadge2Class: string;
  rankBadge3Class: string;
  haloBorderColor: string;
  speechBoxClass: string;
  speechTextClass: string;
  runnerUpRowClass: string;
}

export const PODIUM_THEMES: PodiumThemeSpec[] = [
  {
    id: 'royal_gold',
    name: 'Royal Gold Palace',
    subtitle: 'เวทีทองคำหรูหรา แสงสปอตไลต์อำพัน',
    isDark: false,
    swatchGradient: 'linear-gradient(135deg, #F59E0B 0%, #FDE68A 50%, #D97706 100%)',
    stageShellClass:
      'border-2 border-amber-300/90 bg-gradient-to-b from-amber-50/95 via-white to-amber-50/60 shadow-xl',
    spotlightPrimary: 'rgba(245, 158, 11, 0.24)',
    spotlightSecondary: 'rgba(251, 191, 36, 0.16)',
    titleColorClass: 'text-slate-900',
    subtitleColorClass: 'text-amber-800/80',
    accentHex: '#D97706',
    card1Class:
      'border-2 border-amber-300 bg-gradient-to-b from-amber-50 via-white to-amber-50/70 shadow-md',
    card2Class:
      'border border-slate-300 bg-gradient-to-b from-slate-50 via-white to-slate-100/70 shadow-sm',
    card3Class:
      'border border-orange-300 bg-gradient-to-b from-orange-50/90 via-white to-orange-50/60 shadow-sm',
    pedestal1Class:
      'bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 border border-amber-300 text-white shadow-lg',
    pedestal2Class:
      'bg-gradient-to-b from-slate-200 via-slate-300 to-slate-400 border border-slate-300 text-slate-900 shadow-md',
    pedestal3Class:
      'bg-gradient-to-b from-orange-200 via-orange-300 to-amber-600/80 border border-orange-300 text-orange-950 shadow-md',
    pedestal1TopLip: 'bg-amber-100/85',
    pedestal2TopLip: 'bg-white/90',
    pedestal3TopLip: 'bg-orange-100/85',
    pedestal1TextClass: 'text-white',
    pedestal2TextClass: 'text-slate-800',
    pedestal3TextClass: 'text-orange-950',
    name1TextClass: 'text-slate-950',
    nameSubTextClass: 'text-slate-900',
    score1TextClass: 'text-amber-700',
    scoreSubTextClass: 'text-slate-700',
    rankBadge1Class: 'text-amber-700 bg-amber-100/90 border-amber-300',
    rankBadge2Class: 'text-slate-700 bg-slate-100 border-slate-300',
    rankBadge3Class: 'text-orange-800 bg-orange-100/90 border-orange-300',
    haloBorderColor: 'rgba(245, 158, 11, 0.75)',
    speechBoxClass: 'bg-white/95 border-amber-200',
    speechTextClass: 'text-slate-800',
    runnerUpRowClass: 'bg-white/90 border-amber-200/80 text-slate-800',
  },
  {
    id: 'diamond_crystal',
    name: 'Diamond Crystal Gala',
    subtitle: 'เวทีคริสตัลสีขาวมุก ประกายเพชรฟ้า',
    isDark: false,
    swatchGradient: 'linear-gradient(135deg, #E0F2FE 0%, #38BDF8 55%, #C084FC 100%)',
    stageShellClass:
      'border-2 border-sky-300/90 bg-gradient-to-b from-sky-50/90 via-white to-indigo-50/60 shadow-xl',
    spotlightPrimary: 'rgba(56, 189, 248, 0.24)',
    spotlightSecondary: 'rgba(99, 102, 241, 0.14)',
    titleColorClass: 'text-slate-900',
    subtitleColorClass: 'text-sky-700',
    accentHex: '#0284C7',
    card1Class:
      'border-2 border-sky-300 bg-gradient-to-b from-sky-50 via-white to-indigo-50/60 shadow-md',
    card2Class:
      'border border-slate-200 bg-gradient-to-b from-white via-slate-50 to-sky-50/40 shadow-sm',
    card3Class:
      'border border-indigo-200 bg-gradient-to-b from-white via-indigo-50/40 to-sky-50/40 shadow-sm',
    pedestal1Class:
      'bg-gradient-to-b from-sky-300 via-sky-500 to-indigo-600 border border-sky-200 text-white shadow-lg',
    pedestal2Class:
      'bg-gradient-to-b from-slate-100 via-slate-200 to-sky-200 border border-white text-slate-900 shadow-md',
    pedestal3Class:
      'bg-gradient-to-b from-indigo-100 via-indigo-200 to-indigo-300 border border-indigo-200 text-indigo-950 shadow-md',
    pedestal1TopLip: 'bg-sky-100/90',
    pedestal2TopLip: 'bg-white',
    pedestal3TopLip: 'bg-indigo-50/90',
    pedestal1TextClass: 'text-white',
    pedestal2TextClass: 'text-slate-800',
    pedestal3TextClass: 'text-indigo-950',
    name1TextClass: 'text-slate-950',
    nameSubTextClass: 'text-slate-900',
    score1TextClass: 'text-sky-700',
    scoreSubTextClass: 'text-slate-700',
    rankBadge1Class: 'text-sky-800 bg-sky-100 border-sky-300',
    rankBadge2Class: 'text-slate-700 bg-slate-100 border-slate-300',
    rankBadge3Class: 'text-indigo-800 bg-indigo-100 border-indigo-200',
    haloBorderColor: 'rgba(14, 165, 233, 0.75)',
    speechBoxClass: 'bg-white/95 border-sky-200',
    speechTextClass: 'text-slate-800',
    runnerUpRowClass: 'bg-white/90 border-sky-200 text-slate-800',
  },
  {
    id: 'obsidian_vip',
    name: 'Obsidian VIP Velvet',
    subtitle: 'เวทีหรูหราพื้นดำกำมะหยี่ ขลิบทอง 24K',
    isDark: true,
    swatchGradient: 'linear-gradient(135deg, #0F172A 0%, #1E293B 55%, #F59E0B 100%)',
    stageShellClass:
      'border-2 border-amber-400/75 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 shadow-2xl',
    spotlightPrimary: 'rgba(251, 191, 36, 0.26)',
    spotlightSecondary: 'rgba(244, 63, 94, 0.16)',
    titleColorClass: 'text-amber-100 tracking-wide',
    subtitleColorClass: 'text-amber-300/90',
    accentHex: '#FBBF24',
    card1Class:
      'border-2 border-amber-400/80 bg-gradient-to-b from-slate-900 via-slate-900 to-amber-950/50 shadow-lg',
    card2Class:
      'border border-slate-600/80 bg-gradient-to-b from-slate-900 via-slate-800/90 to-slate-900 shadow-md',
    card3Class:
      'border border-amber-700/70 bg-gradient-to-b from-slate-900 via-slate-900 to-orange-950/40 shadow-md',
    pedestal1Class:
      'bg-gradient-to-b from-amber-300 via-amber-500 to-amber-700 border border-amber-300 text-slate-950 shadow-lg',
    pedestal2Class:
      'bg-gradient-to-b from-slate-300 via-slate-400 to-slate-600 border border-slate-300 text-slate-950 shadow-md',
    pedestal3Class:
      'bg-gradient-to-b from-orange-300 via-amber-600 to-amber-800 border border-orange-300 text-white shadow-md',
    pedestal1TopLip: 'bg-amber-100/90',
    pedestal2TopLip: 'bg-slate-100/90',
    pedestal3TopLip: 'bg-orange-200/80',
    pedestal1TextClass: 'text-slate-950',
    pedestal2TextClass: 'text-slate-950',
    pedestal3TextClass: 'text-white',
    name1TextClass: 'text-amber-50 tracking-wide',
    nameSubTextClass: 'text-slate-100 tracking-wide',
    score1TextClass: 'text-amber-300',
    scoreSubTextClass: 'text-slate-200',
    rankBadge1Class: 'text-amber-200 bg-amber-500/20 border-amber-400/60',
    rankBadge2Class: 'text-slate-200 bg-slate-700/80 border-slate-500',
    rankBadge3Class: 'text-orange-200 bg-orange-500/20 border-orange-400/50',
    haloBorderColor: 'rgba(251, 191, 36, 0.85)',
    speechBoxClass: 'bg-slate-900/95 border-amber-500/40',
    speechTextClass: 'text-slate-100',
    runnerUpRowClass: 'bg-slate-900/90 border-slate-700 text-slate-100',
  },
  {
    id: 'aurora_stage',
    name: 'Aurora Championship',
    subtitle: 'เวทีแชมป์แกรนด์ไฟนอล แสงออโรรามรกต-ทอง',
    isDark: false,
    swatchGradient: 'linear-gradient(135deg, #10B981 0%, #38BDF8 50%, #F59E0B 100%)',
    stageShellClass:
      'border-2 border-emerald-300/90 bg-gradient-to-b from-emerald-50/90 via-white to-sky-50/80 shadow-xl',
    spotlightPrimary: 'rgba(16, 185, 129, 0.22)',
    spotlightSecondary: 'rgba(245, 158, 11, 0.18)',
    titleColorClass: 'text-slate-900',
    subtitleColorClass: 'text-emerald-800/80',
    accentHex: '#059669',
    card1Class:
      'border-2 border-emerald-400 bg-gradient-to-b from-emerald-50 via-white to-amber-50/60 shadow-md',
    card2Class:
      'border border-sky-200 bg-gradient-to-b from-sky-50/70 via-white to-white shadow-sm',
    card3Class:
      'border border-teal-200 bg-gradient-to-b from-teal-50/70 via-white to-white shadow-sm',
    pedestal1Class:
      'bg-gradient-to-b from-emerald-400 via-teal-500 to-emerald-700 border border-emerald-300 text-white shadow-lg',
    pedestal2Class:
      'bg-gradient-to-b from-sky-200 via-sky-300 to-sky-500 border border-sky-200 text-slate-950 shadow-md',
    pedestal3Class:
      'bg-gradient-to-b from-amber-200 via-amber-300 to-amber-500 border border-amber-200 text-amber-950 shadow-md',
    pedestal1TopLip: 'bg-emerald-100/90',
    pedestal2TopLip: 'bg-sky-100/90',
    pedestal3TopLip: 'bg-amber-100/90',
    pedestal1TextClass: 'text-white',
    pedestal2TextClass: 'text-slate-950',
    pedestal3TextClass: 'text-amber-950',
    name1TextClass: 'text-slate-950',
    nameSubTextClass: 'text-slate-900',
    score1TextClass: 'text-emerald-700',
    scoreSubTextClass: 'text-slate-700',
    rankBadge1Class: 'text-emerald-800 bg-emerald-100 border-emerald-300',
    rankBadge2Class: 'text-sky-800 bg-sky-100 border-sky-300',
    rankBadge3Class: 'text-amber-800 bg-amber-100 border-amber-300',
    haloBorderColor: 'rgba(16, 185, 129, 0.75)',
    speechBoxClass: 'bg-white/95 border-emerald-200',
    speechTextClass: 'text-slate-800',
    runnerUpRowClass: 'bg-white/90 border-emerald-200 text-slate-800',
  },
];

export function getPodiumTheme(id?: string): PodiumThemeSpec {
  return PODIUM_THEMES.find((t) => t.id === id) || PODIUM_THEMES[0];
}
