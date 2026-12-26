// Tailwind classes shared by the activity screens, so every activity looks the same.

const press = "transition motion-reduce:transition-none enabled:active:scale-95 disabled:opacity-50";

export const button = {
  // The big round button that moves the child on: start, play again.
  main: `grid size-13 place-items-center rounded-full bg-brand text-white shadow-[0_6px_16px_rgb(187_15_85/0.3)] md:size-16 enabled:hover:bg-brand-dark ${press}`,
  // A second choice next to a main button.
  soft: `grid size-13 place-items-center rounded-full border-3 border-line-strong bg-white text-brand-dark md:size-16 enabled:hover:border-brand ${press}`,
  // Small buttons above the card: home, sound effects.
  nav: `grid size-10 place-items-center rounded-full bg-blush text-brand-dark hover:bg-white md:size-11 ${press}`,
  // The listen button in the card's top right corner.
  corner: `absolute top-3 right-3 grid size-10 place-items-center rounded-full border-2 border-line bg-white text-brand-dark md:top-4 md:right-4 md:size-11 enabled:hover:border-line-strong aria-pressed:border-reading-edge aria-pressed:bg-reading ${press}`,
};

// A row of main and soft buttons.
export const buttonRow = "mt-6 flex justify-center gap-4 md:gap-5";

export const listBox =
  "mt-4 grid gap-2 text-left [&>li]:rounded-2xl [&>li]:border-2 [&>li]:border-line [&>li]:bg-white [&>li]:px-3.5 [&>li]:py-2.5";

export const heading = "text-3xl leading-tight font-extrabold text-brand";

export const scoreText = "mt-3 text-5xl font-extrabold text-brand";

// The line at the top of the card: "Question 2 of 10". Room is left for the listen button.
export const progressText = "min-h-10 px-12 text-sm leading-10 md:min-h-11 md:leading-11";

export const feedback = {
  ok: "mt-4 rounded-2xl bg-ok-soft p-3 text-ok md:p-3.5",
  no: "mt-4 rounded-2xl bg-no-soft p-3 text-no md:p-3.5",
};

// Colour and underline only, so words don't move while they are read.
export const readingWord = "rounded-md bg-reading underline underline-offset-6 shadow-[0_0_0_3px_var(--color-reading)]";
