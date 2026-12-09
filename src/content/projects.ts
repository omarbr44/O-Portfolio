/**
 * @module src/content/projects
 * @purpose Defines strongly typed project metadata, localized UI labels, and showcase assets for #work.
 * @deps none
 * @invariants Keep all Arabic project copy and UI strings isolated here; never hardcode copy in JSX.
 */
export interface ProjectItem {
  readonly index: string;
  readonly number: string;
  readonly title: string;
  readonly signature: string;
  readonly category: string;
  readonly year: string;
  readonly role: string;
  readonly statement: string;
  readonly craftFocus: string;
  readonly stack: readonly string[];
  readonly accentColor: string;
  readonly hoverAccentColor: string;
  readonly href: string;
  readonly stageImage: string;
}

export const WORK_SECTION = {
  heading: "الأعمال المختارة",
  range: "٠١ — ٠٤",
} as const;

export const WORK_UI = {
  chapterAriaLabel: "فصول الأعمال المختارة",
  jumpToProjectPrefix: "الانتقال إلى مشروع",
  visitProjectLabel: "زيارة المشروع",
  previewActionLabel: "معاينة",
} as const;

export const PROJECTS: readonly ProjectItem[] = [
  {
    index: "٠١",
    number: "01",
    title: "كيكسترز",
    signature: "Nexa Brg",
    category: "متجر إلكتروني",
    year: "2025",
    role: "تطوير واجهات أمامية",
    statement: "تجربة تسوق سريعة بتفاصيل بصرية متقنة وتنقل سلس.",
    craftFocus: "تفاعل فوري للمنتجات وتجربة تصفح خفيفة",
    stack: ["Next.js", "TypeScript", "Tailwind"],
    accentColor: "#F43F75",
    hoverAccentColor: "#E5E7EB",
    href: "#work",
    stageImage: "/projects/project1.webp",
  },
  {
    index: "٠٢",
    number: "02",
    title: "دروب مزاد",
    signature: "Live Bid",
    category: "منصة مزادات",
    year: "2025",
    role: "تطوير واجهات أمامية",
    statement: "منصة مزادات لحظية بواجهة تفاعلية عالية الاستجابة.",
    craftFocus: "تحديث فوري للمزايدات وتجربة RTL متكاملة",
    stack: ["Next.js", "Tailwind", "GSAP"],
    accentColor: "#FF5A36",
    hoverAccentColor: "#D4AF37",
    href: "#work",
    stageImage: "/projects/project2.webp",
  },
  {
    index: "٠٣",
    number: "03",
    title: "نظام نقاط البيع",
    signature: "Retail OS",
    category: "موقع تعريفي",
    year: "2025",
    role: "تطوير واجهات أمامية",
    statement: "عرض رقمي حديث يوازن بين الحركة الدقيقة ووضوح المحتوى.",
    craftFocus: "حركات تمرير متزامنة وتوزيع شبكي متزن",
    stack: ["React", "TypeScript", "Tailwind"],
    accentColor: "#2DD4BF",
    hoverAccentColor: "#60A5FA",
    href: "#work",
    stageImage: "/projects/project3.webp",
  },
  {
    index: "٠٤",
    number: "04",
    title: "إدارة الأصول",
    signature: "Asset Flow",
    category: "استوديو إبداعي",
    year: "2025",
    role: "تطوير واجهات أمامية",
    statement: "واجهة تحريرية مصممة لإبراز الأعمال الإبداعية بهدوء ودقة.",
    craftFocus: "تباين بصري عالٍ وانتقالات دقيقة",
    stack: ["Next.js", "Tailwind", "GSAP"],
    accentColor: "#A78BFA",
    hoverAccentColor: "#C084FC",
    href: "#work",
    stageImage: "/projects/project4.webp",
  },
];
