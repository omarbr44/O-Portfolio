/**
 * @module src/content/contact
 * @purpose Defines strongly typed Arabic copy and action configuration for the closing #contact section.
 * @deps none
 * @invariants Keep all Arabic UI copy, contact handles, and colophon labels isolated here; never hardcode copy in JSX.
 */
export interface ContactContent {
  readonly sectionLabel: string;
  readonly headline: string;
  readonly whatsappLabel: string;
  readonly whatsappNumber: string;
  readonly whatsappPrefill: string;
  readonly emailLabel: string;
  readonly emailCopiedLabel: string;
  readonly emailAddress: string;
  readonly copyright: string;
  readonly backToTopLabel: string;
}

export const CONTACT_CONTENT: ContactContent = {
  sectionLabel: "تواصل",
  headline: "عندك مشروع؟",
  whatsappLabel: "تواصل عبر واتساب",
  // Replace with your real international WhatsApp number without '+' or spaces (e.g., "9677XXXXXXXX").
  whatsappNumber: "967772667264",
  whatsappPrefill: "مرحباً عمر، اطّلعت على معرض أعمالك وأود التحدث حول مشروع.",
  emailLabel: "انسخ البريد الإلكتروني",
  emailCopiedLabel: "تم نسخ البريد",
  // Replace with your real contact email address.
  emailAddress: "ibarbo4444@gmail.com",
  copyright: "عمر بارجاء © ٢٠٢٦",
  backToTopLabel: "للأعلى",
};
