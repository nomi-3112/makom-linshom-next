import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "מקום לנשום — עידן פלג",
  description: "מרחב לריפוי, התפתחות ושיבה הביתה דרך נשימה, גוף ותודעה.",
  openGraph: {
    title: "מקום לנשום — עידן פלג",
    description: "מרחב לריפוי, התפתחות ושיבה הביתה דרך נשימה, גוף ותודעה.",
    locale: "he_IL",
    type: "website",
  },
  // אימות הדומיין makom-linshom.com בעסק "Makom Linshom" במטא (11.12.2026)
  other: {
    "facebook-domain-verification": "zf59k2fkfmhz91li4kswnu9mga1zw8",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="he" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
