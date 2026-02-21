import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "wholeLoaf — Get the whole loaf",
  description:
    "wholeLoaf is a money management agent that researches crypto markets and helps automate your investing, 24/7. Connect Robinhood Crypto, set risk rules, and let the agent work within your limits.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
