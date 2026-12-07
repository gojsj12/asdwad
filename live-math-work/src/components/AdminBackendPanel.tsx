import { ChangeEvent, FormEvent, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Crown,
  Download,
  FileJson,
  FolderArchive,
  Gift,
  Heart,
  ImagePlus,
  Link2,
  Megaphone,
  MonitorPlay,
  Music,
  Palette,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Settings,
  Shuffle,
  SkipForward,
  Sliders,
  Sparkles,
  ToggleRight,
  Trash2,
  Trophy,
  Unplug,
  Upload,
  UserCheck,
  UserPlus,
  Volume2,
  Zap,
} from 'lucide-react';
import {
  AiStyle,
  AiVoiceName,
  DifficultyLevel,
  EquationFontSize,
  GameConfig,
  GameModeId,
  MusicTrackId,
  OrderMode,
  PodiumThemeId,
  ServerGameState,
  StageBorderRadius,
  StageCardStyle,
} from '../types/game.ts';
import { GAME_MODES } from '../utils/mathEngine.ts';
import { getPodiumTheme, PODIUM_THEMES } from '../utils/podiumThemes.ts';
import { BACKGROUND_PRESETS } from '../utils/studioThemes.ts';
import { GiftImage } from './GiftImage.tsx';

interface AdminBackendPanelProps {
  state: ServerGameState;
  onUpdateConfig: (partial: Partial<GameConfig>) => Promise<void>;
  onConnectTikTok: (
    handle: string,
    options?: { roomId?: string; signApiKey?: string }
  ) => Promise<{ ok: boolean; error?: string }>;
  onCheckTikTok: (
    handle: string,
    options?: { roomId?: string; signApiKey?: string }
  ) => Promise<{
    ok: boolean;
    isLive?: boolean;
    handle?: string;
    roomId?: string;
    title?: string | null;
    viewerCount?: number;
    error?: string;
  }>;
  onDisconnectTikTok: () => Promise<void>;
  onControl: (
    action:
      | 'start'
      | 'pause'
      | 'resume'
      | 'next'
      | 'reset_scores'
      | 'switch_mode'
      | 'trigger_fever'
      | 'finish_match'
      | 'new_match',
    mode?: GameModeId
  ) => Promise<void>;
  onSimulateChat: (payload: {
    nickname: string;
    comment: string;
    avatarUrl?: string;
  }) => Promise<void>;
  onSimulateSocial: (payload: {
    eventType: 'join' | 'follow' | 'like';
    nickname: string;
  }) => Promise<void>;
  onSimulateGift: (payload: {
    nickname: string;
    giftName: string;
    giftPictureUrl: string;
    diamondCount: number;
    repeatCount: number;
  }) => Promise<void>;
  onTestAiVoice: (text: string) => Promise<{ ok: boolean; error?: string }>;
  onImportBackup: (backup: {
    config?: Partial<GameConfig>;
    leaderboard?: ServerGameState['leaderboard'];
  }) => Promise<void>;
  onBackToStage: () => void;
  onOpenObs: () => void;
}

const PRESET_MASCOTS = [
  {
    label: 'นกฮูกโทนสว่าง',
    url: '/src/assets/images/mascot_owl_light_1796579948394.jpg',
  },
  {
    label: 'ถ้วยรางวัลแชมป์',
    url: '/src/assets/images/trophy_winner_light_1796579948415.jpg',
  },
  {
    label: 'มงกุฎเกียรติยศ',
    url: '/src/assets/images/gift_crown_1796579310356.jpg',
  },
  {
    label: 'จรวดอวกาศ',
    url: '/src/assets/images/gift_rocket_1796579310363.jpg',
  },
];

const PRESET_GIFTS = [
  {
    name: 'Rose',
    url: '/src/assets/images/gift_rose_1796579310040.jpg',
    diamonds: 1,
  },
  {
    name: 'Rocket',
    url: '/src/assets/images/gift_rocket_1796579310363.jpg',
    diamonds: 50,
  },
  {
    name: 'Royal Crown',
    url: '/src/assets/images/gift_crown_1796579310356.jpg',
    diamonds: 199,
  },
  {
    name: 'Galaxy',
    url: '/src/assets/images/gift_galaxy_1796579311399.jpg',
    diamonds: 1000,
  },
];

