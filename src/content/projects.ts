export interface ProjectPreviewVideo {
  readonly mp4: string;
  readonly webm?: string;
}

export interface ProjectItem {
  readonly index: string;
  readonly title: string;
  readonly signature: string;
  readonly accentColor: string;
  readonly href: string;
  readonly stageImage: string;
  readonly previewPoster?: string;
  readonly previewVideo?: ProjectPreviewVideo;
}

export const WORK_SECTION = {
  heading: "الأعمال المختارة",
  range: "٠١ — ٠٤",
} as const;

export const WORK_UI = {
  chapterAriaLabel: "فصول الأعمال المختارة",
  jumpToProjectPrefix: "الانتقال إلى مشروع",
} as const;

export const PROJECTS: readonly ProjectItem[] = [
  {
    index: "٠١",
    title: "كيكسترز",
    signature: "Nexa Brg",
    accentColor: "#F43F75",
    href: "#work",
    stageImage: "/projects/project1.jpeg",
    previewVideo: {
      mp4: "/videos/hero-mobile.mp4",
      webm: "/videos/hero-mobile.webm",
    },
  },
  {
    index: "٠٢",
    title: "دروب مزاد",
    signature: "Live Bid",
    accentColor: "#FF5A36",
    href: "#work",
    stageImage: "/videos/hero-poster.webp",
    previewVideo: {
      mp4: "/videos/hero-mobile.mp4",
      webm: "/videos/hero-mobile.webm",
    },
  },
  {
    index: "٠٣",
    title: "نظام نقاط البيع",
    signature: "Retail OS",
    accentColor: "#2DD4BF",
    href: "#work",
    // TODO: Replace with custom stage image & UI clip
    stageImage: "/projects/project1.jpeg",
    previewVideo: {
      mp4: "/videos/hero-mobile.mp4",
      webm: "/videos/hero-mobile.webm",
    },
  },
  {
    index: "٠٤",
    title: "إدارة الأصول",
    signature: "Asset Flow",
    accentColor: "#A78BFA",
    href: "#work",
    // TODO: Replace with custom stage image & UI clip
    stageImage: "/videos/hero-poster.webp",
    previewVideo: {
      mp4: "/videos/hero-mobile.mp4",
      webm: "/videos/hero-mobile.webm",
    },
  },
];
