import { DifficultyLevel, GameModeId, GameModeMeta, MathQuestion } from '../types/game.ts';

export const GAME_MODES: GameModeMeta[] = [
  {
    id: 'addition',
    index: 1,
    name: 'เกม 1 · บวกเลขสายฟ้า',
    shortName: 'บวกเลข',
    symbol: '+',
    description: 'แข่งบวกเลขไว ตอบถูกคนแรกรับคะแนนทันที',
    accentColor: '#10B981',
  },
  {
    id: 'subtraction',
    index: 2,
    name: 'เกม 2 · ลบเลขท้าประลอง',
    shortName: 'ลบเลข',
    symbol: '−',
    description: 'คำนวณผลต่างอย่างแม่นยำ ห้ามพลาดแม้แต่หลักเดียว',
    accentColor: '#38BDF8',
  },
  {
    id: 'multiplication',
    index: 3,
    name: 'เกม 3 · คูณเลขปราบเซียน',
    shortName: 'คูณเลข',
    symbol: '×',
    description: 'ประลองสูตรคูณและความเร็วในการคิดเลขสองหลัก',
    accentColor: '#F59E0B',
  },
  {
    id: 'division',
    index: 4,
    name: 'เกม 4 · หารเลขแม่นยำ',
    shortName: 'หารเลข',
    symbol: '÷',
    description: 'หารลงตัวแบบเป๊ะๆ ใครคำนวณไวสุดคว้าคะแนนไปเลย',
    accentColor: '#A78BFA',
  },
  {
    id: 'mixed',
    index: 5,
    name: 'เกม 5 · สมการผสมมหาสนุก',
    shortName: 'ผสม 4 เครื่องหมาย',
    symbol: '±×÷',
    description: 'รวมบวกลบคูณหารในข้อเดียว ท้าทายแชมป์ประจำไลฟ์',
    accentColor: '#FF3B5C',
  },
];

