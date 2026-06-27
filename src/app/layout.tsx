import type { Metadata } from "next";
import { Gowun_Dodum } from "next/font/google";
import "./globals.css";

const gowunDodum = Gowun_Dodum({
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI 공감 일기장",
  description: "선생님과 AI가 함께하는 따뜻한 일기장",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className={`${gowunDodum.className} antialiased bg-[#f0fdf4]`}>
        {children}
      </body>
    </html>
  );
}
