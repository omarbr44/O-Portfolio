import type { Metadata } from "next";
import { SITE_CONTENT } from "@/src/content/site";
import { fontVariables } from "@/src/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: SITE_CONTENT.metadata.title,
  description: SITE_CONTENT.metadata.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${fontVariables} h-full`}>
      <body className="min-h-full flex flex-col bg-[#07080A] text-[#F3F4F6] antialiased selection:bg-[#F59E0B]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
