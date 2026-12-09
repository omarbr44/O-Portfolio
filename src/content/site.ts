import { CONTACT_CONTENT } from "@/src/content/contact";

export type NavTarget = "top" | "#work" | "#contact";

export interface NavLink {
  readonly label: string;
  readonly target: NavTarget;
}

export type SocialId = "github" | "linkedin" | "whatsapp";

export interface SocialLink {
  readonly id: SocialId;
  readonly href: string;
  readonly ariaLabel: string;
}

export interface SiteContent {
  readonly brand: string;
  readonly metadata: {
    readonly title: string;
    readonly description: string;
  };
  readonly navLinks: readonly NavLink[];
  readonly socials: readonly SocialLink[];
  readonly hero: {
    readonly eyebrow: string;
    readonly headlineLines: readonly [string, string];
    readonly ctaLabel: string;
    readonly ctaHref: string;
  };
  readonly uiLabels: {
    readonly openMenu: string;
    readonly closeMenu: string;
    readonly contactTrigger: string;
    readonly backToTopLogo: string;
  };
}

export const SITE_CONTENT: SiteContent = {
  brand: "عمر بارجاء",
  metadata: {
    title: "عمر بارجاء — مطوّر واجهات أمامية",
    description:
      "معرض أعمال عمر بارجاء، مطوّر واجهات أمامية متخصص في بناء تجارب رقمية عالية الدقة والأداء.",
  },
  navLinks: [
    { label: "الرئيسية", target: "top" },
    { label: "الأعمال", target: "#work" },
    { label: "تواصل", target: "#contact" },
  ],
  socials: [
    {
      id: "github",
      href: "https://github.com/omarbr44",
      ariaLabel: "حساب عمر بارجاء على GitHub",
    },
    {
      id: "linkedin",
      href: "https://linkedin.com/in/omar-baraja-259359222",
      ariaLabel: "حساب عمر بارجاء على LinkedIn",
    },
    {
      id: "whatsapp",
      href: `https://wa.me/${CONTACT_CONTENT.whatsappNumber}?text=${encodeURIComponent(
        CONTACT_CONTENT.whatsappPrefill
      )}`,
      ariaLabel: "تواصل مع عمر بارجاء عبر واتساب",
    },
  ],
  hero: {
    eyebrow: "عمر بارجاء",
    headlineLines: ["مصمم ومطوّر", "واجهات وتطبيقات"],
    ctaLabel: "نماذج من أعمالي",
    ctaHref: "#work",
  },
  uiLabels: {
    openMenu: "فتح قائمة التنقل",
    closeMenu: "إغلاق قائمة التنقل",
    contactTrigger: "الانتقال إلى قسم التواصل",
    backToTopLogo: "عمر بارجاء — العودة للأعلى",
  },
};
