import type { Metadata } from "next";
import { IntroCurtain } from "@/src/components/layout/IntroCurtain";
import { IntroProvider } from "@/src/components/providers/IntroContext";
import { MotionProvider } from "@/src/components/providers/MotionProvider";
import { SmoothScrollProvider } from "@/src/components/providers/SmoothScrollProvider";
import { SITE_CONTENT } from "@/src/content/site";
import { readexPro } from "@/src/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: SITE_CONTENT.metadata.title,
  description: SITE_CONTENT.metadata.description,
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
      </body>
    </html>
  );
}
