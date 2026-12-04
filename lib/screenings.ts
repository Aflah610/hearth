/**
 * Screening tools. Shared by the client (to run the test) and the server
 * (to re-score answers before saving, so a client cannot fake a score).
 *
 * These are SCREENING tools, not diagnoses. Wording follows the published
 * versions; check licensing notes in README before mainnet launch.
 */

export type ScreeningId =
  | "phq9"
  | "gad7"
  | "pss10"
  | "isi"
  | "who5"
  | "ucla3"
  | "asrs"
  | "pcptsd5"
  | "ocd-checkin"
  | "relationship-checkin";

export type Level = "minimal" | "mild" | "moderate" | "severe";

export interface Option {
  label: string;
  value: number;
}

export interface Question {
  id: string;
  text: string;
  /** Overrides the screening's default options. */
  options?: Option[];
  /** Reverse-scored item (PSS-10). */
  reverse?: boolean;
  /** Any answer above 0 means possible risk of self-harm. */
  crisis?: boolean;
  /** Not counted in the score (the safety question). */
  unscored?: boolean;
  /** If the answer is 0, the screening ends here (PC-PTSD-5 exposure item). */
  gate?: boolean;
}

export interface Interpretation {
  level: Level;
  label: string;
  summary: string;
}

export interface Screening {
  id: ScreeningId;
  name: string;
  /** e.g. "Over the last 2 weeks, how often have you been bothered by…" */
  intro: string;
  validated: boolean;
  source: string;
  options: Option[];
  questions: Question[];
  maxScore: number;
  /** Custom scoring (ASRS, PC-PTSD-5). Defaults to a sum of scored items. */
  score?: (answers: Record<string, number>) => number;
  /** Shown as a percentage (WHO-5). */
  scoreAsPercent?: boolean;
  interpret: (score: number) => Interpretation;
}

/* ---------- shared option scales ---------- */

const FREQ_2W: Option[] = [
  { label: "Not at all", value: 0 },
  { label: "Several days", value: 1 },
  { label: "More than half the days", value: 2 },
  { label: "Nearly every day", value: 3 },
];

const PSS_SCALE: Option[] = [
  { label: "Never", value: 0 },
  { label: "Almost never", value: 1 },
  { label: "Sometimes", value: 2 },
  { label: "Fairly often", value: 3 },
  { label: "Very often", value: 4 },
];

const YES_NO: Option[] = [
  { label: "No", value: 0 },
  { label: "Yes", value: 1 },
];

/** Added to every screening that has no built-in self-harm item. */
export const SAFETY_QUESTION: Question = {
  id: "safety",
  text: "In the past 2 weeks, have you had thoughts that you would be better off dead, or of hurting yourself in some way?",
  options: [
    { label: "No", value: 0 },
    { label: "Yes, sometimes", value: 1 },
    { label: "Yes, often", value: 2 },
  ],
  crisis: true,
  unscored: true,
};

function bands(
  score: number,
  table: [max: number, level: Level, label: string, summary: string][],
): Interpretation {
  for (const [max, level, label, summary] of table) {
    if (score <= max) return { level, label, summary };
  }
  const [, level, label, summary] = table[table.length - 1];
  return { level, label, summary };
}

/* ---------- the tools ---------- */

const phq9: Screening = {
  id: "phq9",
  name: "PHQ-9 (depression screening)",
  intro: "Over the last 2 weeks, how often have you been bothered by:",
  validated: true,
  source: "Kroenke, Spitzer & Williams, 2001. Free to use.",
  options: FREQ_2W,
  maxScore: 27,
  questions: [
    { id: "q1", text: "Little interest or pleasure in doing things" },
    { id: "q2", text: "Feeling down, depressed, or hopeless" },
    { id: "q3", text: "Trouble falling or staying asleep, or sleeping too much" },
    { id: "q4", text: "Feeling tired or having little energy" },
    { id: "q5", text: "Poor appetite or overeating" },
    {
      id: "q6",
      text: "Feeling bad about yourself, or that you are a failure or have let yourself or your family down",
    },
    {
      id: "q7",
      text: "Trouble concentrating on things, such as reading or watching television",
    },
    {
      id: "q8",
      text: "Moving or speaking so slowly that other people could have noticed, or the opposite: being so fidgety or restless that you have been moving around a lot more than usual",
    },
    {
      id: "q9",
      text: "Thoughts that you would be better off dead, or of hurting yourself in some way",
      crisis: true,
    },
  ],
  interpret: (s) =>
    bands(s, [
      [4, "minimal", "Minimal", "Your answers suggest few signs of depression right now."],
      [9, "mild", "Mild", "Your answers suggest some signs of low mood. Small daily steps can help."],
      [14, "moderate", "Moderate", "Your answers suggest a moderate level of low mood. Support can make a real difference."],
      [19, "severe", "Moderately severe", "Your answers suggest your mood is affecting you a lot. We recommend talking with a psychologist."],
      [27, "severe", "Severe", "Your answers suggest your mood is affecting you a lot. We strongly recommend talking with a psychologist."],
    ]),
};

