import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://scorr.ai"),
  title: "Scorr — Know your AP Physics 1 score. Train 7 minutes a day.",
  description:
    "Scorr is AP Physics 1 score training: a personalized 7-minute daily mission, a predicted AP score estimate, a mastery map, and a mistake notebook that brings weak topics back until they stick.",
  icons: {
    icon: [{ url: "/scorr-icon.svg", type: "image/svg+xml" }],
    shortcut: "/scorr-icon.svg",
    apple: "/scorr-icon.svg",
  },
  openGraph: {
    title: "Scorr — Know your score. Train 7 minutes a day. Watch it move.",
    description:
      "AP Physics 1 score training: predicted score estimate, 7-minute daily mission, mastery map, mistake notebook.",
    url: "/",
    siteName: "Scorr",
    type: "website",
    images: [{ url: "/scorr-icon.svg", width: 512, height: 512, alt: "Scorr Orbit S logo" }],
  },
  twitter: {
    card: "summary",
    title: "Scorr — AP Physics 1 score training",
    description:
      "Know your score. Train 7 minutes a day. Watch it move.",
    images: ["/scorr-icon.svg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0a1230",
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
