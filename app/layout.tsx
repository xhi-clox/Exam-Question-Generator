import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "katex/dist/katex.min.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Exam Paper Generator",
  description: "Create, edit, and export Bengali exam papers",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" suppressHydrationWarning> 
      <head> 
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;500;600;700&display=swap" rel="stylesheet" /> 
        <style dangerouslySetInnerHTML={{ __html: `
          @font-face {
            font-family: 'SutonnyMJ';
            src: url('https://cdn.jsdelivr.net/gh/Shujon/fonts/SutonnyMJ.ttf') format('truetype');
            font-display: swap;
          }
        ` }} />
      </head> 
      <body className={`${inter.className} bg-white text-black min-h-screen`}>{children}</body> 
    </html> 
  );
}