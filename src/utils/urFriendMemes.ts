export const STUDENT_MEME_DROPS: readonly string[] = [
  'Attendance at 74.9%: doing NASA-level math just to figure out which lecture I can safely skip 💀',
  '"Kal se pakka padhai" — day 47 with zero tabs opened, staying delusional is my cardio 😭',
  '8 AM lecture + 2 hours of sleep = body in the classroom, soul still buffering.',
  'Group project math: 1 person carries the slides, 3 people say "bhai bas font bold kar de" fr 💀',
  'Hostel Wi-Fi runs 4K reels instantly, then collapses the second the assignment upload hits 99%.',
  'Opened the syllabus 6 hours before the exam and suddenly every page is giving final boss energy 😭',
  'Plot twist: the friend who says "bro I haven’t studied anything" is about to drop a 9.4 SGPA.',
  'Me checking my bank balance after one iced coffee and a canteen samosa: financial crisis arc unlocked 💸',
  'Backbench rule #1: if the professor makes eye contact, pretend you’re furiously writing life-changing notes.',
  'Midnight hostel Maggi hits harder than any 5-star restaurant, no debate allowed 🍜',
  'Assignments don’t start getting written until the deadline says "due in 2 hours 14 mins" — pure adrenaline.',
  'Lowkey proud of myself for showing up to college today even though my bed was begging me to stay.',
  'One cup of tapri chai solves 70% of my academic anxiety; the other 30% needs miracle marks ☕',
  'POV: you finally understand the topic… and then the exam asks a question from a footnote on page 83.',
  'Laundry pile looking like a modern art sculpture — maybe I should submit it for extra credit.',
  'Taking a "15-minute power nap" after lectures and waking up in a whole different timezone 😭',
  'My toxic trait is making a color-coded study timetable and immediately ignoring it by 10 AM.',
  'Campus Wi-Fi really treats submitting a Google Form like a side quest with no checkpoints.',
  'When the lab code works on the first try: instant suspicion, definitely forgot to save the file.',
  'Hydration check bestie — stop scrolling for 2 secs, drink water, and unclench your jaw 💧',
  'Weekend plan: fix my sleep schedule. Actual weekend: 3 AM deep dive into random YouTube essays.',
  'Sending "send notes pls" in the class group chat and getting hit with 47 blurry whiteboard photos.',
  'Me nodding seriously in a lecture when my brain is just playing a 10-hour lo-fi loop.',
  'Exam season really has me praying to calculators, lucky pens, and the person sitting diagonally ahead.',
  'No matter how messy this sem feels, one good playlist and one chill walk can reset the whole mood 🎧',
  'Remembering that one assignment from last Tuesday at 2:17 AM like a jump scare.',
  'Coffee says "let’s lock in", my blanket says "let’s negotiate" — blanket wins 8 out of 10 times.',
  'Just checking in: you’re doing way better than your inner overthinker gives you credit for ✨',
];

export interface MemePick {
  index: number;
  text: string;
}

export interface FreshLinePick extends MemePick {
  seenIndices: number[];
}

export function pickRandomStudentMeme(
  previousIndex: number | null,
  rng: () => number = Math.random
): MemePick {
  const total = STUDENT_MEME_DROPS.length;
  if (total <= 1) {
    return { index: 0, text: STUDENT_MEME_DROPS[0] || '' };
  }
  let idx = Math.floor(rng() * total);
  if (idx < 0 || idx >= total) idx = 0;
  if (previousIndex !== null && idx === previousIndex) {
    idx = (idx + 1 + Math.floor(rng() * (total - 1))) % total;
  }
  return {
    index: idx,
    text: STUDENT_MEME_DROPS[idx],
  };
}

export function pickFreshStudentLine(
  seenIndices: readonly number[],
  previousIndex: number | null = null,
  rng: () => number = Math.random
): FreshLinePick {
  const total = STUDENT_MEME_DROPS.length;
  if (total <= 1) {
    return { index: 0, text: STUDENT_MEME_DROPS[0] || '', seenIndices: [0] };
  }

  const validSeen = new Set(
    seenIndices.filter((i) => Number.isInteger(i) && i >= 0 && i < total)
  );
  let remaining: number[] = [];
  for (let i = 0; i < total; i += 1) {
    if (!validSeen.has(i)) remaining.push(i);
  }

  let resetDeck = false;
  if (remaining.length === 0) {
    resetDeck = true;
    remaining = Array.from({ length: total }, (_, i) => i).filter(
      (i) => i !== previousIndex
    );
  }

  let pickPos = Math.floor(rng() * remaining.length);
  if (pickPos < 0 || pickPos >= remaining.length) pickPos = 0;
  const chosenIndex = remaining[pickPos];

  return {
    index: chosenIndex,
    text: STUDENT_MEME_DROPS[chosenIndex],
    seenIndices: resetDeck ? [chosenIndex] : [...validSeen, chosenIndex],
  };
}