const gad7: Screening = {
  id: "gad7",
  name: "GAD-7 (anxiety screening)",
  intro: "Over the last 2 weeks, how often have you been bothered by:",
  validated: true,
  source: "Spitzer, Kroenke, Williams & Löwe, 2006. Free to use.",
  options: FREQ_2W,
  maxScore: 21,
  questions: [
    { id: "q1", text: "Feeling nervous, anxious, or on edge" },
    { id: "q2", text: "Not being able to stop or control worrying" },
    { id: "q3", text: "Worrying too much about different things" },
    { id: "q4", text: "Trouble relaxing" },
    { id: "q5", text: "Being so restless that it is hard to sit still" },
    { id: "q6", text: "Becoming easily annoyed or irritable" },
    { id: "q7", text: "Feeling afraid, as if something awful might happen" },
  ],
  interpret: (s) =>
    bands(s, [
      [4, "minimal", "Minimal", "Your answers suggest few signs of anxiety right now."],
      [9, "mild", "Mild", "Your answers suggest some anxiety. Coping skills like slow breathing can help."],
      [14, "moderate", "Moderate", "Your answers suggest a moderate level of anxiety. Support can make a real difference."],
      [21, "severe", "Severe", "Your answers suggest anxiety is affecting you a lot. We recommend talking with a psychologist."],
    ]),
};

const pss10: Screening = {
  id: "pss10",
  name: "PSS-10 (perceived stress)",
  intro: "In the last month, how often have you…",
  validated: true,
  source: "Cohen, Kamarck & Mermelstein, 1983.",
  options: PSS_SCALE,
  maxScore: 40,
  questions: [
    { id: "q1", text: "…been upset because of something that happened unexpectedly?" },
    { id: "q2", text: "…felt that you were unable to control the important things in your life?" },
    { id: "q3", text: "…felt nervous and stressed?" },
    { id: "q4", text: "…felt confident about your ability to handle your personal problems?", reverse: true },
    { id: "q5", text: "…felt that things were going your way?", reverse: true },
    { id: "q6", text: "…found that you could not cope with all the things that you had to do?" },
    { id: "q7", text: "…been able to control irritations in your life?", reverse: true },
    { id: "q8", text: "…felt that you were on top of things?", reverse: true },
    { id: "q9", text: "…been angered because of things that happened that were outside of your control?" },
    { id: "q10", text: "…felt difficulties were piling up so high that you could not overcome them?" },
  ],
  interpret: (s) =>
    bands(s, [
      [13, "minimal", "Low stress", "Your answers suggest your stress level is low right now."],
      [26, "moderate", "Moderate stress", "Your answers suggest a moderate level of stress. Planning and recovery routines can help."],
      [40, "severe", "High stress", "Your answers suggest high stress. Talking it through with a psychologist can help you find a way forward."],
    ]),
};

