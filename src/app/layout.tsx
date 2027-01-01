import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://scorr.ai"),
  title: "Scorr — Know your AP Physics 1 score. Train 7 minutes a day.",
  description:
    "Scorr is AP Physics 1 score training: a personalized 7-minute daily mission, a predicted AP score estimate, a mastery map, and a mistake notebook that brings weak topics back until they stick.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
