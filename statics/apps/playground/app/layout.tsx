import type { Metadata } from "next";
import { PageTransitionProvider } from "@/components/playground/PageTransitionProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "STATICS",
  description: "Animation & Motion Component Library",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#fbf9f5] text-[#141414] min-h-screen overflow-x-clip antialiased selection:bg-[#141414] selection:text-[#fbf9f5]">
        <PageTransitionProvider>
          <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 py-12 sm:py-20">
            {children}
          </div>
        </PageTransitionProvider>
      </body>
    </html>
  );
}
