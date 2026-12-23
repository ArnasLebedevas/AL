/** The five states of the scene in "How I work". The drawing in features/review/house follows the same order. */
export interface ReviewStep {
  id: string;
  title: string;
  note: string;
}

// TODO confirm: these notes describe how Arnas reviews code.
export const reviewSteps: ReviewStep[] = [
  {
    id: "draft",
    title: "The draft",
    note: "Quick, and it usually runs. It's also tangled, and nobody has asked what happens in a year.",
  },
  {
    id: "architecture",
    title: "Architecture",
    note: "First I sort out what belongs where. Each part gets one job, so a change in one place doesn't break another.",
  },
  {
    id: "security",
    title: "Security",
    note: "Then who can get in, and what they can see. Every way in gets a check, including the ones nobody thinks about.",
  },
  {
    id: "clean-code",
    title: "Clean code",
    note: "Clear names, fewer detours. The next person should understand it without calling me.",
  },
  {
    id: "reuse",
    title: "Reusability",
    note: "What's built twice becomes one piece. Fix it once and it's fixed everywhere.",
  },
];

/** What the drawing shows, for people who can't see it. */
export const reviewPicture =
  "A drawing of a house on a hillside. Four AI tools leave it leaning, tangled and open to anyone. Step by step the parts are set straight, every way in is closed, the leftovers go, and two towers become one.";
