/**
 * @module src/content/showreel
 * @purpose Defines strongly typed Arabic copy and configuration for the Showreel section between #work and #contact.
 * @deps none
 * @invariants Keep all Arabic UI copy isolated here; never hardcode copy in JSX.
 */
export interface ShowreelContent {
  readonly phrase: string;
  readonly eyebrow: string;
  readonly holdCue: string;
  readonly slowMoLabel: string;
  readonly bridgeCta: string;
  readonly sectionAriaLabel: string;
  readonly videoAriaLabel: string;
}

export const SHOWREEL_CONTENT: ShowreelContent = {
  phrase: "التفاصيل تصنع الفرق.",
  eyebrow: "لمحة سريعة — واجهات وتجارب متحركة",
  holdCue: "اضغط مطولاً للتبطيء",
  slowMoLabel: "0.25×",
  bridgeCta: "هل تريد مستوى مماثل؟",
  sectionAriaLabel: "عرض متحرك لتجارب الواجهات",
  videoAriaLabel: "فيديو استعراضي ثلاثي الأبعاد للواجهات والتطبيقات",
};