export const GAME_MODE_MAP: Record<GameModeId, GameModeMeta> = GAME_MODES.reduce(
  (acc, mode) => {
    acc[mode.id] = mode;
    return acc;
  },
  {} as Record<GameModeId, GameModeMeta>
);

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildCoreQuestion(
  mode: GameModeId,
  difficulty: DifficultyLevel
): Omit<MathQuestion, 'isFeverRound'> {
  const id = `q_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const createdAt = Date.now();

  if (mode === 'addition') {
    if (difficulty === 'easy') {
      const a = randInt(5, 35);
      const b = randInt(4, 29);
      return {
        id,
        mode,
        expression: `${a} + ${b} = ?`,
        answer: a + b,
        hint: `หลักหน่วยรวมได้ ${(a % 10) + (b % 10)}`,
        difficulty,
        createdAt,
      };
    }
    if (difficulty === 'medium') {
      const a = randInt(24, 98);
      const b = randInt(15, 89);
      return {
        id,
        mode,
        expression: `${a} + ${b} = ?`,
        answer: a + b,
        hint: `ผลลัพธ์อยู่ระหว่าง ${Math.floor((a + b) / 10) * 10} ถึง ${Math.floor((a + b) / 10) * 10 + 10}`,
        difficulty,
        createdAt,
      };
    }
    const a = randInt(110, 480);
    const b = randInt(45, 290);
    const c = randInt(12, 65);
    return {
      id,
      mode,
      expression: `${a} + ${b} + ${c} = ?`,
      answer: a + b + c,
      hint: `ลองบวก ${a} + ${b} ก่อนแล้วค่อยเติม ${c}`,
      difficulty,
      createdAt,
    };
  }

  if (mode === 'subtraction') {
    if (difficulty === 'easy') {
      const b = randInt(5, 25);
      const answer = randInt(6, 35);
      const a = b + answer;
      return {
        id,
        mode,
        expression: `${a} − ${b} = ?`,
        answer,
        hint: `คำตอบน้อยกว่า ${a}`,
        difficulty,
        createdAt,
      };
    }
    if (difficulty === 'medium') {
      const b = randInt(18, 79);
      const answer = randInt(15, 95);
      const a = b + answer;
      return {
        id,
        mode,
        expression: `${a} − ${b} = ?`,
        answer,
        hint: `ลองบวกย้อนจาก ${b} ไปหา ${a}`,
        difficulty,
        createdAt,
      };
    }
    const b = randInt(120, 380);
    const answer = randInt(85, 420);
    const a = b + answer;
    return {
      id,
      mode,
      expression: `${a} − ${b} = ?`,
      answer,
      hint: `เลขหลักหน่วยของคำตอบคือ ${answer % 10}`,
      difficulty,
      createdAt,
    };
  }

  if (mode === 'multiplication') {
    if (difficulty === 'easy') {
      const a = randInt(2, 9);
      const b = randInt(2, 12);
      return {
        id,
        mode,
        expression: `${a} × ${b} = ?`,
        answer: a * b,
        hint: `แม่สูตรคูณแม่ ${a}`,
        difficulty,
        createdAt,
      };
    }
    if (difficulty === 'medium') {
      const a = randInt(6, 15);
      const b = randInt(6, 16);
      return {
        id,
        mode,
        expression: `${a} × ${b} = ?`,
        answer: a * b,
        hint: `แยก ${b} เป็น 10 + ${b - 10} แล้วคูณดูสิ`,
        difficulty,
        createdAt,
      };
    }
    const a = randInt(12, 29);
    const b = randInt(7, 19);
    return {
      id,
      mode,
      expression: `${a} × ${b} = ?`,
      answer: a * b,
      hint: `คำตอบลงท้ายด้วยเลข ${(a * b) % 10}`,
      difficulty,
      createdAt,
    };
  }

  if (mode === 'division') {
    if (difficulty === 'easy') {
      const b = randInt(2, 9);
      const answer = randInt(2, 12);
      const a = b * answer;
      return {
        id,
        mode,
        expression: `${a} ÷ ${b} = ?`,
        answer,
        hint: `${b} คูณอะไรได้ ${a}?`,
        difficulty,
        createdAt,
      };
    }
    if (difficulty === 'medium') {
      const b = randInt(4, 14);
      const answer = randInt(6, 20);
      const a = b * answer;
      return {
        id,
        mode,
        expression: `${a} ÷ ${b} = ?`,
        answer,
        hint: `อยู่ระหว่าง ${Math.max(1, answer - 4)} ถึง ${answer + 4}`,
        difficulty,
        createdAt,
      };
    }
    const b = randInt(7, 19);
    const answer = randInt(12, 34);
    const a = b * answer;
    return {
      id,
      mode,
      expression: `${a} ÷ ${b} = ?`,
      answer,
      hint: `หลักหน่วยของคำตอบคือ ${answer % 10}`,
      difficulty,
      createdAt,
    };
  }

  // 'mixed' - Game 5: Combo Operations
  const variant = randInt(1, 3);
  if (difficulty === 'easy') {
    if (variant === 1) {
      const a = randInt(2, 6);
      const b = randInt(2, 6);
      const c = randInt(3, 15);
      return {
        id,
        mode,
        expression: `(${a} × ${b}) + ${c} = ?`,
        answer: a * b + c,
        hint: `คูณในวงเล็บก่อน แล้วค่อยบวก ${c}`,
        difficulty,
        createdAt,
      };
    }
    const a = randInt(3, 9);
    const b = randInt(2, 7);
    const c = randInt(2, 8);
    return {
      id,
      mode,
      expression: `(${a} + ${b}) × ${c} = ?`,
      answer: (a + b) * c,
      hint: `บวกในวงเล็บก่อนได้ ${a + b}`,
      difficulty,
      createdAt,
    };
  }

  if (difficulty === 'medium') {
    if (variant === 1) {
      const a = randInt(4, 12);
      const b = randInt(3, 9);
      const c = randInt(5, 25);
      return {
        id,
        mode,
        expression: `(${a} × ${b}) − ${c} = ?`,
        answer: a * b - c,
        hint: `หาค่า ${a} × ${b} ก่อนแล้วค่อยลบ ${c}`,
        difficulty,
        createdAt,
      };
    }
    if (variant === 2) {
      const div = randInt(3, 8);
      const q = randInt(4, 12);
      const c = randInt(5, 24);
      const a = div * q;
      return {
        id,
        mode,
        expression: `(${a} ÷ ${div}) + ${c} = ?`,
        answer: q + c,
        hint: `หาร ${a} ด้วย ${div} ก่อน`,
        difficulty,
        createdAt,
      };
    }
    const a = randInt(5, 14);
    const b = randInt(3, 11);
    const c = randInt(2, 7);
    return {
      id,
      mode,
      expression: `(${a} + ${b}) × ${c} = ?`,
      answer: (a + b) * c,
      hint: `ในวงเล็บเท่ากับ ${a + b}`,
      difficulty,
      createdAt,
    };
  }

  // Hard mixed
  if (variant === 1) {
    const a = randInt(6, 15);
    const b = randInt(5, 12);
    const c = randInt(10, 35);
    const d = randInt(2, 5);
    return {
      id,
      mode,
      expression: `(${a} × ${b}) + (${c} × ${d}) = ?`,
      answer: a * b + c * d,
      hint: `คำนวณทีละวงเล็บแล้วนำมาบวกกัน`,
      difficulty,
      createdAt,
    };
  }
  const div = randInt(4, 12);
  const q = randInt(6, 18);
  const mult = randInt(3, 9);
  const offset = randInt(4, 25);
  return {
    id,
    mode,
    expression: `(${div * q} ÷ ${div}) × ${mult} − ${offset} = ?`,
    answer: q * mult - offset,
    hint: `เริ่มจากในวงเล็บ ${div * q} ÷ ${div}`,
    difficulty,
    createdAt,
  };
}

export function generateMathQuestion(
  mode: GameModeId,
  difficulty: DifficultyLevel,
  isFeverRound = false
): MathQuestion {
  return {
    ...buildCoreQuestion(mode, difficulty),
    isFeverRound,
  };
}