const isi: Screening = {
  id: "isi",
  name: "ISI (sleep / insomnia)",
  intro: "Think about your sleep over the last 2 weeks.",
  validated: true,
  source: "Morin, 1993. Licence needed for commercial use (see README).",
  options: [
    { label: "None", value: 0 },
    { label: "Mild", value: 1 },
    { label: "Moderate", value: 2 },
    { label: "Severe", value: 3 },
    { label: "Very severe", value: 4 },
  ],
  maxScore: 28,
  questions: [
    { id: "q1", text: "How much difficulty do you have falling asleep?" },
    { id: "q2", text: "How much difficulty do you have staying asleep?" },
    { id: "q3", text: "How much of a problem is waking up too early?" },
    {
      id: "q4",
      text: "How satisfied or dissatisfied are you with your current sleep pattern?",
      options: [
        { label: "Very satisfied", value: 0 },
        { label: "Satisfied", value: 1 },
        { label: "Moderately satisfied", value: 2 },
        { label: "Dissatisfied", value: 3 },
        { label: "Very dissatisfied", value: 4 },
      ],
    },
    {
      id: "q5",
      text: "How noticeable to others do you think your sleep problem is, in terms of affecting your quality of life?",
      options: [
        { label: "Not at all", value: 0 },
        { label: "A little", value: 1 },
        { label: "Somewhat", value: 2 },
        { label: "Much", value: 3 },
        { label: "Very much", value: 4 },
      ],
    },
    {
      id: "q6",
      text: "How worried or distressed are you about your current sleep problem?",
      options: [
        { label: "Not at all", value: 0 },
        { label: "A little", value: 1 },
        { label: "Somewhat", value: 2 },
        { label: "Much", value: 3 },
        { label: "Very much", value: 4 },
      ],
    },
    {
      id: "q7",
      text: "How much does your sleep problem interfere with your daily functioning right now?",
      options: [
        { label: "Not at all", value: 0 },
        { label: "A little", value: 1 },
        { label: "Somewhat", value: 2 },
        { label: "Much", value: 3 },
        { label: "Very much", value: 4 },
      ],
    },
  ],
  interpret: (s) =>
    bands(s, [
      [7, "minimal", "No significant sleep problem", "Your answers suggest your sleep is mostly okay."],
      [14, "mild", "Mild sleep difficulty", "Your answers suggest some sleep difficulty. Simple sleep routines can help."],
      [21, "moderate", "Moderate insomnia", "Your answers suggest sleep is a real problem for you right now. Support can help."],
      [28, "severe", "Severe insomnia", "Your answers suggest sleep is affecting you a lot. We recommend talking with a psychologist."],
    ]),
};

const who5: Screening = {
  id: "who5",
  name: "WHO-5 (wellbeing)",
  intro: "Over the last 2 weeks…",
  validated: true,
  source: "WHO-5 Wellbeing Index, WHO Regional Office for Europe, 1998. Free to use.",
  options: [
    { label: "At no time", value: 0 },
    { label: "Some of the time", value: 1 },
    { label: "Less than half of the time", value: 2 },
    { label: "More than half of the time", value: 3 },
    { label: "Most of the time", value: 4 },
    { label: "All of the time", value: 5 },
  ],
  maxScore: 100,
  scoreAsPercent: true,
  // Raw 0–25 × 4 = 0–100. Higher is better.
  score: (a) => ["q1", "q2", "q3", "q4", "q5"].reduce((t, k) => t + (a[k] ?? 0), 0) * 4,
  questions: [
    { id: "q1", text: "I have felt cheerful and in good spirits" },
    { id: "q2", text: "I have felt calm and relaxed" },
    { id: "q3", text: "I have felt active and vigorous" },
    { id: "q4", text: "I woke up feeling fresh and rested" },
    { id: "q5", text: "My daily life has been filled with things that interest me" },
  ],
  interpret: (s) => {
    if (s <= 28)
      return { level: "severe", label: "Very low wellbeing", summary: "Your wellbeing score is very low. We recommend talking with a psychologist." };
    if (s <= 50)
      return { level: "moderate", label: "Low wellbeing", summary: "Your wellbeing score is lower than it should be. Support can help you feel more like yourself." };
    if (s <= 68)
      return { level: "mild", label: "Fair wellbeing", summary: "Your wellbeing is fair, with some room to feel better." };
    return { level: "minimal", label: "Good wellbeing", summary: "Your answers suggest good wellbeing right now." };
  },
};

const ucla3: Screening = {
  id: "ucla3",
  name: "UCLA 3-item Loneliness Scale",
  intro: "How often do you feel…",
  validated: true,
  source: "Hughes, Waite, Hawkley & Cacioppo, 2004.",
  options: [
    { label: "Hardly ever", value: 1 },
    { label: "Some of the time", value: 2 },
    { label: "Often", value: 3 },
  ],
  maxScore: 9,
  questions: [
    { id: "q1", text: "…that you lack companionship?" },
    { id: "q2", text: "…left out?" },
    { id: "q3", text: "…isolated from others?" },
  ],
  interpret: (s) =>
    bands(s, [
      [5, "minimal", "Not often lonely", "Your answers suggest you don't often feel lonely."],
      [7, "moderate", "Often lonely", "Your answers suggest you often feel lonely. You're not alone in this, and connection can be rebuilt."],
      [9, "severe", "Very lonely", "Your answers suggest loneliness is weighing on you a lot. Talking to someone can help."],
    ]),
};

