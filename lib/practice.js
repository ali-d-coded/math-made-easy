import { fmtNum } from './engine.js';

export function randInt(min, max) {
  return Math.floor(min + Math.random() * (max - min + 1));
}

export function generatePracticeProblem(topicId) {
  if (topicId === 'multiplication') {
    const a = randInt(12, 98);
    const b = randInt(12, 98);
    const ans = String(a * b);
    const dA = String(a).split('').map(Number);
    const dB = String(b).split('').map(Number);
    return {
      topicId,
      question: `${a} × ${b} = ?`,
      answer: ans,
      animArgs: [String(a), String(b)],
      animSubMode: 'default',
      hints: [
        `1. Units: ${dA[1]} × ${dB[1]} = ${dA[1] * dB[1]}`,
        `2. Criss-Cross: (${dA[0]}×${dB[1]}) + (${dA[1]}×${dB[0]}) = ${dA[0] * dB[1] + dA[1] * dB[0]}`,
        `3. Tens: ${dA[0]} × ${dB[0]} = ${dA[0] * dB[0]} → ${ans}`
      ]
    };
  }
  if (topicId === 'addition') {
    const a = randInt(240, 890);
    const b = randInt(135, 685);
    const h = Math.floor(b / 100) * 100;
    const tens = Math.floor((b % 100) / 10) * 10;
    const u = b % 10;
    return {
      topicId,
      question: `${a} + ${b} = ?`,
      answer: String(a + b),
      animArgs: [String(a), String(b)],
      animSubMode: 'default',
      hints: [
        `1. +${h} → ${a + h}`,
        `2. +${tens} → ${a + h + tens}`,
        `3. +${u} → ${a + b}`
      ]
    };
  }
  if (topicId === 'subtraction') {
    const b = randInt(1234, 8765);
    const ans = 10000 - b;
    return {
      topicId,
      question: `10,000 − ${fmtNum(b)} = ?`,
      answer: String(ans),
      animArgs: ['10000', String(b)],
      animSubMode: 'vedic910',
      hints: [
        `Nikhilam: (9−${Math.floor(b / 1000)}) | (9−${Math.floor((b % 1000) / 100)}) | (9−${Math.floor((b % 100) / 10)}) | (10−${b % 10})`,
        `→ ${ans}`
      ]
    };
  }
  if (topicId === 'division') {
    const div = randInt(21, 43);
    const q = randInt(24, 68);
    const dividend = div * q;
    return {
      topicId,
      question: `${fmtNum(dividend)} ÷ ${div} = ?`,
      answer: String(q),
      animArgs: [String(dividend), String(div)],
      animSubMode: 'default',
      hints: [
        `Main Divisor = ${Math.floor(div / 10)}, Flag = ${div % 10}`,
        `Q = ${q}`
      ]
    };
  }
  if (topicId === 'squares') {
    const base = randInt(2, 9) * 10 + 5;
    const p = Math.floor(base / 10);
    return {
      topicId,
      question: `${base}² = ?`,
      answer: String(base * base),
      animArgs: [String(base)],
      animSubMode: 'default',
      hints: [
        `1. ${p} × ${p + 1} = ${p * (p + 1)}`,
        `2. Append 25 → ${base * base}`
      ]
    };
  }
  if (topicId === 'sqrt') {
    const root = randInt(22, 88);
    const sq = root * root;
    return {
      topicId,
      question: `√${fmtNum(sq)} = ?`,
      answer: String(root),
      animArgs: [String(sq)],
      animSubMode: 'mental3s',
      hints: [
        `Split ${Math.floor(sq / 100)} | ${String(sq % 100).padStart(2, '0')}`,
        `→ ${root}`
      ]
    };
  }
  if (topicId === 'cubes') {
    const root = randInt(22, 78);
    const cube = root ** 3;
    return {
      topicId,
      question: `∛${fmtNum(cube)} = ?`,
      answer: String(root),
      animArgs: [String(cube)],
      animSubMode: 'cuberoot',
      hints: [
        `Last 3 digits → Unit ${root % 10}; Left block → Tens ${Math.floor(root / 10)}`,
        `→ ${root}`
      ]
    };
  }
  const b = randInt(2, 5);
  const e = randInt(5, 9);
  return {
    topicId: 'powers',
    question: `${b}^${e} = ?`,
    answer: String(b ** e),
    animArgs: [String(b), String(e)],
    animSubMode: 'default',
    hints: [
      `Binary of ${e} = ${e.toString(2)}₂`,
      `→ ${b ** e}`
    ]
  };
}
