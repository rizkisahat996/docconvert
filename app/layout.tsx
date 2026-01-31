import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DocConvert - Document Conversion Made Simple",
  description: "Convert documents between PDF, DOCX, and TXT formats instantly. No signup required, files never stored.",
  keywords: ["document converter", "PDF to DOCX", "DOCX to PDF", "TXT to PDF", "file conversion"],
  authors: [{ name: "DocConvert" }],
  openGraph: {
    title: "DocConvert - Document Conversion Made Simple",
    description: "Convert documents between PDF, DOCX, and TXT formats instantly.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        {children}
      </body>
    </html>
  );
}
