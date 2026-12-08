export type NavTarget = "top" | "#work" | "#contact";

export interface NavLink {
  readonly label: string;
  readonly target: NavTarget;
}

export type SocialId = "github" | "linkedin" | "x";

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
      href: "https://github.com/omarbaraja",
      ariaLabel: "حساب عمر بارجاء على GitHub",
    },
    {
      id: "linkedin",
      href: "https://linkedin.com/in/omarbaraja",
      ariaLabel: "حساب عمر بارجاء على LinkedIn",
    },
    {
      id: "x",
      href: "https://x.com/omarbaraja",
      ariaLabel: "حساب عمر بارجاء على X",
    },
  ],
  hero: {
    eyebrow: "هندسة وتطوير الواجهات",
    headlineLines: ["واجهات رقمية", "بصياغة استثنائية"],
    ctaLabel: "استكشف الأعمال المختارة",
    ctaHref: "#work",
  },
  uiLabels: {
    openMenu: "فتح قائمة التنقل",
    closeMenu: "إغلاق قائمة التنقل",
    contactTrigger: "الانتقال إلى قسم التواصل",
    backToTopLogo: "عمر بارجاء — العودة للأعلى",
  },
};
