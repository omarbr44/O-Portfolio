import type { Metadata, Viewport } from "next";
import { IntroCurtain } from "@/src/components/layout/IntroCurtain";
import { IntroProvider } from "@/src/components/providers/IntroContext";
import { MotionProvider } from "@/src/components/providers/MotionProvider";
import { SmoothScrollProvider } from "@/src/components/providers/SmoothScrollProvider";
import { SITE_CONTENT } from "@/src/content/site";
import { readexPro } from "@/src/lib/fonts";
import "./globals.css";
import { MicrosoftClarity } from "@/src/components/analysis/MicrosoftClarity";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://omar-baraja.vercel.app";

const seoTitle = "عمر بارجاء — مصمم ومطوّر واجهات وتطبيقات";
const seoDescription =
  "معرض أعمال عمر بارجاء، مطوّر واجهات وتطبيقات متخصص في بناء المواقع التفاعلية ولوحات التحكم بدقة عالية.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: seoTitle,
  description: seoDescription,
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "ar_SA",
    url: siteUrl,
    siteName: "عمر بارجاء",
    title: seoTitle,
    description: seoDescription,
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: seoTitle,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: seoTitle,
    description: seoDescription,
    images: ["/og-image.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#07080A",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      name: "عمر بارجاء",
      alternateName: "Omar Baraja",
      jobTitle: "Frontend Developer & UI Engineer",
      url: siteUrl,
      sameAs: [
        "https://github.com/omarbr44",
        // Add your LinkedIn URL here if you want Google to link it
      ],
    },
    {
      "@type": "WebSite",
      name: "عمر بارجاء",
      url: siteUrl,
      inLanguage: "ar",
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={readexPro.variable}>
      <body className="min-h-screen flex flex-col bg-[#07080A] text-[#F3F4F6] antialiased selection:bg-[#F59E0B]/30 selection:text-white">
        <IntroProvider>
          <IntroCurtain />
          <SmoothScrollProvider>
            <MotionProvider>{children}</MotionProvider>
          </SmoothScrollProvider>
        </IntroProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <MicrosoftClarity />
      </body>
    </html>
  );
}
