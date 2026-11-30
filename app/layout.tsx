import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  applicationName: "StudyMate AI",
  icons: {
    icon: [
      { url: "/branding/logo-icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "32x32" },
    ],
    apple: [
      {
        url: "/branding/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  title: "StudyMate AI — Your personal study copilot",
  description:
    "An agentic AI study planner that adapts to your goals, exams and progress. Built by Team 5 for Innovision AP 2026.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
