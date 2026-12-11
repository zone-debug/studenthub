import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "StudentHub",
    template: "%s | StudentHub",
  },
  description:
    "A calm, modern workspace for students worldwide to organize courses, tasks, notes, and focus sessions.",
};

const themeInitScript = `
try {
  var stored = localStorage.getItem("color-scheme");
  var meta = document.querySelector('meta[name="color-scheme"]');
  var value = stored === "light" || stored === "dark" ? stored : "light dark";
  if (meta) meta.content = value;
  var isDark = value === "dark" || (value === "light dark" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", isDark);
} catch (e) {}
`.trim();

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground selection:bg-primary/15">
        {children}
      </body>
    </html>
  );
}
