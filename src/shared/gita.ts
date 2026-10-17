// Vedic Scriptures API numbering includes Arjuna's opening question in chapter 13.
export const gitaChapters = [
  [
    47,
    "Arjuna's sorrow",
    "The story begins with a conflict that cannot be solved by confidence alone. Notice who speaks and what they are afraid to lose.",
  ],
  [
    72,
    "The beginning of wisdom",
    "Krishna begins to distinguish the enduring self from changing experiences, and introduces steadiness in action.",
  ],
  [
    43,
    "The path of action",
    "The conversation asks how to act responsibly without making personal reward the centre of every action.",
  ],
  [
    42,
    "Wisdom in action",
    "Knowledge, disciplined action and the transmission of wisdom are brought together.",
  ],
  [
    29,
    "Action and renunciation",
    "Renunciation is explored alongside active participation in life, rather than simply withdrawal from work.",
  ],
  [
    47,
    "The practice of meditation",
    "The chapter explores training attention, moderation and returning patiently when the mind wanders.",
  ],
  [
    30,
    "Knowing the Divine",
    "Krishna speaks about divine nature, the world and the different ways people seek the Divine.",
  ],
  [
    28,
    "The imperishable",
    "The dialogue turns to remembrance, mortality and what gives direction to a lifetime of practice.",
  ],
  [
    34,
    "An intimate wisdom",
    "Devotion and the presence of the Divine in ordinary life come into focus.",
  ],
  [
    42,
    "Divine manifestations",
    "Krishna describes ways the splendour of the Divine can be contemplated through the world.",
  ],
  [
    55,
    "The universal form",
    "Arjuna encounters a vision that contains beauty, immensity and destruction. Awe does not remove his human vulnerability.",
  ],
  [
    20,
    "The path of devotion",
    "The chapter considers devotion and the qualities cultivated by a devoted person.",
  ],
  [
    35,
    "The field and its knower",
    "The body and experience are discussed as a field, alongside the question of the one who knows that field.",
  ],
  [
    27,
    "The three qualities",
    "Sattva, rajas and tamas describe patterns that shape experience and action; the dialogue also asks how to go beyond them.",
  ],
  [
    20,
    "The supreme Person",
    "Images of the world and its roots lead into a contemplation of the supreme Person.",
  ],
  [
    24,
    "Qualities that shape a life",
    "The chapter contrasts dispositions that support freedom with those that bind a person.",
  ],
  [
    28,
    "The forms of faith",
    "Faith, intention, discipline and giving are considered through the three qualities.",
  ],
  [
    78,
    "Freedom and surrender",
    "The dialogue gathers its teachings on duty, knowledge, devotion and surrender, and returns the choice of action to Arjuna.",
  ],
] as const;
export const gitaTotal = gitaChapters.reduce(
  (sum, chapter) => sum + chapter[0],
  0,
);
export function gitaReference(index: number) {
  if (!Number.isInteger(index) || index < 0 || index >= gitaTotal)
    throw new Error("Reading is outside this edition.");
  let remaining = index;
  for (let chapter = 0; chapter < gitaChapters.length; chapter++) {
    if (remaining < gitaChapters[chapter][0])
      return {
        chapter: chapter + 1,
        verse: remaining + 1,
        title: gitaChapters[chapter][1],
        context: gitaChapters[chapter][2],
      };
    remaining -= gitaChapters[chapter][0];
  }
  throw new Error("Reading not found.");
}
export type GitaExplanation = {
  meaning: string;
  practice: string;
  question: string;
};
export type GitaReading = {
  index: number;
  chapter: number;
  verse: number;
  title: string;
  context: string;
  sanskrit: string;
  transliteration: string;
  translation: string;
  sourceCommentary?: string;
  translator: string;
  sourceUrl: string;
  fetchedAt: string;
  checkedDate: string;
  explanation?: GitaExplanation;
  explanationKind?: "authored" | "local-ai";
  explanationAttemptDate?: string;
  explanationError?: string;
};
export type GitaJourney = {
  index: number;
  assignedDate: string;
  readOn: string | null;
  finished: boolean;
};
export type GitaState = {
  journey: GitaJourney;
  total: number;
  completed: number;
  reading: GitaReading | null;
  sourceStatus: string;
  error: string;
  explaining: boolean;
  note: string;
  history: { index: number; date: string; chapter: number; verse: number }[];
};