const ASRS_FREQ: Option[] = [
  { label: "Never", value: 0 },
  { label: "Rarely", value: 1 },
  { label: "Sometimes", value: 2 },
  { label: "Often", value: 3 },
  { label: "Very often", value: 4 },
];

const asrs: Screening = {
  id: "asrs",
  name: "ASRS v1.1 Part A (adult ADHD screener)",
  intro: "Over the past 6 months…",
  validated: true,
  source: "WHO Adult ADHD Self-Report Scale, Kessler et al., 2005.",
  options: ASRS_FREQ,
  maxScore: 6,
  // An item is "positive" at Sometimes+ for items 1–3, Often+ for items 4–6.
  score: (a) =>
    (["q1", "q2", "q3"].filter((k) => (a[k] ?? 0) >= 2).length +
      ["q4", "q5", "q6"].filter((k) => (a[k] ?? 0) >= 3).length),
  questions: [
    { id: "q1", text: "How often do you have trouble wrapping up the final details of a project, once the challenging parts have been done?" },
    { id: "q2", text: "How often do you have difficulty getting things in order when you have to do a task that requires organisation?" },
    { id: "q3", text: "How often do you have problems remembering appointments or obligations?" },
    { id: "q4", text: "When you have a task that requires a lot of thought, how often do you avoid or delay getting started?" },
    { id: "q5", text: "How often do you fidget or squirm with your hands or feet when you have to sit down for a long time?" },
    { id: "q6", text: "How often do you feel overly active and compelled to do things, like you were driven by a motor?" },
  ],
  interpret: (s) =>
    bands(s, [
      [1, "minimal", "Few signs", "Your answers show few signs often linked with ADHD."],
      [3, "mild", "Some signs", "Your answers show some signs linked with attention and focus difficulties. Focus tools may help."],
      [6, "moderate", "Consistent with adult ADHD", "Your answers are consistent with adult ADHD. Only a professional can assess this properly; a psychologist can help."],
    ]),
};

const pcptsd5: Screening = {
  id: "pcptsd5",
  name: "PC-PTSD-5 (primary care PTSD screen)",
  intro: "Answer yes or no. You will not be asked to describe what happened.",
  validated: true,
  source: "Prins et al., 2016. U.S. VA National Center for PTSD; public domain.",
  options: YES_NO,
  maxScore: 5,
  questions: [
    {
      id: "exposure",
      text: "Have you ever experienced a very stressful or frightening event, such as a serious accident, violence, a disaster, or the sudden loss of someone close?",
      gate: true,
      unscored: true,
    },
    { id: "q1", text: "In the past month, have you had nightmares about the event(s), or thought about them when you did not want to?" },
    { id: "q2", text: "In the past month, have you tried hard not to think about the event(s), or gone out of your way to avoid situations that remind you of them?" },
    { id: "q3", text: "In the past month, have you been constantly on guard, watchful, or easily startled?" },
    { id: "q4", text: "In the past month, have you felt numb or detached from people, activities, or your surroundings?" },
    { id: "q5", text: "In the past month, have you felt guilty or unable to stop blaming yourself or others for the event(s) or problems they may have caused?" },
  ],
  interpret: (s) =>
    bands(s, [
      [0, "minimal", "No signs", "Your answers show no signs of trauma-related stress right now."],
      [2, "mild", "Some signs", "Your answers show some trauma-related stress. Grounding skills can help, and a psychologist can too."],
      [3, "moderate", "Probable trauma-related stress", "Your answers suggest trauma-related stress. We recommend talking with a psychologist."],
      [5, "severe", "Strong signs", "Your answers suggest strong trauma-related stress. We strongly recommend talking with a psychologist."],
    ]),
};

const CHECKIN_BANDS: [number, Level, string, string][] = [
  [4, "minimal", "Low", "Your answers suggest this isn't troubling you much right now."],
  [8, "mild", "Mild", "Your answers suggest this is affecting you a little. Some skills and support can help."],
  [11, "moderate", "Moderate", "Your answers suggest this is affecting you noticeably. Support can make a real difference."],
  [15, "severe", "High", "Your answers suggest this is affecting you a lot. We recommend talking with a psychologist."],
];

