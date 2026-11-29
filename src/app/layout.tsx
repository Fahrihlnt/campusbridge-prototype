import type { Metadata } from "next";
import "@fontsource/outfit/400.css";
import "@fontsource/outfit/500.css";
import "@fontsource/outfit/600.css";
import "@fontsource/outfit/700.css";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { StoreHydrator } from "@/components/providers/StoreHydrator";
import { ToastViewport } from "@/components/ui/ToastViewport";
import { DemoControls } from "@/components/demo/DemoControls";
import { NodeTransitionOverlay } from "@/components/transitions/NodeTransitionOverlay";
import { PageTransitionProvider } from "@/components/transitions/PageTransitionProvider";

export const metadata: Metadata = {
  title: "campusbridge — From opportunity discovery to application readiness",
  description:
    "Explainable rule-based eligibility checks, document readiness tracking, and tiered reminders for university students. Team Hopeless Rom.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased selection:bg-[#FFD37D] selection:text-[#383030]">
        <StoreHydrator />
        <SmoothScrollProvider>
          <PageTransitionProvider>
            {children}
            <NodeTransitionOverlay />
            <ToastViewport />
            <DemoControls />
          </PageTransitionProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
