/**
 * @module src/content/showreel
 * @purpose Defines strongly typed Arabic copy for the Showreel section between #work and #contact.
 * @deps none
 * @invariants Keep all Arabic UI copy isolated here; never hardcode copy in JSX.
 */
export interface ShowreelContent {
  readonly phrase: string;
}

export const SHOWREEL_CONTENT: ShowreelContent = {
  phrase: "التفاصيل تصنع الفرق.",
};
