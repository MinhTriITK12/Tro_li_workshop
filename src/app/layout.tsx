import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ITSC Hub — Trợ lý Workshop (Trước – Trong – Sau)",
  description:
    "Nền tảng trợ lý vận hành Workshop toàn diện của CLB ITSC: Kho tài liệu & AI RAG mini, HelpQueue thông minh, và Recap 1-Click cho Ban Truyền thông.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="font-sans antialiased selection:bg-[#0071E3]/15 selection:text-[#0071E3]">
        {children}
      </body>
    </html>
  );
}