export function AdminBackendPanel({
  state,
  onUpdateConfig,
  onConnectTikTok,
  onCheckTikTok,
  onDisconnectTikTok,
  onControl,
  onSimulateChat,
  onSimulateSocial,
  onSimulateGift,
  onTestAiVoice,
  onImportBackup,
  onBackToStage,
  onOpenObs,
}: AdminBackendPanelProps) {
  const [channelInput, setChannelInput] = useState(
    state.channelHandle ? `@${state.channelHandle}` : ''
  );
  const [roomIdInput, setRoomIdInput] = useState('');
  const [signApiKeyInput, setSignApiKeyInput] = useState('');
  const [showAdvancedConnect, setShowAdvancedConnect] = useState(false);
  const [connectLoading, setConnectLoading] = useState(false);
  const [checkingLive, setCheckingLive] = useState(false);
  const [connectFeedback, setConnectFeedback] = useState<string | null>(null);
  const [checkResult, setCheckResult] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const [aiTestText, setAiTestText] = useState(
    'ยินดีด้วยครับคุณน้องมิ้น ตอบถูกไวมาก รับไปเลย 15 คะแนน!'
  );
  const [aiTesting, setAiTesting] = useState(false);
  const [aiTestFeedback, setAiTestFeedback] = useState<string | null>(null);

  const [newStickerLabel, setNewStickerLabel] = useState('');
  const [newStickerUrl, setNewStickerUrl] = useState('');

  const [simName, setSimName] = useState('น้องพลอย_Live');
  const [simComment, setSimComment] = useState('');
  const [simGiftIdx, setSimGiftIdx] = useState(0);
  const [simGiftRepeat, setSimGiftRepeat] = useState(3);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [backupFeedback, setBackupFeedback] = useState<string | null>(null);
  const [featureFilter, setFeatureFilter] = useState<string>('ทั้งหมด');

  const cfg = state.config;

  const handleConnectSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if ((!channelInput.trim() && !roomIdInput.trim()) || connectLoading) return;
    setConnectLoading(true);
    setConnectFeedback(null);
    setCheckResult(null);
    try {
      const res = await onConnectTikTok(channelInput.trim(), {
        roomId: roomIdInput.trim() || undefined,
        signApiKey: signApiKeyInput.trim() || undefined,
      });
      if (res.ok) {
        setConnectFeedback('เชื่อมต่อช่องไลฟ์สำเร็จ พร้อมรับคอมเมนต์และของขวัญสดแล้ว');
      } else if (res.error) {
        setConnectFeedback(res.error);
      }
    } finally {
      setConnectLoading(false);
    }
  };

  const handleCheckChannel = async () => {
    if ((!channelInput.trim() && !roomIdInput.trim()) || checkingLive) return;
    setCheckingLive(true);
    setCheckResult(null);
    setConnectFeedback(null);
    try {
      const res = await onCheckTikTok(channelInput.trim(), {
        roomId: roomIdInput.trim() || undefined,
        signApiKey: signApiKeyInput.trim() || undefined,
      });
      if (!res.ok) {
        setCheckResult({
          ok: false,
          text: res.error || 'ไม่สามารถตรวจสอบสถานะช่องได้',
        });
      } else if (res.isLive) {
        if (res.roomId && !roomIdInput) {
          setRoomIdInput(res.roomId);
        }
        setCheckResult({
          ok: true,
          text: `พบห้องไลฟ์สด @${res.handle} กำลังออนไลน์อยู่! (Room ID: ${res.roomId}${
            res.title ? ` · "${res.title}"` : ''
          }) กดปุ่ม "เชื่อมต่อไลฟ์สด" ได้เลย`,
        });
      } else {
        setCheckResult({
          ok: false,
          text: `พบช่อง @${res.handle} แล้ว แต่ตอนนี้ช่องยังไม่ได้เปิดไลฟ์สด (Room ล่าสุด: ${res.roomId || '-'})`,
        });
      }
    } finally {
      setCheckingLive(false);
    }
  };

  const toggleEnabledMode = async (modeId: GameModeId) => {
    const exists = cfg.enabledModes.includes(modeId);
    let nextModes: GameModeId[];
    if (exists) {
      if (cfg.enabledModes.length === 1) return;
      nextModes = cfg.enabledModes.filter((m) => m !== modeId);
    } else {
      nextModes = [...cfg.enabledModes, modeId];
    }
    await onUpdateConfig({ enabledModes: nextModes });
  };

  const handleFileUpload = (
    e: ChangeEvent<HTMLInputElement>,
    onLoad: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoad(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddSticker = async (e: FormEvent) => {
    e.preventDefault();
    if (!newStickerLabel.trim() || !newStickerUrl.trim()) return;
    const updated = [
      ...cfg.stickers,
      {
        id: `stk_${Date.now()}`,
        label: newStickerLabel.trim(),
        imageUrl: newStickerUrl.trim(),
      },
    ];
    await onUpdateConfig({ stickers: updated });
    setNewStickerLabel('');
    setNewStickerUrl('');
  };

  const handleRemoveSticker = async (id: string) => {
    await onUpdateConfig({
      stickers: cfg.stickers.filter((s) => s.id !== id),
    });
  };

  const handleTestVoice = async () => {
    setAiTesting(true);
    setAiTestFeedback(null);
    try {
      const res = await onTestAiVoice(aiTestText);
      if (res.ok) {
        setAiTestFeedback('ส่งคำสั่งเสียงอ่าน AI สำเร็จ');
      } else {
        setAiTestFeedback(res.error || 'ไม่สามารถสร้างเสียง AI ได้');
      }
    } finally {
      setAiTesting(false);
    }
  };

  const handleDownloadProjectZip = async () => {
    setDownloadingZip(true);
    setBackupFeedback(null);
    try {
      const res = await fetch('/api/project/download');
      if (!res.ok) throw new Error('ไม่สามารถดาวน์โหลดไฟล์โปรเจ็กต์ได้');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'livemath-tiktok-game-project.zip';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setBackupFeedback('ดาวน์โหลดไฟล์โปรเจ็กต์ (.zip) เรียบร้อยแล้ว');
    } catch (err: unknown) {
      setBackupFeedback(
        err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการดาวน์โหลด'
      );
    } finally {
      setDownloadingZip(false);
    }
  };

  const handleExportJsonBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      config: state.config,
      leaderboard: state.leaderboard,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `livemath-backup-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setBackupFeedback('ส่งออกไฟล์ตั้งค่าและคะแนน (.json) แล้ว');
  };

  const handleImportJsonBackup = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        await onImportBackup(parsed);
        setBackupFeedback('นำเข้าการตั้งค่าและตารางคะแนนสำเร็จ');
      } catch {
        setBackupFeedback('ไฟล์ JSON ไม่ถูกต้อง');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const featureToggles: {
    key: keyof GameConfig;
    category: string;
    title: string;
    desc: string;
  }[] = [
    // 1-10: Stage FX
    {
      key: 'confettiEnabled',
      category: 'เอฟเฟกต์',
      title: '1. พลุและกระดาษโปรย (Confetti FX)',
      desc: 'ยิงเอฟเฟกต์พลุสีสันสดใสเมื่อมีคนตอบถูกหรือส่งของขวัญ',
    },
    {
      key: 'floatingSymbolsEnabled',
      category: 'เอฟเฟกต์',
      title: '2. ไอคอนคณิตศาสตร์ลอยฉากหลัง',
      desc: 'แสดงสัญลักษณ์ + − × ÷ ลอยเคลื่อนไหวบนหน้าหลักและ OBS',
    },
    {
      key: 'sparkleParticlesEnabled',
      category: 'เอฟเฟกต์',
      title: '3. แสงสปาร์กเคิลเรืองแสงรอบฉาก',
      desc: 'เพิ่มวงแสงละมุนโทนสตูดิโอสร้างมิติบนฉากหลัง',
    },
    {
      key: 'animatedEqPulseEnabled',
      category: 'เอฟเฟกต์',
      title: '4. เอฟเฟกต์เด้งขึ้นโจทย์ข้อใหม่',
      desc: 'แสดงแอนิเมชันป๊อปนุ่มๆ ทุกครั้งที่เปลี่ยนสมการคณิตศาสตร์',
    },
    {
      key: 'neonAccentBorderEnabled',
      category: 'เอฟเฟกต์',
      title: '5. กรอบแสงนีออนล้อมการ์ดโจทย์',
      desc: 'เพิ่มเงาเรืองแสงสีฟ้าสดใสที่กรอบการ์ดคำถามหลัก',
    },
    {
      key: 'winnerFireworksEnabled',
      category: 'เอฟเฟกต์',
      title: '6. พลุฉลองพิเศษตอนมีผู้ตอบถูก',
      desc: 'จุดพลุทันทีเมื่อมีคอมเมนต์ตอบเลขถูกต้องเป็นคนแรก',
    },
    {
      key: 'feverGlowOverlayEnabled',
      category: 'เอฟเฟกต์',
      title: '7. แสงทองกระพริบรอบโบนัส Fever',
      desc: 'เปลี่ยนบรรยากาศทั้งฉากเป็นสีทองเรืองรองในรอบ ×2',
    },
    {
      key: 'stickerFloatEnabled',
      category: 'เอฟเฟกต์',
      title: '8. สติกเกอร์ & มาสคอตลอยขยับ',
      desc: 'ให้รูปมาสคอตและสติกเกอร์ลอยขึ้นลงมีชีวิตชีวา',
    },
    {
      key: 'countdownUrgentFlashEnabled',
      category: 'เอฟเฟกต์',
      title: '9. กะพริบเตือนเวลา 5 วินาทีสุดท้าย',
      desc: 'เร่งจังหวะตัวเลขสีแดงกะพริบเตือนช่วงนับถอยหลัง 5 วิสุดท้าย',
    },
    {
      key: 'smoothCardGlassEnabled',
      category: 'เอฟเฟกต์',
      title: '10. การ์ดกระจกใสโปร่งแสง (Glass UI)',
      desc: 'เบลอพื้นหลังด้านหลังการ์ดให้ดูหรูหราแบบสตูดิโอ',
    },

    // 11-18: Gameplay
    {
      key: 'feverModeEnabled',
      category: 'เกมเพลย์',
      title: '11. โหมดรอบโบนัส คะแนน ×2 (Fever)',
      desc: 'สุ่มหรือวนเข้าสู่รอบคูณสองอัตโนมัติทุกๆ N ข้อ',
    },
    {
      key: 'streakBonusEnabled',
      category: 'เกมเพลย์',
      title: '12. โบนัสชนะต่อเนื่อง (Combo Streak)',
      desc: 'ตอบถูกติดกันหลายข้อรับคะแนนสะสมเพิ่มพิเศษ',
    },
    {
      key: 'speedBonusEnabled',
      category: 'เกมเพลย์',
      title: '13. โบนัสตอบไวภายใน 5 วินาที',
      desc: 'ผู้เล่นที่ตอบถูกเร็วกว่า 5 วิ รับโบนัส +5 คะแนนทันที',
    },
    {
      key: 'autoHintEnabled',
      category: 'เกมเพลย์',
      title: '14. แสดงคำใบ้อัตโนมัติตอนเหลือ 10 วิ',
      desc: 'ช่วยให้ผู้ชมในไลฟ์ทายคำตอบได้สนุกขึ้นช่วงท้ายเวลา',
    },
    {
      key: 'autoRevealAnswer',
      category: 'เกมเพลย์',
      title: '15. เฉลยคำตอบเมื่อหมดเวลาอัตโนมัติ',
      desc: 'แสดงคำตอบที่ถูกต้องบนจอก่อนข้ามไปโจทย์ข้อถัดไป',
    },
    {
      key: 'showDifficultyBadge',
      category: 'เกมเพลย์',
      title: '16. ป้ายแสดงระดับความยากบนการ์ด',
      desc: 'โชว์ป้าย ง่าย / ปานกลาง / ท้าทาย ให้ผู้ชมเห็นชัดเจน',
    },
    {
      key: 'showMatchProgressBar',
      category: 'เกมเพลย์',
      title: '17. แถบความคืบหน้าข้อที่ X / Y',
      desc: 'โชว์หลอดความคืบหน้าว่าเหลืออีกกี่ข้อจะจบแมตช์ประกาศแชมป์',
    },
    {
      key: 'showQuestionPointsTag',
      category: 'เกมเพลย์',
      title: '18. ป้ายบอกแต้มรางวัลของข้อนี้',
      desc: 'แสดงป้าย +10 / +20 แต้มข้างชื่อโหมดเพื่อจูงใจผู้เล่น',
    },

    // 19-32: OBS Room Display
    {
      key: 'obsClockEnabled',
      category: 'ห้อง OBS',
      title: '19. นาฬิกาเวลาจริง & วันที่ (OBS)',
      desc: 'แสดงเวลาปัจจุบันและวันที่ในกรอบหน้าจอ OBS',
    },
    {
      key: 'obsUptimeEnabled',
      category: 'ห้อง OBS',
      title: '20. ตัวจับเวลาการเปิดไลฟ์สด (OBS)',
      desc: 'แสดงตัวนับเวลาเปิดห้องไลฟ์ต่อเนื่อง 00:00:00 บนหน้า OBS',
    },
    {
      key: 'obsRoomStatsEnabled',
      category: 'ห้อง OBS',
      title: '21. แถบสถิติห้องสดในหน้า OBS',
      desc: 'โชว์ยอดคนดู หัวใจ ข้อที่ตอบแล้ว และยอดเพชรรวมใน OBS',
    },
    {
      key: 'obsGameProgressEnabled',
      category: 'ห้อง OBS',
      title: '22. แถบสถานะ 5 เกมคณิตศาสตร์ใน OBS',
      desc: 'แสดงไอคอนเกม + − × ÷ = พร้อมตัวนับข้อในหน้า OBS',
    },
    {
      key: 'obsLiveChatEnabled',
      category: 'ห้อง OBS',
      title: '23. กล่องแชทผู้ชมขนาดกะทัดรัดใน OBS',
      desc: 'ให้ผู้ชมเห็นคอมเมนต์ตอบคำถามสดๆ ภายในกรอบหน้าจอ OBS',
    },
    {
      key: 'obsRecentGiftsEnabled',
      category: 'ห้อง OBS',
      title: '24. ชั้นโชว์ของขวัญล่าสุดพร้อมรูปใน OBS',
      desc: 'แสดงรูปของขวัญจริงและชื่อผู้ส่งล่าสุดในห้อง OBS',
    },
    {
      key: 'obsMascotBubbleEnabled',
      category: 'ห้อง OBS',
      title: '25. มาสคอตและกล่องคำพูด AI ใน OBS',
      desc: 'ให้มาสคอตพูดโต้ตอบคำใบ้และประกาศข้อความตื่นเต้นในหน้า OBS',
    },
    {
      key: 'obsStudioFrameEnabled',
      category: 'ห้อง OBS',
      title: '26. กรอบไฟสตูดิโอเรืองแสงตกแต่ง OBS',
      desc: 'เพิ่มเส้นกรอบมุมจอ OBS และแสงสตูดิโอให้ดูหรูหรามีมิติ',
    },
    {
      key: 'obsLeaderboardEnabled',
      category: 'ห้อง OBS',
      title: '27. ตารางคะแนนสดในกรอบหน้า OBS',
      desc: 'แสดงอันดับสูงสุดพร้อมรูปโปรไฟล์ผู้เล่นในหน้าจอจับภาพ OBS',
    },
    {
      key: 'obsMatchPodiumEnabled',
      category: 'ห้อง OBS',
      title: '28. แท่นแชมป์ Top 1-2-3 ตอนจบแมตช์ใน OBS',
      desc: 'ลอยแท่นผู้ชนะอันดับ 1-2-3 ขึ้นมาฉลองเต็มกรอบหน้า OBS',
    },
    {
      key: 'obsWinnerOverlayEnabled',
      category: 'ห้อง OBS',
      title: '29. การ์ดฉลองรูป+ชื่อคนตอบถูกใน OBS',
      desc: 'ขึ้นรูปปกและชื่อคนตอบถูกพร้อมข้อความ AI บนการ์ด OBS',
    },
    {
      key: 'obsSocialAlertEnabled',
      category: 'ห้อง OBS',
      title: '30. ป้ายคนเข้าชม/กดติดตาม/หัวใจใน OBS',
      desc: 'แสดงป้ายแจ้งเตือนกิจกรรมผู้ชมบนหน้าจอ OBS',
    },
    {
      key: 'obsGiftPopupEnabled',
      category: 'ห้อง OBS',
      title: '31. การ์ดเด้งโชว์ของขวัญใหญ่ใน OBS',
      desc: 'แสดงการ์ดรูปของขวัญจริงและจำนวนคอมโบ ×N ใน OBS',
    },
    {
      key: 'obsStickersEnabled',
      category: 'ห้อง OBS',
      title: '32. สติกเกอร์ตกแต่งประจำช่องใน OBS',
      desc: 'แสดงรูปสติกเกอร์ที่เพิ่มไว้บริเวณล่างการ์ดโจทย์ OBS',
    },

    // 33-39: Gifts & Social
    {
      key: 'giftBonusEnabled',
      category: 'ของขวัญ & โซเชียล',
      title: '33. ส่งของขวัญรับคะแนนพิเศษ',
      desc: 'แปลงเพชรของขวัญเป็นแต้มโบนัสขึ้นตารางคะแนน',
    },
    {
      key: 'giftAiThankYouEnabled',
      category: 'ของขวัญ & โซเชียล',
      title: '34. AI อ่านขอบคุณเมื่อมีคนส่งของขวัญ',
      desc: 'ให้ AI เรียกชื่อและขอบคุณผู้ส่งของขวัญแบบเรียลไทม์',
    },
    {
      key: 'giftConfettiBurstEnabled',
      category: 'ของขวัญ & โซเชียล',
      title: '35. ยิงพลุฉลองพิเศษเมื่อรับของขวัญ',
      desc: 'จุดพลุสีทอง/ชมพูทุกครั้งที่มีคนส่งของขวัญเข้าห้อง',
    },
    {
      key: 'giftTriggerFeverEnabled',
      category: 'ของขวัญ & โซเชียล',
      title: '36. ของขวัญใหญ่ (≥50 เพชร) เปิดรอบ ×2',
      desc: 'เปลี่ยนโจทย์ข้อปัจจุบันเป็นรอบโบนัส ×2 ทันทีเมื่อรับของขวัญใหญ่',
    },
    {
      key: 'welcomeJoinEnabled',
      category: 'ของขวัญ & โซเชียล',
      title: '37. แจ้งเตือนต้อนรับผู้ชมเข้าไลฟ์',
      desc: 'ขึ้นชื่อและรูปผู้ชมที่เพิ่งเข้ามาในห้องไลฟ์สด TikTok',
    },
    {
      key: 'followAlertEnabled',
      category: 'ของขวัญ & โซเชียล',
      title: '38. แจ้งเตือนเมื่อมีคนกดติดตาม',
      desc: 'แสดงการ์ดขอบคุณทันทีที่มีผู้ชมกด Follow ช่อง',
    },
    {
      key: 'likeAlertEnabled',
      category: 'ของขวัญ & โซเชียล',
      title: '39. แจ้งเตือนเมื่อมีคนกดหัวใจรัวๆ',
      desc: 'โชว์ชื่อผู้ชมที่กดหัวใจสนับสนุนช่องบนเวที',
    },

    // 40-45: Music & AI
    {
      key: 'bgmEnabled',
      category: 'เสียง & AI',
      title: '40. เพลงประกอบพื้นหลัง (BGM)',
      desc: 'เปิดเพลงประกอบต่อเนื่องเพิ่มบรรยากาศสนุกในไลฟ์',
    },
    {
      key: 'bgmAutoDuckEnabled',
      category: 'เสียง & AI',
      title: '41. ลดเสียงเพลงอัตโนมัติตอน AI พูด',
      desc: 'หรี่เพลงพื้นหลังลงชั่วคราวเพื่อให้เสียง AI ชัดเจนที่สุด',
    },
    {
      key: 'sfxEnabled',
      category: 'เสียง & AI',
      title: '42. เสียงเอฟเฟกต์ตอบถูก/ของขวัญ/ฉลอง',
      desc: 'เล่นเสียงกระดิ่งและแตรฉลองเมื่อมีผู้ชนะหรือส่งของขวัญ',
    },
    {
      key: 'countdownTickEnabled',
      category: 'เสียง & AI',
      title: '43. เสียงนาฬิกาติ๊กต๊อก 5 วิสุดท้าย',
      desc: 'เพิ่มความตื่นเต้นก่อนหมดเวลาตอบคำถาม',
    },
    {
      key: 'aiVoiceEnabled',
      category: 'เสียง & AI',
      title: '44. เสียง AI อ่านชื่อผู้ชนะและแชมป์',
      desc: 'เปิดใช้งานเสียงพูดภาษาไทยจากระบบเบราว์เซอร์ ไม่ใช้ API',
    },
    {
      key: 'aiReadQuestion',
      category: 'เสียง & AI',
      title: '45. ให้ AI อ่านโจทย์คณิตศาสตร์ข้อใหม่',
      desc: 'อ่านออกเสียงโจทย์ข้อใหม่ทุกครั้งที่ขึ้นรอบต่อไป',
    },

    // 46-50: Main Stage & Champion Board
    {
      key: 'showLiveChat',
      category: 'หน้าหลัก & แชมป์',
      title: '46. กล่องแชทตอบคำถามสด (หน้าหลัก)',
      desc: 'เปิด/ปิด คอลัมน์แชทผู้ชมด้านข้างบนหน้าเวทีหลัก',
    },
    {
      key: 'pinnedBannerEnabled',
      category: 'หน้าหลัก & แชมป์',
      title: '47. ป้ายประกาศปักหมุดด้านบนเวที',
      desc: 'แสดงแถบประกาศข้อความสำคัญด้านบนสุดของหน้าหลักและ OBS',
    },
    {
      key: 'tickerEnabled',
      category: 'หน้าหลัก & แชมป์',
      title: '48. แถบข้อความวิ่งด้านล่าง (Ticker)',
      desc: 'ข้อความวิ่งแสดงกติกาและชื่ออันดับ 1 ด้านล่างจอ',
    },
    {
      key: 'podiumFloatingEnabled',
      category: 'หน้าหลัก & แชมป์',
      title: '49. แท่นแชมป์ Top 1-2-3 ลอยขยับอัตโนมัติ',
      desc: 'ทำให้แท่นผู้ชนะอันดับ 1-2-3 ลอยขึ้นลงอย่างนุ่มนวลสวยงาม',
    },
    {
      key: 'leaderboardShowGiftsEnabled',
      category: 'หน้าหลัก & แชมป์',
      title: '50. โชว์รูปของขวัญล่าสุดในกระดานแชมป์',
      desc: 'แสดงไอคอนของขวัญจริงของผู้เล่นในตารางคะแนน',
    },
  ];

  const featureCategories = [
    'ทั้งหมด',
    'เอฟเฟกต์',
    'เกมเพลย์',
    'ห้อง OBS',
    'ของขวัญ & โซเชียล',
    'เสียง & AI',
    'หน้าหลัก & แชมป์',
  ];

  const visibleFeatures =
    featureFilter === 'ทั้งหมด'
      ? featureToggles
      : featureToggles.filter((f) => f.category === featureFilter);

  const enabledFeatureCount = featureToggles.filter((item) =>
    Boolean(cfg[item.key])
  ).length;

  const handleToggleAll50Features = async (enableAll: boolean) => {
    const patch: Partial<GameConfig> = {};
    for (const item of featureToggles) {
      (patch as Record<string, boolean>)[item.key] = enableAll;
    }
    await onUpdateConfig(patch);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-3">
            <Settings className="w-7 h-7 text-[#FF3B5C]" />
            <span>หลังบ้านควบคุมเกม เสียงเพลง ระบบเสริม และดาวน์โหลดโปรเจ็กต์</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            ตั้งค่าทุกอย่างแบบเรียลไทม์ การเปลี่ยนแปลงทั้งหมดจะซิงค์ไปยังหน้าหลักและหน้า OBS ทันที
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleDownloadProjectZip()}
            disabled={downloadingZip}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>{downloadingZip ? 'กำลังบีบอัดไฟล์...' : 'โหลดโปรเจ็กต์ (.zip)'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenObs}
            className="px-4 py-2 rounded-lg bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
          >
            <MonitorPlay className="w-4 h-4 text-rose-400" />
            <span>เปิดหน้า OBS</span>
          </button>
          <button
            type="button"
            onClick={() => void onControl('reset_scores')}
            className="px-4 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <RotateCcw className="w-4 h-4 text-amber-500" />
            <span>รีเซ็ตคะแนนทั้งหมด</span>
          </button>
          <button
            type="button"
            onClick={onBackToStage}
            className="px-4 py-2 rounded-lg bg-[#FF3B5C] text-xs font-semibold text-white hover:bg-[#e33250] cursor-pointer"
          >
            กลับไปหน้าหลักเกมไลฟ์
          </button>
        </div>
      </div>

      {/* Download Project & Backup Bar */}
      <section className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-sky-50 p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <FolderArchive className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              ดาวน์โหลดซอร์สโค้ดโปรเจ็กต์เต็มรูปแบบ และสำรองข้อมูลเกม
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              ดาวน์โหลดไฟล์ทั้งหมดเป็น .zip เพื่อนำไปรันบนเครื่องตัวเอง (`npm install` แล้ว `npm run dev`) หรือสำรอง/กู้คืนการตั้งค่าและตารางคะแนนเป็น .json
            </p>
            {backupFeedback && (
              <p className="text-xs font-semibold text-emerald-700 mt-1.5 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{backupFeedback}</span>
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => void handleDownloadProjectZip()}
            disabled={downloadingZip}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-bold text-white flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>{downloadingZip ? 'กำลังสร้างไฟล์ ZIP...' : 'ดาวน์โหลดโปรเจ็กต์ (.zip)'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportJsonBackup}
            className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 flex items-center gap-1.5 cursor-pointer"
          >
            <FileJson className="w-4 h-4 text-sky-600" />
            <span>ส่งออกคะแนน (.json)</span>
          </button>
          <label className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-4 h-4 text-amber-600" />
            <span>นำเข้า (.json)</span>
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImportJsonBackup}
            />
          </label>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. TikTok Live Connection Card */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2.5">
                <Radio
                  className={`w-5 h-5 ${
                    state.connectionStatus === 'connected'
                      ? 'text-emerald-500'
                      : 'text-[#FF3B5C]'
                  }`}
                />
                <span>1. เชื่อมต่อช่อง TikTok Live (@ชื่อช่อง)</span>
              </h2>

              <span className="text-xs font-medium text-slate-600 font-mono-tabular">
                {state.connectionStatus === 'connected'
                  ? `เชื่อมต่อแล้ว · ${state.viewerCount.toLocaleString()} คนดู`
                  : state.connectionStatus === 'connecting'
                    ? 'กำลังเชื่อมต่อ...'
                    : 'ยังไม่ได้เชื่อมต่อ'}
              </span>
            </div>

            <form onSubmit={handleConnectSubmit} className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Link2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={channelInput}
                    onChange={(e) => setChannelInput(e.target.value)}
                    placeholder="ใส่ @ชื่อช่องไลฟ์, ลิงก์ tiktok.com/@.../live, vt.tiktok.com หรือ Room ID"
                    aria-label="ชื่อช่อง TikTok Live"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#FF3B5C]"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => void handleCheckChannel()}
                  disabled={checkingLive || (!channelInput.trim() && !roomIdInput.trim())}
                  className="px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-xs sm:text-sm font-semibold text-slate-800 whitespace-nowrap cursor-pointer"
                >
                  {checkingLive ? 'กำลังเช็ก...' : 'เช็กสถานะไลฟ์'}
                </button>

                <button
                  type="submit"
                  disabled={connectLoading || (!channelInput.trim() && !roomIdInput.trim())}
                  className="px-5 py-2.5 rounded-lg bg-[#FF3B5C] hover:bg-[#e33250] disabled:opacity-50 text-sm font-semibold text-white whitespace-nowrap cursor-pointer"
                >
                  {connectLoading ? 'กำลังเชื่อมต่อ...' : 'เชื่อมต่อไลฟ์สด'}
                </button>

                {state.connectionStatus === 'connected' && (
                  <button
                    type="button"
                    onClick={() => void onDisconnectTikTok()}
                    className="px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Unplug className="w-4 h-4" />
                    <span>ตัดการเชื่อมต่อ</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                <span>
                  รองรับ @ชื่อช่อง, ลิงก์ไลฟ์เต็ม, ลิงก์แชร์สั้น (vt.tiktok.com) และเลข Room ID
                </span>
                <button
                  type="button"
                  onClick={() => setShowAdvancedConnect((v) => !v)}
                  className="text-sky-700 hover:underline font-semibold cursor-pointer"
                >
                  {showAdvancedConnect
                    ? 'ซ่อนตัวเลือกขั้นสูง'
                    : 'ตัวเลือกช่วยเชื่อมต่อ (Room ID / Sign API Key)'}
                </button>
              </div>

              {showAdvancedConnect && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Room ID (ไม่บังคับ — ใช้กรณีดึงจากชื่อช่องไม่ผ่าน)
                    </label>
                    <input
                      type="text"
                      value={roomIdInput}
                      onChange={(e) => setRoomIdInput(e.target.value)}
                      placeholder="เช่น 7440123456789012345"
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono-tabular text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      EulerStream Sign API Key (ไม่บังคับ — กรณีติด Rate Limit)
                    </label>
                    <input
                      type="password"
                      value={signApiKeyInput}
                      onChange={(e) => setSignApiKeyInput(e.target.value)}
                      placeholder="ใส่ Sign API Key (ถ้ามี)"
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900"
                    />
                  </div>
                </div>
              )}
            </form>

            {checkResult && (
              <div
                className={`text-xs p-3 rounded-lg border ${
                  checkResult.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-amber-50 border-amber-200 text-amber-800'
                }`}
              >
                {checkResult.text}
              </div>
            )}

            {(connectFeedback || state.connectionError) && (
              <div
                className={`text-xs p-3 rounded-lg border ${
                  state.connectionStatus === 'connected'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}
              >
                {state.connectionError || connectFeedback}
              </div>
            )}

            {state.roomTitle && (
              <p className="text-xs text-slate-500">
                หัวข้อไลฟ์ปัจจุบัน: <span className="text-slate-800 font-medium">{state.roomTitle}</span>
              </p>
            )}
          </section>

          {/* 2. Music & Sound FX Studio Mixer */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2.5">
                <Music className="w-5 h-5 text-sky-600" />
                <span>2. ตั้งค่าเสียงเพลงประกอบ และเสียงเอฟเฟกต์</span>
              </h2>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.bgmEnabled}
                  onChange={(e) =>
                    void onUpdateConfig({ bgmEnabled: e.target.checked })
                  }
                  className="accent-[#FF3B5C] w-4 h-4"
                />
                <span>เปิดเพลงประกอบพื้นหลัง</span>
              </label>
            </div>

            {/* Track Selection */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'arcade', title: 'เกมโชว์สนุกสนาน', sub: 'Arcade Pop' },
                  { id: 'lofi', title: 'ชิลๆ ฟังสบาย', sub: 'Lo-Fi Study' },
                  { id: 'tension', title: 'ลุ้นระทึกเร้าใจ', sub: 'Quiz Rush' },
                  { id: 'party', title: 'ปาร์ตี้คึกคัก', sub: 'Party Beat' },
                  { id: 'chill_piano', title: 'เปียโนละมุน', sub: 'Soft Piano' },
                  { id: 'custom', title: 'เพลงจากเครื่อง', sub: 'MP3 / WAV' },
                ] as { id: MusicTrackId; title: string; sub: string }[]
              ).map((t) => {
                const active = cfg.bgmTrack === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => void onUpdateConfig({ bgmTrack: t.id })}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-sky-50 border-sky-500 text-slate-900'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-bold truncate">{t.title}</div>
                    <div className="text-[11px] text-slate-500">{t.sub}</div>
                  </button>
                );
              })}
            </div>

            {cfg.bgmTrack === 'custom' && (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-600">
                  {cfg.customBgmUrl
                    ? 'อัปโหลดไฟล์เพลงของตัวเองเรียบร้อยแล้ว (เล่นวนอัตโนมัติ)'
                    : 'เลือกไฟล์เพลง .mp3 หรือ .wav จากเครื่องของคุณ'}
                </div>
                <label className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>อัปโหลดไฟล์เพลง</span>
                  <input
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={(e) =>
                      handleFileUpload(e, (url) => {
                        void onUpdateConfig({ customBgmUrl: url, bgmEnabled: true });
                      })
                    }
                  />
                </label>
              </div>
            )}

            {/* Volume Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
                  <span>ระดับเสียงเพลงประกอบ</span>
                  <span className="font-mono-tabular">{Math.round(cfg.bgmVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(cfg.bgmVolume * 100)}
                  onChange={(e) =>
                    void onUpdateConfig({ bgmVolume: Number(e.target.value) / 100 })
                  }
                  className="w-full accent-[#FF3B5C] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
                  <span>ระดับเสียงเอฟเฟกต์ (ตอบถูก/ของขวัญ)</span>
                  <span className="font-mono-tabular">{Math.round(cfg.sfxVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(cfg.sfxVolume * 100)}
                  onChange={(e) =>
                    void onUpdateConfig({ sfxVolume: Number(e.target.value) / 100 })
                  }
                  className="w-full accent-[#FF3B5C] cursor-pointer"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-5">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.sfxEnabled}
                  onChange={(e) =>
                    void onUpdateConfig({ sfxEnabled: e.target.checked })
                  }
                  className="accent-[#FF3B5C] w-4 h-4"
                />
                <span>เปิดเสียงเอฟเฟกต์ตอนตอบถูก / รับของขวัญ</span>
              </label>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.countdownTickEnabled}
                  onChange={(e) =>
                    void onUpdateConfig({ countdownTickEnabled: e.target.checked })
                  }
                  className="accent-[#FF3B5C] w-4 h-4"
                />
                <span>เสียงนาฬิกานับถอยหลัง 5 วินาทีสุดท้าย</span>
              </label>
            </div>
          </section>

          {/* 3. Feature Toggles Matrix (50 ฟังก์ชันเปิด/ปิดได้อิสระ) */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2.5">
                  <ToggleRight className="w-5 h-5 text-emerald-600" />
                  <span>3. ศูนย์เปิด/ปิดระบบทั้งหมด (50 ฟังก์ชัน)</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 font-mono-tabular">
                  เปิดใช้งานอยู่ {enabledFeatureCount} / 50 ฟังก์ชัน (ควบคุมทั้งหน้าหลัก, OBS, เอฟเฟกต์, ของขวัญ, เพลง และกระดานแชมป์)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleToggleAll50Features(true)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white cursor-pointer"
                >
                  เปิดครบ 50 ระบบ
                </button>
                <button
                  type="button"
                  onClick={() => void handleToggleAll50Features(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  ปิดทั้งหมด
                </button>
                <button
                  type="button"
                  onClick={() => void onControl('trigger_fever')}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>เรียกรอบ ×2 ทันที</span>
                </button>
              </div>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap gap-1.5 pb-1">
              {featureCategories.map((cat) => {
                const count =
                  cat === 'ทั้งหมด'
                    ? featureToggles.length
                    : featureToggles.filter((f) => f.category === cat).length;
                const active = featureFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFeatureFilter(cat)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[540px] overflow-y-auto pr-1">
              {visibleFeatures.map((item) => {
                const enabled = Boolean(cfg[item.key]);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() =>
                      void onUpdateConfig({ [item.key]: !enabled } as Partial<GameConfig>)
                    }
                    className={`p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-2.5 cursor-pointer ${
                      enabled
                        ? 'bg-emerald-50/60 border-emerald-200'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600 shrink-0">
                          {item.category}
                        </span>
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {item.title}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        {item.desc}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-bold shrink-0 ${
                        enabled
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {enabled ? 'เปิด' : 'ปิด'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Game opening schedule */}
            <div className="pt-3 border-t border-slate-100">
              <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-extrabold text-indigo-950 flex items-center gap-2"><Clock className="w-4 h-4" /> ตั้งเวลาแสดงประกาศบนกระดานเกม</div>
                    <p className="text-[11px] text-indigo-700 mt-1">กำหนดช่วงเวลาที่ให้ประกาศแสดงบนกระดาน โดยเกมและการส่งคำตอบยังทำงานตามปกติ</p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-indigo-900">
                    <input type="checkbox" checked={cfg.gameScheduleEnabled} onChange={(e) => void onUpdateConfig({ gameScheduleEnabled: e.target.checked })} className="w-4 h-4 accent-indigo-600" />
                    เปิดใช้ตารางเวลา
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="text-xs font-semibold text-slate-700 space-y-1">เวลาเริ่มแสดงประกาศ
                    <input type="datetime-local" step="1" value={cfg.gameOpenAt || ''} onChange={(e) => void onUpdateConfig({ gameOpenAt: e.target.value })} className="w-full rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs" />
                  </label>
                  <label className="text-xs font-semibold text-slate-700 space-y-1">เวลาสิ้นสุดประกาศ
                    <input type="datetime-local" step="1" value={cfg.gameCloseAt || ''} onChange={(e) => void onUpdateConfig({ gameCloseAt: e.target.value })} className="w-full rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs" />
                  </label>
                </div>
                <label className="block text-xs font-semibold text-slate-700 space-y-1">ข้อความประกาศบนกระดานเกม
                  <input type="text" value={cfg.gameClosedMessage || ''} onChange={(e) => void onUpdateConfig({ gameClosedMessage: e.target.value })} placeholder="เกมยังไม่เปิดให้เล่น โปรดกลับมาตามเวลา" className="w-full rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs" />
                </label>
                <div className="space-y-2">
                  <div className="text-xs font-extrabold text-indigo-950">เวลานับถอยหลังของประกาศ</div>
                  <div className="grid grid-cols-3 gap-2">
                    <label className="text-xs font-semibold text-slate-700 space-y-1">ชั่วโมง
                      <input type="number" min="0" max="999" value={cfg.gameClosedCountdownHours ?? 0} onChange={(e) => void onUpdateConfig({ gameClosedCountdownHours: Math.max(0, Math.min(999, Number(e.target.value) || 0)) })} className="w-full rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm" />
                    </label>
                    <label className="text-xs font-semibold text-slate-700 space-y-1">นาที
                      <input type="number" min="0" max="59" value={cfg.gameClosedCountdownMinutes ?? 5} onChange={(e) => void onUpdateConfig({ gameClosedCountdownMinutes: Math.max(0, Math.min(59, Number(e.target.value) || 0)) })} className="w-full rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm" />
                    </label>
                    <label className="text-xs font-semibold text-slate-700 space-y-1">วินาที
                      <input type="number" min="0" max="59" value={cfg.gameClosedCountdownSeconds ?? 0} onChange={(e) => void onUpdateConfig({ gameClosedCountdownSeconds: Math.max(0, Math.min(59, Number(e.target.value) || 0)) })} className="w-full rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm" />
                    </label>
                  </div>
                  <p className="text-[11px] text-indigo-700">ตัวนับถอยหลังจะแสดงคู่กับประกาศภายในกระดานเกม โดยผู้เล่นยังเข้าเกม ส่งคำตอบ และรับแจ้งเตือนได้ตามปกติ</p>
                </div>
                <div className="pt-3 border-t border-indigo-200 space-y-3">
                  <div className="text-xs font-extrabold text-indigo-950">ตั้งค่าประกาศที่แสดงภายในกระดานเกม</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="text-xs font-semibold text-slate-700 space-y-1">สถานะประกาศ
                      <select value={cfg.gameManualState || 'auto'} onChange={(e) => void onUpdateConfig({ gameManualState: e.target.value as 'auto' | 'closed' })} className="w-full rounded-lg border border-indigo-200 bg-white px-3 py-2">
                        <option value="auto">แสดงประกาศตามเวลาที่ตั้ง</option><option value="closed">แสดงประกาศตอนนี้</option>
                      </select>
                    </label>
                    <label className="text-xs font-semibold text-slate-700 space-y-1">ลูกเล่นการแสดงประกาศ
                      <select value={cfg.gameClosedEffect || 'warp'} onChange={(e) => void onUpdateConfig({ gameClosedEffect: e.target.value as 'warp' | 'cartoon' | 'fade' })} className="w-full rounded-lg border border-indigo-200 bg-white px-3 py-2">
                        <option value="warp">วาร์ป / ซูมเข้าหน้าเกม</option><option value="cartoon">การ์ตูนเด้งเข้าหน้า</option><option value="fade">เฟดนุ่มนวล</option>
                      </select>
                    </label>
                    <label className="text-xs font-semibold text-slate-700 space-y-1">รูปแบบข้อความ
                      <select value={cfg.gameClosedTextEffect || 'typewriter'} onChange={(e) => void onUpdateConfig({ gameClosedTextEffect: e.target.value as 'typewriter' | 'fade' | 'none' })} className="w-full rounded-lg border border-indigo-200 bg-white px-3 py-2">
                        <option value="typewriter">พิมพ์ดีดทีละตัว</option><option value="fade">ค่อย ๆ ปรากฏ</option><option value="none">ข้อความปกติ</option>
                      </select>
                    </label>
                    <label className="text-xs font-semibold text-slate-700 space-y-1">ความเร็วลูกเล่น
                      <input type="range" min="0.3" max="2.5" step="0.1" value={cfg.gameClosedAnimationSpeed || 1} onChange={(e) => void onUpdateConfig({ gameClosedAnimationSpeed: Number(e.target.value) })} className="w-full"/>
                    </label>
                    <label className="text-xs font-semibold text-slate-700 space-y-1">สีพื้นหลังประกาศ
                      <input type="color" value={cfg.gameClosedBackground || '#111827'} onChange={(e) => void onUpdateConfig({ gameClosedBackground: e.target.value })} className="w-full h-9 rounded-lg border border-indigo-200 bg-white"/>
                    </label>
                    <label className="text-xs font-semibold text-slate-700 space-y-1">สีข้อความ
                      <input type="color" value={cfg.gameClosedTextColor || '#ffffff'} onChange={(e) => void onUpdateConfig({ gameClosedTextColor: e.target.value })} className="w-full h-9 rounded-lg border border-indigo-200 bg-white"/>
                    </label>
                  </div>
                  <label className="block text-xs font-semibold text-slate-700 space-y-1">หัวข้อประกาศบนกระดานเกม
                    <input value={cfg.gameClosedTitle || ''} onChange={(e) => void onUpdateConfig({ gameClosedTitle: e.target.value })} className="w-full rounded-lg border border-indigo-200 bg-white px-3 py-2" placeholder="กำลังเตรียมสนามเกม"/>
                  </label>
                  <p className="text-[11px] text-indigo-700">ประกาศจะแสดงเป็นแถบภายในกระดานเกมเดิมและหน้า OBS โดยไม่บังเกม ไม่ปิดการรับคำตอบ และไม่เปลี่ยนหน้า</p>
                </div>
              </div>
            </div>

            {/* Pinned Banner & Scrolling Ticker Editors */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Megaphone className="w-3.5 h-3.5 text-[#FF3B5C]" />
                    <span>ป้ายประกาศปักหมุดด้านบนเวที</span>
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cfg.pinnedBannerEnabled}
                      onChange={(e) =>
                        void onUpdateConfig({ pinnedBannerEnabled: e.target.checked })
                      }
                      className="accent-[#FF3B5C] w-4 h-4"
                    />
                    <span>แสดงป้าย</span>
                  </label>
                </div>
                <input
                  type="text"
                  value={cfg.pinnedBannerText}
                  onChange={(e) =>
                    void onUpdateConfig({ pinnedBannerText: e.target.value })
                  }
                  placeholder="ข้อความปักหมุด เช่น กดติดตามเพื่อลุ้นรางวัล!"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-900"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    แถบข้อความวิ่งด้านล่าง (Live Ticker)
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cfg.tickerEnabled}
                      onChange={(e) =>
                        void onUpdateConfig({ tickerEnabled: e.target.checked })
                      }
                      className="accent-[#FF3B5C] w-4 h-4"
                    />
                    <span>แสดงแถบวิ่ง</span>
                  </label>
                </div>
                <input
                  type="text"
                  value={cfg.tickerText}
                  onChange={(e) =>
                    void onUpdateConfig({ tickerText: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-900"
                />
              </div>
            </div>
          </section>

          {/* 4. 5 Math Games + Per-Mode Settings + Match End Limit */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2.5">
                  <Shuffle className="w-5 h-5 text-amber-500" />
                  <span>4. ตั้งค่า 5 เกมคณิตศาสตร์ แยกแต่ละโหมด และกำหนดจบแมตช์</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  ตั้งจำนวนข้อ คะแนน และความยากแยกทีละโหมด (+ − × ÷ =) พร้อมกำหนดจำนวนข้อจบเกมเพื่อประกาศแชมป์ที่ 1–2–3
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    void onControl(state.playStatus === 'paused' ? 'resume' : 'pause')
                  }
                  className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer"
                >
                  {state.playStatus === 'paused' ? (
                    <>
                      <Play className="w-3.5 h-3.5 text-emerald-600" />
                      <span>เล่นต่อ</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3.5 h-3.5 text-amber-500" />
                      <span>พักเกม</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void onControl('next')}
                  className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5 text-sky-600" />
                  <span>ข้อถัดไป</span>
                </button>
              </div>
            </div>

            {/* Match Completion & AI Top 1-2-3 Announcement Box */}
            <div className="rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50/70 via-white to-rose-50/60 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-amber-500" />
                  <span>ตั้งค่าจำนวนข้อจบแมตช์ & ประกาศแท่นที่ 1–2–3</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void onControl('finish_match')}
                    className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    <span>จบแมตช์ & ลอยที่ 1–2–3 ทันที</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void onControl('new_match')}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white cursor-pointer"
                  >
                    เริ่มแมตช์ใหม่
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    จบเกมเมื่อครบ (ข้อ)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={
                        [0, 5, 10, 15, 20, 30, 50].includes(cfg.matchTotalQuestions)
                          ? cfg.matchTotalQuestions
                          : -1
                      }
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (val >= 0) {
                          void onUpdateConfig({ matchTotalQuestions: val });
                        }
                      }}
                      className="flex-1 px-2.5 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 font-mono-tabular"
                    >
                      <option value={5}>ครบ 5 ข้อจบ</option>
                      <option value={10}>ครบ 10 ข้อจบ</option>
                      <option value={15}>ครบ 15 ข้อจบ</option>
                      <option value={20}>ครบ 20 ข้อจบ</option>
                      <option value={30}>ครบ 30 ข้อจบ</option>
                      <option value={50}>ครบ 50 ข้อจบ</option>
                      <option value={0}>เล่นต่อเนื่องไม่จบ</option>
                      <option value={-1}>กำหนดเอง</option>
                    </select>
                    <input
                      type="number"
                      min={0}
                      max={999}
                      value={cfg.matchTotalQuestions}
                      onChange={(e) =>
                        void onUpdateConfig({
                          matchTotalQuestions: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      aria-label="จำนวนข้อจบแมตช์"
                      className="w-16 px-2 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 font-mono-tabular text-center"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    โชว์แท่นที่ 1–2–3 แล้วเริ่มใหม่
                  </label>
                  <select
                    value={cfg.matchAutoRestartSec}
                    onChange={(e) =>
                      void onUpdateConfig({ matchAutoRestartSec: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 font-mono-tabular"
                  >
                    <option value={10}>รอ 10 วิ เริ่มแมตช์ใหม่</option>
                    <option value={15}>รอ 15 วิ เริ่มแมตช์ใหม่</option>
                    <option value={25}>รอ 25 วิ เริ่มแมตช์ใหม่</option>
                    <option value={0}>ค้างหน้าจอรอกดเริ่มเอง</option>
                  </select>
                </div>

                <div className="flex items-end pb-1.5">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cfg.resetScoresOnNewMatch}
                      onChange={(e) =>
                        void onUpdateConfig({ resetScoresOnNewMatch: e.target.checked })
                      }
                      className="accent-[#FF3B5C] w-4 h-4"
                    />
                    <span>รีเซ็ตคะแนนทุกครั้งที่เริ่มแมตช์ใหม่</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(
                [
                  {
                    id: 'sequential',
                    title: 'เรียงตามลำดับ 1 → 5',
                    desc: 'เล่นทีละเกมจนครบแล้ววนต่อ',
                  },
                  {
                    id: 'random',
                    title: 'สุ่มโหมดอัตโนมัติ',
                    desc: 'สุ่มเกมบวก ลบ คูณ หาร ผสมทุกข้อ',
                  },
                  {
                    id: 'single',
                    title: 'ล็อกเล่นเกมเดียว',
                    desc: 'เลือกเฉพาะ 1 เกมที่ต้องการ',
                  },
                ] as { id: OrderMode; title: string; desc: string }[]
              ).map((opt) => {
                const active = cfg.orderMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => void onUpdateConfig({ orderMode: opt.id })}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-rose-50 border-[#FF3B5C] text-slate-900'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-bold">{opt.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{opt.desc}</div>
                  </button>
                );
              })}
            </div>

            {/* Individual Per-Mode Configuration Rows */}
            <div className="space-y-2.5">
              {GAME_MODES.map((mode) => {
                const enabled = cfg.enabledModes.includes(mode.id);
                const isSelectedSingle =
                  cfg.orderMode === 'single' && cfg.selectedMode === mode.id;
                const mSetting = cfg.modeSettings?.[mode.id] || {
                  questionsCount: cfg.roundsPerGame || 2,
                  points: cfg.pointsPerCorrect || 10,
                  difficulty: cfg.difficulty || 'medium',
                };

                const updateModeSetting = (partial: Partial<typeof mSetting>) => {
                  void onUpdateConfig({
                    modeSettings: {
                      ...cfg.modeSettings,
                      [mode.id]: {
                        ...mSetting,
                        ...partial,
                      },
                    },
                  });
                };

                return (
                  <div
                    key={mode.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0"
                          style={{
                            backgroundColor: `${mode.accentColor}1A`,
                            color: mode.accentColor,
                          }}
                        >
                          {mode.symbol}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900 truncate">
                            {mode.name}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {mode.description}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {cfg.orderMode === 'single' && (
                          <button
                            type="button"
                            onClick={() => {
                              void onUpdateConfig({ selectedMode: mode.id });
                              void onControl('switch_mode', mode.id);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                              isSelectedSingle
                                ? 'bg-[#FF3B5C] text-white'
                                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {isSelectedSingle ? 'กำลังล็อกเกมนี้' : 'เลือกเล่น'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void toggleEnabledMode(mode.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            enabled
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-white text-slate-400 border border-slate-200'
                          }`}
                        >
                          {enabled ? 'เปิดอยู่' : 'ปิดอยู่'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void onControl('switch_mode', mode.id)}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white cursor-pointer"
                        >
                          สลับทันที
                        </button>
                      </div>
                    </div>

                    {/* Per-Mode Controls: Question Count, Points, Difficulty */}
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/70">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                          จำนวนข้อในโหมดนี้
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={50}
                          value={mSetting.questionsCount}
                          onChange={(e) =>
                            updateModeSetting({
                              questionsCount: Math.max(1, Number(e.target.value) || 1),
                            })
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-mono-tabular text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                          คะแนนต่อข้อ
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={500}
                          value={mSetting.points}
                          onChange={(e) =>
                            updateModeSetting({
                              points: Math.max(1, Number(e.target.value) || 10),
                            })
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-mono-tabular text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                          ระดับความยาก
                        </label>
                        <select
                          value={mSetting.difficulty}
                          onChange={(e) =>
                            updateModeSetting({
                              difficulty: e.target.value as DifficultyLevel,
                            })
                          }
                          className="w-full px-2 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-900"
                        >
                          <option value="easy">ง่าย</option>
                          <option value="medium">ปานกลาง</option>
                          <option value="hard">ยาก</option>
                        </select>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs text-slate-600 mb-1.5">เวลาต่อข้อ</label>
                <select
                  value={cfg.roundDurationSec}
                  onChange={(e) =>
                    void onUpdateConfig({ roundDurationSec: Number(e.target.value) })
                  }
                  className="w-full px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono-tabular"
                >
                  <option value={15}>15 วินาที</option>
                  <option value={30}>30 วินาที</option>
                  <option value={60}>60 วินาที</option>
                  <option value={0}>ไม่จำกัด</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1.5">รอบ ×2 ทุกๆ</label>
                <select
                  value={cfg.feverIntervalRounds}
                  onChange={(e) =>
                    void onUpdateConfig({ feverIntervalRounds: Number(e.target.value) })
                  }
                  className="w-full px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono-tabular"
                >
                  <option value={3}>ทุก 3 ข้อ</option>
                  <option value={5}>ทุก 5 ข้อ</option>
                  <option value={10}>ทุก 10 ข้อ</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1.5">ค่าเริ่มต้นความยากรวม</label>
                <select
                  value={cfg.difficulty}
                  onChange={(e) =>
                    void onUpdateConfig({ difficulty: e.target.value as DifficultyLevel })
                  }
                  className="w-full px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900"
                >
                  <option value="easy">ง่าย</option>
                  <option value="medium">ปานกลาง</option>
                  <option value="hard">ยาก</option>
                </select>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* 5. AI Voice Configuration */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2.5">
              <Volume2 className="w-5 h-5 text-[#FF3B5C]" />
              <span>5. ตั้งค่าข้อความเอไออ่านออกเสียง</span>
            </h2>

            <div className="flex flex-wrap gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.aiVoiceEnabled}
                  onChange={(e) =>
                    void onUpdateConfig({ aiVoiceEnabled: e.target.checked })
                  }
                  className="accent-[#FF3B5C] w-4 h-4"
                />
                <span>เปิดใช้งานเสียง AI อ่านชื่อคนตอบถูกและของขวัญ</span>
              </label>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.aiReadQuestion}
                  onChange={(e) =>
                    void onUpdateConfig({ aiReadQuestion: e.target.checked })
                  }
                  className="accent-[#FF3B5C] w-4 h-4"
                />
                <span>ให้ AI อ่านโจทย์คณิตศาสตร์ข้อใหม่ด้วย</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-600 mb-1.5">เลือกโทนการพูด</label>
                <select
                  value={cfg.aiVoiceName}
                  onChange={(e) =>
                    void onUpdateConfig({ aiVoiceName: e.target.value as AiVoiceName })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-900"
                >
                  <option value="Kore">เสียงไทยของเครื่อง (แนะนำ)</option>
                  <option value="Puck">เสียงไทยโทนร่าเริง</option>
                  <option value="Zephyr">เสียงไทยโทนนุ่มนวล</option>
                  <option value="Fenrir">เสียงไทยโทนทุ้ม</option>
                  <option value="Charon">เสียงไทยโทนสุภาพ</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1.5">สไตล์การพูด</label>
                <select
                  value={cfg.aiStyle}
                  onChange={(e) =>
                    void onUpdateConfig({ aiStyle: e.target.value as AiStyle })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-900"
                >
                  <option value="energetic">สนุกสนาน ตื่นเต้น</option>
                  <option value="friendly">เป็นกันเอง น่ารัก</option>
                  <option value="formal">ผู้ประกาศข่าวทางการ</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-600 mb-1.5">
                คำนำหน้าเวลาประกาศชื่อผู้ชนะ
              </label>
              <input
                type="text"
                value={cfg.aiCustomPrefix}
                onChange={(e) => void onUpdateConfig({ aiCustomPrefix: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-900"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <label className="block text-xs font-semibold text-slate-700">
                ทดสอบให้ AI อ่านข้อความ
              </label>
              <textarea
                rows={2}
                value={aiTestText}
                onChange={(e) => setAiTestText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-900 resize-none"
              />
              <button
                type="button"
                onClick={() => void handleTestVoice()}
                disabled={aiTesting || !aiTestText.trim()}
                className="w-full py-2.5 px-4 rounded-lg bg-[#FF3B5C] hover:bg-[#e33250] disabled:opacity-50 text-xs font-bold text-white flex items-center justify-center gap-2 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>{aiTesting ? 'กำลังสร้างเสียง AI...' : 'ทดสอบเสียง AI อ่านเดี๋ยวนี้'}</span>
              </button>

              {aiTestFeedback && (
                <p className="text-xs text-slate-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{aiTestFeedback}</span>
                </p>
              )}
            </div>
          </section>

          {/* 6. 20 Background Themes & 10 Stage Customization Controls */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2.5">
              <Palette className="w-5 h-5 text-amber-500" />
              <span>6. พื้นหลังเวที (20 ธีม) & ตั้งค่าเวทีเอง (10 ระบบ)</span>
            </h2>

            {/* 20 Background Theme Presets */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800">
                  เลือกพื้นหลังสตูดิโอ (20 แบบ)
                </label>
                <label className="text-xs text-[#FF3B5C] hover:underline font-semibold flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>อัปโหลดรูปฉากหลังเอง</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleFileUpload(e, (url) => {
                        void onUpdateConfig({
                          backdropPresetId: 'custom_upload',
                          customBackdropUrl: url,
                        });
                      })
                    }
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-[260px] overflow-y-auto pr-1">
                {BACKGROUND_PRESETS.map((bg) => {
                  const active = cfg.backdropPresetId === bg.id;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() =>
                        void onUpdateConfig({
                          backdropPresetId: bg.id,
                          customBackdropUrl: bg.imageUrl || cfg.customBackdropUrl,
                        })
                      }
                      className={`p-1.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#FF3B5C] bg-rose-50 ring-1 ring-[#FF3B5C]/30'
                          : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                      }`}
                    >
                      <div
                        className="w-full h-9 rounded-lg border border-slate-200/70 mb-1"
                        style={{ background: bg.previewSwatch }}
                      />
                      <div className="text-[10px] font-bold text-slate-800 truncate">
                        {bg.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 10 Stage Customization Controls */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                <ImagePlus className="w-4 h-4 text-sky-600" />
                <span>ตั้งค่าเวทีเอง 10 รายการ (อัปเดตทั้งหน้าหลักและหน้า OBS)</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    1. ชื่อหัวข้อเวทีเกม
                  </label>
                  <input
                    type="text"
                    value={cfg.arenaTitle}
                    onChange={(e) => void onUpdateConfig({ arenaTitle: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    2. ข้อความคำโปรยใต้หัวข้อ
                  </label>
                  <input
                    type="text"
                    value={cfg.stageSubtitle}
                    onChange={(e) => void onUpdateConfig({ stageSubtitle: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    3. สไตล์การ์ดเวที
                  </label>
                  <select
                    value={cfg.stageCardStyle}
                    onChange={(e) =>
                      void onUpdateConfig({ stageCardStyle: e.target.value as StageCardStyle })
                    }
                    className="w-full px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900"
                  >
                    <option value="classic">ขาวคลีนคลาสสิก</option>
                    <option value="glass">กระจกใสเบลอ</option>
                    <option value="neon">กรอบนีออนสว่าง</option>
                    <option value="gold">ทองแชมป์หรู</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    4. ขนาดตัวเลขโจทย์
                  </label>
                  <select
                    value={cfg.equationFontSize}
                    onChange={(e) =>
                      void onUpdateConfig({
                        equationFontSize: e.target.value as EquationFontSize,
                      })
                    }
                    className="w-full px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900"
                  >
                    <option value="md">พอดี (Medium)</option>
                    <option value="lg">ใหญ่ชัดเจน (Large)</option>
                    <option value="xl">ใหญ่พิเศษ (XL)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    5. ความโค้งมุมเวที
                  </label>
                  <select
                    value={cfg.stageBorderRadius}
                    onChange={(e) =>
                      void onUpdateConfig({
                        stageBorderRadius: e.target.value as StageBorderRadius,
                      })
                    }
                    className="w-full px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900"
                  >
                    <option value="rounded-xl">โค้งเล็กน้อย</option>
                    <option value="rounded-2xl">โค้งสมดุล</option>
                    <option value="rounded-3xl">โค้งมนสตูดิโอ</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    6. สีไฮไลต์เวที
                  </label>
                  <div className="flex items-center gap-1.5 pt-1">
                    {['#FF3B5C', '#0284C7', '#10B981', '#F59E0B', '#8B5CF6'].map((col) => (
                      <button
                        key={col}
                        type="button"
                        onClick={() => void onUpdateConfig({ stageAccentColor: col })}
                        className={`w-6 h-6 rounded-md cursor-pointer border-2 ${
                          cfg.stageAccentColor === col
                            ? 'border-slate-900 scale-110'
                            : 'border-white'
                        }`}
                        style={{ backgroundColor: col }}
                        aria-label={`เลือกสี ${col}`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* 7. Mascot */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-semibold text-slate-700">
                    7. รูปมาสคอต / โลโก้ประจำช่อง
                  </label>
                  <label className="text-xs text-[#FF3B5C] hover:underline font-semibold flex items-center gap-1 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>อัปโหลดรูปเอง</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileUpload(e, (url) => {
                          void onUpdateConfig({ customMascotUrl: url });
                        })
                      }
                    />
                  </label>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {PRESET_MASCOTS.map((m) => (
                    <button
                      key={m.url}
                      type="button"
                      onClick={() => void onUpdateConfig({ customMascotUrl: m.url })}
                      className={`p-1.5 rounded-xl border transition-all cursor-pointer flex flex-col items-center gap-1 ${
                        cfg.customMascotUrl === m.url
                          ? 'border-[#FF3B5C] bg-rose-50'
                          : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                      }`}
                    >
                      <GiftImage src={m.url} alt={m.label} className="w-10 h-10" />
                      <span className="text-[10px] text-slate-700 truncate w-full text-center">
                        {m.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 8 & 9 quick refs note + 10 Stickers */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-semibold text-slate-700 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>8-10. ป้ายปักหมุด / ข้อความวิ่ง (ปรับในหมวด 3) & สติกเกอร์ตกแต่งเวที</span>
                  </label>
                  <label className="text-xs text-sky-600 hover:underline font-semibold flex items-center gap-1 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>เพิ่มรูปจากเครื่อง</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileUpload(e, (url) => {
                          void onUpdateConfig({
                            stickers: [
                              ...cfg.stickers,
                              {
                                id: `stk_${Date.now()}`,
                                label: 'สติกเกอร์ของฉัน',
                                imageUrl: url,
                              },
                            ],
                          });
                        })
                      }
                    />
                  </label>
                </div>

                <div className="flex flex-wrap gap-2">
                  {cfg.stickers.map((stk) => (
                    <div
                      key={stk.id}
                      className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
                    >
                      <GiftImage src={stk.imageUrl} alt={stk.label} className="w-6 h-6" />
                      <span className="text-xs text-slate-800 max-w-[100px] truncate">
                        {stk.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleRemoveSticker(stk.id)}
                        aria-label={`ลบ ${stk.label}`}
                        className="text-slate-400 hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddSticker} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={newStickerLabel}
                    onChange={(e) => setNewStickerLabel(e.target.value)}
                    placeholder="ชื่อสติกเกอร์"
                    className="sm:w-32 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900"
                  />
                  <input
                    type="url"
                    value={newStickerUrl}
                    onChange={(e) => setNewStickerUrl(e.target.value)}
                    placeholder="ลิงก์รูปภาพ (URL)"
                    className="flex-1 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
                  >
                    เพิ่มรูป
                  </button>
                </form>
              </div>
            </div>
          </section>

          {/* 7. Gift Reactions & Champion Leaderboard Settings */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2.5">
              <Gift className="w-5 h-5 text-amber-500" />
              <span>7. ตั้งค่าระบบของขวัญ & หน้ากระดานแชมป์</span>
            </h2>

            {/* Gift Rules */}
            <div className="space-y-3">
              <div className="text-xs font-extrabold text-slate-800">
                ตั้งค่าตอนมีคนส่งของขวัญเข้าไลฟ์
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    ตัวคูณแต้มต่อ 1 เพชร
                  </label>
                  <select
                    value={cfg.giftPointsMultiplier}
                    onChange={(e) =>
                      void onUpdateConfig({ giftPointsMultiplier: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono-tabular text-slate-900"
                  >
                    <option value={1}>×1 แต้ม / เพชร</option>
                    <option value={2}>×2 แต้ม / เพชร</option>
                    <option value={5}>×5 แต้ม / เพชร</option>
                    <option value={10}>×10 แต้ม / เพชร</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    เด้งการ์ดเมื่อถึง (เพชร)
                  </label>
                  <select
                    value={cfg.giftMinDiamondsAlert}
                    onChange={(e) =>
                      void onUpdateConfig({ giftMinDiamondsAlert: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono-tabular text-slate-900"
                  >
                    <option value={1}>ทุกชิ้น (≥1 เพชร)</option>
                    <option value={5}>≥5 เพชรขึ้นไป</option>
                    <option value={10}>≥10 เพชรขึ้นไป</option>
                    <option value={50}>ของขวัญใหญ่ ≥50 เพชร</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    แสดงการ์ดนาน (วินาที)
                  </label>
                  <select
                    value={cfg.giftDisplayDurationSec}
                    onChange={(e) =>
                      void onUpdateConfig({ giftDisplayDurationSec: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono-tabular text-slate-900"
                  >
                    <option value={3}>3 วินาที</option>
                    <option value={6}>6 วินาที</option>
                    <option value={10}>10 วินาที</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  คำขึ้นต้นเวลา AI ขอบคุณคนส่งของขวัญ
                </label>
                <input
                  type="text"
                  value={cfg.giftCustomThankPrefix}
                  onChange={(e) =>
                    void onUpdateConfig({ giftCustomThankPrefix: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900"
                />
              </div>
            </div>

            {/* Luxury Rank 1-2-3 Champion Podium Stage Settings */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Crown className="w-4 h-4 text-amber-500" />
                  <span>ตั้งค่ากระดานเวทีแชมป์ Top 1 · 2 · 3 (โหมดหรูหรา & ลูกเล่น)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void onControl('finish_match')}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[11px] font-bold text-white flex items-center gap-1 cursor-pointer shadow-sm"
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    <span>โชว์โพเดียม Top 1-2-3 ทันที</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void onControl('new_match')}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer"
                  >
                    เริ่มแมตช์ใหม่
                  </button>
                </div>
              </div>

              {/* 4 Luxury Theme Selector Cards */}
              <div>
                <div className="text-[11px] font-semibold text-slate-600 mb-2">
                  1. เลือกธีมเวทีแชมป์หรูหรา (4 สไตล์พรีเมียม)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {PODIUM_THEMES.map((t) => {
                    const selected = (cfg.podiumTheme || 'royal_gold') === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() =>
                          void onUpdateConfig({ podiumTheme: t.id as PodiumThemeId })
                        }
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                          selected
                            ? 'border-amber-500 bg-amber-50/70 ring-2 ring-amber-400/25'
                            : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
                        }`}
                      >
                        <div
                          className="w-9 h-9 rounded-lg border border-white/60 shadow-sm shrink-0"
                          style={{ background: t.swatchGradient }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-slate-900 truncate">
                            {t.name}
                          </div>
                          <div className="text-[10px] text-slate-500 truncate">
                            {t.subtitle}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Mini Podium Stage Preview */}
              {(() => {
                const activeTheme = getPodiumTheme(cfg.podiumTheme);
                return (
                  <div
                    className={`relative overflow-hidden rounded-2xl p-4 ${activeTheme.stageShellClass}`}
                  >
                    {cfg.podiumSpotlightEnabled && (
                      <div
                        className="animate-spotlight-breath pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 w-[55%] h-full"
                        style={{
                          background: `linear-gradient(180deg, ${activeTheme.spotlightPrimary} 0%, transparent 90%)`,
                          clipPath: 'polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)',
                        }}
                      />
                    )}
                    <div className="relative z-10 text-center mb-3">
                      <div className={`text-xs font-extrabold ${activeTheme.titleColorClass}`}>
                        {cfg.podiumTitleText || 'ทำเนียบแชมป์ Top 1 · 2 · 3'}
                      </div>
                      <div className={`text-[10px] ${activeTheme.subtitleColorClass}`}>
                        ตัวอย่างเวทีแชมป์สด ({activeTheme.name})
                      </div>
                    </div>
                    <div className="relative z-10 grid grid-cols-3 items-end gap-2 max-w-sm mx-auto">
                      {/* Mini #2 */}
                      <div className="flex flex-col items-center">
                        {cfg.podiumShowRankTitleEnabled && (
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded border mb-1 truncate max-w-full ${activeTheme.rankBadge2Class}`}
                          >
                            {cfg.podiumRank2BadgeText || 'รองแชมป์ยอดเยี่ยม'}
                          </span>
                        )}
                        <div
                          className={`relative overflow-hidden w-full rounded-t-xl flex items-center justify-center text-[10px] font-extrabold ${
                            activeTheme.pedestal2Class
                          } ${cfg.podium3dPedestalEnabled ? 'h-11' : 'h-7'}`}
                        >
                          {cfg.podiumSparkleBurstEnabled && (
                            <div className="animate-podium-shimmer absolute inset-y-0 w-8 bg-gradient-to-r from-transparent via-white/45 to-transparent" />
                          )}
                          <span className={activeTheme.pedestal2TextClass}>#2</span>
                        </div>
                      </div>
                      {/* Mini #1 */}
                      <div className="flex flex-col items-center">
                        <Crown className="w-4 h-4 text-amber-400 fill-amber-400 mb-0.5" />
                        {cfg.podiumShowRankTitleEnabled && (
                          <span
                            className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded border mb-1 truncate max-w-full ${activeTheme.rankBadge1Class}`}
                          >
                            {cfg.podiumRank1BadgeText || 'แชมป์ไร้พ่าย'}
                          </span>
                        )}
                        <div
                          className={`relative overflow-hidden w-full rounded-t-xl flex items-center justify-center text-xs font-extrabold ${
                            activeTheme.pedestal1Class
                          } ${cfg.podium3dPedestalEnabled ? 'h-16' : 'h-9'}`}
                        >
                          {cfg.podiumSparkleBurstEnabled && (
                            <div className="animate-podium-shimmer absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-white/55 to-transparent" />
                          )}
                          <span className={activeTheme.pedestal1TextClass}>#1</span>
                        </div>
                      </div>
                      {/* Mini #3 */}
                      <div className="flex flex-col items-center">
                        {cfg.podiumShowRankTitleEnabled && (
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded border mb-1 truncate max-w-full ${activeTheme.rankBadge3Class}`}
                          >
                            {cfg.podiumRank3BadgeText || 'ท็อป 3 สุดแกร่ง'}
                          </span>
                        )}
                        <div
                          className={`relative overflow-hidden w-full rounded-t-xl flex items-center justify-center text-[10px] font-extrabold ${
                            activeTheme.pedestal3Class
                          } ${cfg.podium3dPedestalEnabled ? 'h-9' : 'h-6'}`}
                        >
                          {cfg.podiumSparkleBurstEnabled && (
                            <div className="animate-podium-shimmer absolute inset-y-0 w-8 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
                          )}
                          <span className={activeTheme.pedestal3TextClass}>#3</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* 7 Luxury Effect Switches */}
              <div>
                <div className="text-[11px] font-semibold text-slate-600 mb-2">
                  2. เปิด-ปิด ลูกเล่นเวทีและเอฟเฟกต์แชมป์
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(
                    [
                      {
                        key: 'podiumSpotlightEnabled',
                        label: 'แสงสปอตไลต์ 3 ลำส่องลงเวที',
                      },
                      {
                        key: 'podiumCrownEffectEnabled',
                        label: 'วงแหวนมงกุฎหมุน + ช่อมะกอกรอบรูป',
                      },
                      {
                        key: 'podiumSparkleBurstEnabled',
                        label: 'แสงวิบวับ & แถบเงาโลหะวิ่งผ่านแท่น',
                      },
                      {
                        key: 'podium3dPedestalEnabled',
                        label: 'แท่นวางแชมป์ 3 มิติไล่ระดับความสูง',
                      },
                      {
                        key: 'podiumFloatingEnabled',
                        label: 'แท่นแชมป์ Top 1-2-3 ลอยขยับนุ่มนวล',
                      },
                      {
                        key: 'podiumShowRankTitleEnabled',
                        label: 'แสดงป้ายฉายาประจำอันดับ #1 #2 #3',
                      },
                      {
                        key: 'podiumShowRunnerUpsInOverlay',
                        label: 'โชว์อันดับ #4 และ #5 ท้ายโพเดียมจบแมตช์',
                      },
                      {
                        key: 'leaderboardShowStats',
                        label: 'โชว์สถิติตอบถูก สตรีค และยอดเพชร',
                      },
                    ] as const
                  ).map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer hover:border-slate-300"
                    >
                      <span className="truncate">{item.label}</span>
                      <input
                        type="checkbox"
                        checked={Boolean(cfg[item.key])}
                        onChange={(e) =>
                          void onUpdateConfig({ [item.key]: e.target.checked })
                        }
                        className="accent-amber-500 w-4 h-4 shrink-0"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Custom Podium Title & Rank Badges */}
              <div className="space-y-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    ชื่อหัวข้อทำเนียบแชมป์ Top 1–2–3
                  </label>
                  <input
                    type="text"
                    value={cfg.podiumTitleText}
                    onChange={(e) =>
                      void onUpdateConfig({ podiumTitleText: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-amber-700 mb-1">
                      ฉายาอันดับ #1
                    </label>
                    <input
                      type="text"
                      value={cfg.podiumRank1BadgeText}
                      onChange={(e) =>
                        void onUpdateConfig({ podiumRank1BadgeText: e.target.value })
                      }
                      className="w-full px-2.5 py-2 rounded-lg bg-amber-50/50 border border-amber-200 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      ฉายาอันดับ #2
                    </label>
                    <input
                      type="text"
                      value={cfg.podiumRank2BadgeText}
                      onChange={(e) =>
                        void onUpdateConfig({ podiumRank2BadgeText: e.target.value })
                      }
                      className="w-full px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-orange-700 mb-1">
                      ฉายาอันดับ #3
                    </label>
                    <input
                      type="text"
                      value={cfg.podiumRank3BadgeText}
                      onChange={(e) =>
                        void onUpdateConfig({ podiumRank3BadgeText: e.target.value })
                      }
                      className="w-full px-2.5 py-2 rounded-lg bg-orange-50/50 border border-orange-200 text-xs text-slate-900"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    จำนวนอันดับบนหน้าหลัก
                  </label>
                  <select
                    value={cfg.leaderboardLimit}
                    onChange={(e) =>
                      void onUpdateConfig({ leaderboardLimit: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono-tabular text-slate-900"
                  >
                    <option value={5}>Top 5 อันดับ</option>
                    <option value={10}>Top 10 อันดับ</option>
                    <option value={15}>Top 15 อันดับ</option>
                    <option value={30}>Top 30 อันดับ</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    จำนวนอันดับในหน้า OBS
                  </label>
                  <select
                    value={cfg.leaderboardObsLimit}
                    onChange={(e) =>
                      void onUpdateConfig({ leaderboardObsLimit: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono-tabular text-slate-900"
                  >
                    <option value={3}>Top 3 ใน OBS</option>
                    <option value={4}>Top 4 ใน OBS</option>
                    <option value={5}>Top 5 ใน OBS</option>
                    <option value={6}>Top 6 ใน OBS</option>
                  </select>
                </div>
              </div>
            </div>
          </section>

          {/* 8. Live Test Simulator Console */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2.5">
              <Sliders className="w-5 h-5 text-sky-600" />
              <span>8. คอนโซลทดสอบระบบ (ก่อนเริ่มไลฟ์จริง)</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={simName}
                onChange={(e) => setSimName(e.target.value)}
                placeholder="ชื่อผู้เล่นจำลอง"
                className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900"
              />
              <input
                type="text"
                value={simComment}
                onChange={(e) => setSimComment(e.target.value)}
                placeholder={`ตอบ (${state.currentQuestion?.answer ?? '?'})`}
                className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono-tabular"
              />
              <button
                type="button"
                onClick={() => {
                  const ans =
                    simComment.trim() || String(state.currentQuestion?.answer ?? '');
                  if (!ans) return;
                  void onSimulateChat({ nickname: simName || 'ผู้เล่นทดสอบ', comment: ans });
                  setSimComment('');
                }}
                className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                <span>จำลองตอบถูก</span>
              </button>
            </div>

            {/* Social event quick triggers */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  void onSimulateSocial({
                    eventType: 'join',
                    nickname: simName || 'ผู้ชมใหม่',
                  })
                }
                className="px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-xs font-semibold text-sky-700 hover:bg-sky-100 flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>ทดสอบคนเข้าห้อง</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  void onSimulateSocial({
                    eventType: 'follow',
                    nickname: simName || 'แฟนคลับใหม่',
                  })
                }
                className="px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-100 flex items-center gap-1.5 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>ทดสอบคนกดติดตาม</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  void onSimulateSocial({
                    eventType: 'like',
                    nickname: simName || 'สายเปย์หัวใจ',
                  })
                }
                className="px-3 py-1.5 rounded-lg bg-pink-50 border border-pink-200 text-xs font-semibold text-pink-700 hover:bg-pink-100 flex items-center gap-1.5 cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5" />
                <span>ทดสอบกดหัวใจ</span>
              </button>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
              <select
                value={simGiftIdx}
                onChange={(e) => setSimGiftIdx(Number(e.target.value))}
                className="flex-1 min-w-[160px] px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900"
              >
                {PRESET_GIFTS.map((g, i) => (
                  <option key={g.name} value={i}>
                    {g.name} ({g.diamonds} เพชร)
                  </option>
                ))}
              </select>

              <input
                type="number"
                min={1}
                max={99}
                value={simGiftRepeat}
                onChange={(e) => setSimGiftRepeat(Math.max(1, Number(e.target.value) || 1))}
                className="w-16 px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono-tabular"
              />

              <button
                type="button"
                onClick={() => {
                  const chosen = PRESET_GIFTS[simGiftIdx] || PRESET_GIFTS[0];
                  void onSimulateGift({
                    nickname: simName || 'ผู้สนับสนุนVIP',
                    giftName: chosen.name,
                    giftPictureUrl: chosen.url,
                    diamondCount: chosen.diamonds,
                    repeatCount: simGiftRepeat,
                  });
                }}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Gift className="w-4 h-4" />
                <span>ส่งของขวัญทดสอบ</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