const ocdCheckin: Screening = {
  id: "ocd-checkin",
  name: "Hearth OCD check-in",
  intro: "Over the last 2 weeks, how often have you experienced:",
  validated: false,
  source: "Hearth check-in, pending review by our psychologists. Not a validated tool.",
  options: FREQ_2W,
  maxScore: 15,
  questions: [
    { id: "q1", text: "Unwanted thoughts, images or urges that keep coming back and feel distressing" },
    { id: "q2", text: "Feeling driven to repeat actions (like checking, washing, counting or arranging) until it feels \"right\"" },
    { id: "q3", text: "Spending more than an hour a day on these thoughts or actions" },
    { id: "q4", text: "Avoiding places, people or things because they set off these thoughts" },
    { id: "q5", text: "These thoughts or actions getting in the way of work, study or relationships" },
  ],
  interpret: (s) => bands(s, CHECKIN_BANDS),
};

const relationshipCheckin: Screening = {
  id: "relationship-checkin",
  name: "Hearth relationship check-in",
  intro: "Over the last 2 weeks, how often have you experienced:",
  validated: false,
  source: "Hearth check-in, pending review by our psychologists. Not a validated tool.",
  options: FREQ_2W,
  maxScore: 15,
  questions: [
    { id: "q1", text: "Feeling unheard or misunderstood by someone close to you" },
    { id: "q2", text: "Arguments or conflicts that don't get resolved" },
    { id: "q3", text: "Finding it hard to trust someone close to you" },
    { id: "q4", text: "Feeling distant or disconnected from a partner, family member or friend" },
    { id: "q5", text: "Relationship worries affecting your sleep, work or mood" },
  ],
  interpret: (s) => bands(s, CHECKIN_BANDS),
};

export const SCREENINGS: Record<ScreeningId, Screening> = {
  phq9,
  gad7,
  pss10,
  isi,
  who5,
  ucla3,
  asrs,
  pcptsd5,
  "ocd-checkin": ocdCheckin,
  "relationship-checkin": relationshipCheckin,
};

/** Short names for the chooser when a problem offers more than one tool. */
export const SCREENING_CHOICE_LABEL: Partial<Record<ScreeningId, { title: string; text: string }>> = {
  who5: { title: "Wellbeing", text: "Confidence, anger, burnout or just not feeling like yourself" },
  isi: { title: "Sleep", text: "Trouble falling asleep, staying asleep or waking too early" },
};

/** All questions the user will see, including the safety question when needed. */
export function questionsFor(s: Screening): Question[] {
  const hasCrisisItem = s.questions.some((q) => q.crisis);
  return hasCrisisItem ? s.questions : [...s.questions, SAFETY_QUESTION];
}

export interface ScoredResult {
  screeningId: ScreeningId;
  score: number;
  maxScore: number;
  scoreAsPercent: boolean;
  level: Level;
  label: string;
  summary: string;
  crisis: boolean;
  validated: boolean;
}

/**
 * Scores a completed screening. Throws if answers are missing or invalid,
 * so the server can reject tampered input.
 */
export function scoreScreening(id: ScreeningId, answers: Record<string, number>): ScoredResult {
  const s = SCREENINGS[id];
  if (!s) throw new Error("Unknown screening");

  const qs = questionsFor(s);
  const gateClosed = qs.some((q) => q.gate && answers[q.id] === 0);

  for (const q of qs) {
    const skipped = gateClosed && !q.gate && !q.crisis;
    if (skipped) continue;
    const v = answers[q.id];
    const allowed = (q.options ?? s.options).map((o) => o.value);
    if (typeof v !== "number" || !allowed.includes(v)) {
      throw new Error(`Missing or invalid answer for ${q.id}`);
    }
  }

  let score: number;
  if (gateClosed) {
    score = 0;
  } else if (s.score) {
    score = s.score(answers);
  } else {
    const maxOpt = Math.max(...s.options.map((o) => o.value));
    score = s.questions
      .filter((q) => !q.unscored)
      .reduce((t, q) => t + (q.reverse ? maxOpt - answers[q.id] : answers[q.id]), 0);
  }

  const crisis = qs.some((q) => q.crisis && (answers[q.id] ?? 0) > 0);
  const { level, label, summary } = s.interpret(score);

  return {
    screeningId: id,
    score,
    maxScore: s.maxScore,
    scoreAsPercent: !!s.scoreAsPercent,
    level,
    label,
    summary,
    crisis,
    validated: s.validated,
  };
}
