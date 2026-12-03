export interface NavLink {
  readonly label: string;
  readonly href: string;
}

export interface SiteContent {
  readonly brand: string;
  readonly metadata: {
    readonly title: string;
    readonly description: string;
  };
  readonly navLinks: readonly NavLink[];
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
    { label: "الأعمال", href: "#work" },
    { label: "المنهجية", href: "#approach" },
    { label: "تواصل", href: "#contact" },
  ],
  hero: {
    eyebrow: "عمر بارجاء — تطوير الواجهات",
    headlineLines: ["واجهات رقمية", "بصياغة استثنائية"],
    ctaLabel: "استكشف الأعمال المختارة",
    ctaHref: "#work",
  },
  uiLabels: {
    openMenu: "فتح قائمة التنقل",
    closeMenu: "إغلاق قائمة التنقل",
    contactTrigger: "الانتقال إلى قسم التواصل",
  },
};
