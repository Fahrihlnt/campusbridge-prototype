"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ChevronDown, Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { StatusShape } from "@/components/ui/Shapes";
import { BridgeAiMark } from "@/components/ai/BridgeAiMark";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { usePageTransition } from "@/components/transitions/PageTransitionProvider";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import { formatDemoDate } from "@/lib/clock";
import { getSectionTheme } from "@/lib/sectionTheme";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

const TOP_NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/discover", label: "Discover" },
  { href: "/documents", label: "Documents" },
  { href: "/tracker", label: "Tracker" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/notifications", label: "Notifications" },
  { href: "/profile", label: "Profile" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();
  const { navigate } = usePageTransition();

  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const countShapeRef = useRef<HTMLSpanElement | null>(null);
  const moreRef = useRef<HTMLDivElement | null>(null);

  const currentDate = useCampusBridgeStore((s) => s.currentDate);
  const notifications = useCampusBridgeStore((s) => s.notifications);
  const lastNotificationBump = useCampusBridgeStore(
    (s) => s.lastNotificationBump
  );
  const startTour = useCampusBridgeStore((s) => s.startTour);
  const setTutorialsEnabled = useCampusBridgeStore((s) => s.setTutorialsEnabled);
  const signOut = useCampusBridgeStore((s) => s.signOut);
  const bridgeAiDrawerOpen = useCampusBridgeStore((s) => s.bridgeAiDrawerOpen);
  const openBridgeAi = useCampusBridgeStore((s) => s.openBridgeAi);
  const closeBridgeAi = useCampusBridgeStore((s) => s.closeBridgeAi);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const theme = getSectionTheme(pathname);
  // Keep initial frame color stable on React re-renders so GSAP owns smooth color tweens
  const initialFrameColorRef = useRef<string>(theme.frameColor);

  // Pop notification count shape via GSAP on new reminder arrival
  useEffect(() => {
    if (lastNotificationBump === 0 || reducedMotion || !countShapeRef.current) {
      return;
    }
    const tween = gsap.fromTo(
      countShapeRef.current,
      { scale: 1.5, rotation: -14 },
      { scale: 1, rotation: 0, duration: 0.55, ease: "elastic.out(1, 0.42)" }
    );
    return () => {
      tween.kill();
    };
  }, [lastNotificationBump, reducedMotion]);

  // Close menus on route change or outside click
  useEffect(() => {
    setMoreOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    window.addEventListener("mousedown", onOutside);
    return () => window.removeEventListener("mousedown", onOutside);
  }, [moreOpen]);

  const isActive = (href: string) =>
    pathname === href ||
    (href === "/discover" && pathname.startsWith("/opportunities"));

  const handleTakeGlobalTour = () => {
    setMoreOpen(false);
    setMobileOpen(false);
    setTutorialsEnabled(true);
    if (pathname !== "/dashboard") {
      navigate("/dashboard");
      setTimeout(() => startTour("global"), 520);
    } else {
      startTour("global");
    }
  };

  const handleSignOut = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMoreOpen(false);
    setMobileOpen(false);
    navigate("/", {
      replace: true,
      originX: rect.left + rect.width / 2,
      beforeNavigate: () => signOut(),
    });
  };

  return (
    <div
      data-transition-frame="true"
      className="min-h-screen w-full max-w-full overflow-x-hidden p-2.5 sm:p-4 lg:px-7 lg:py-5"
      style={{ backgroundColor: initialFrameColorRef.current }}
    >
      {/* Main Rounded White Sheet (No drop shadow, no dark mode, no blur) */}
      <div className="w-full max-w-[1380px] mx-auto min-h-[calc(100svh-1.25rem)] sm:min-h-[calc(100svh-2rem)] lg:min-h-[calc(100svh-2.5rem)] rounded-[28px] sm:rounded-[36px] bg-white flex flex-col overflow-x-hidden">
        {/* Nod-style App Top Bar */}
        <header
          data-tour="top-nav"
          className="px-5 sm:px-8 lg:px-12 pt-5 sm:pt-6 pb-4 border-b border-[#F2ECE2]"
        >
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-4 sm:gap-6 min-w-0">
              <TransitionLink
                href="/dashboard"
                aria-label="campusbridge dashboard"
                className="shrink-0"
              >
                <BrandLogo
                  id="navbar-brand-logo"
                  size={26}
                  wordmarkClassName="text-[18px] sm:text-[21px]"
                />
              </TransitionLink>
              <span
                data-tour="demo-clock-date"
                className="hidden xl:inline-block text-[13px] text-[#9E9D9C]"
              >
                Today: {formatDemoDate(currentDate, "EEEE, d MMMM yyyy")}
              </span>
            </div>

            {/* Desktop Nav Links */}
            <nav
              className="hidden lg:flex items-center gap-1 xl:gap-2"
              aria-label="Primary navigation"
            >
              {TOP_NAV.map((item) => {
                const active = isActive(item.href);
                const isNotif = item.href === "/notifications";
                return (
                  <TransitionLink
                    key={item.href}
                    href={item.href}
                    data-tour={isNotif ? "nav-notifications" : undefined}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors",
                      active
                        ? "bg-[#383030] text-white"
                        : "text-[#383030] hover:bg-[#F6F0E5]"
                    )}
                  >
                    <span>{item.label}</span>
                    {isNotif && unreadCount > 0 && (
                      <span
                        ref={countShapeRef}
                        className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-[7px] bg-[#FFD37D] text-[#383030] text-[11px] font-bold leading-none"
                        aria-label={`${unreadCount} unread notifications`}
                      >
                        {unreadCount}
                      </span>
                    )}
                  </TransitionLink>
                );
              })}

              {/* Persistent BridgeAI Entry in App Navbar */}
              <button
                type="button"
                data-tour="nav-bridgeai"
                onClick={() => {
                  if (pathname === "/ai-assistant") return;
                  if (bridgeAiDrawerOpen) closeBridgeAi();
                  else openBridgeAi();
                }}
                aria-expanded={bridgeAiDrawerOpen || pathname === "/ai-assistant"}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors cursor-pointer",
                  bridgeAiDrawerOpen || pathname === "/ai-assistant"
                    ? "bg-[#3658D3] text-white"
                    : "bg-[#DCE8FA] text-[#383030] hover:bg-[#383030] hover:text-white"
                )}
              >
                <BridgeAiMark
                  size={16}
                  inverted={bridgeAiDrawerOpen || pathname === "/ai-assistant"}
                />
                <span>BridgeAI</span>
              </button>

              {/* More Menu (BridgeAI page, Planned Admin, Progress, Tour, Home page, Sign out) */}
              <div ref={moreRef} className="relative ml-1">
                <button
                  type="button"
                  onClick={() => setMoreOpen((v) => !v)}
                  aria-expanded={moreOpen}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors cursor-pointer",
                    moreOpen ||
                      pathname === "/admin" ||
                      pathname === "/progress"
                      ? "bg-[#F6F0E5] text-[#383030]"
                      : "text-[#707070] hover:text-[#383030] hover:bg-[#F6F0E5]"
                  )}
                >
                  <span>More</span>
                  <ChevronDown
                    className={cn(
                      "w-3.5 h-3.5 transition-transform",
                      moreOpen && "rotate-180"
                    )}
                  />
                </button>

                {moreOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-[24px] bg-[#FDFAF5] border-[1.5px] border-[#E5DFD5] p-2.5 z-40 space-y-1">
                    <TransitionLink
                      href="/ai-assistant"
                      className="flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-[#383030] hover:bg-white transition-colors"
                    >
                      <span className="inline-flex items-center gap-2">
                        <BridgeAiMark size={15} />
                        BridgeAI
                      </span>
                      <span className="rounded-full bg-[#D9F0EA] px-2 py-0.5 text-[10px] font-semibold text-[#383030]">
                        Prototype
                      </span>
                    </TransitionLink>
                    <TransitionLink
                      href="/admin"
                      className="flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-[#383030] hover:bg-white transition-colors"
                    >
                      <span className="inline-flex items-center gap-2">
                        <StatusShape status="planned" size={13} />
                        Admin Curation
                      </span>
                      <span className="text-[11px] text-[#707070]">Planned</span>
                    </TransitionLink>
                    <div className="h-[1px] bg-[#E5DFD5] my-1.5" />
                    <TransitionLink
                      href="/progress"
                      className="block rounded-2xl px-3.5 py-2.5 text-sm font-medium text-[#383030] hover:bg-white transition-colors"
                    >
                      Prototype progress
                    </TransitionLink>
                    <button
                      type="button"
                      onClick={handleTakeGlobalTour}
                      className="w-full text-left rounded-2xl px-3.5 py-2.5 text-sm font-medium text-[#3658D3] hover:bg-white transition-colors cursor-pointer"
                    >
                      Take the tour
                    </button>
                    <div className="h-[1px] bg-[#E5DFD5] my-1.5" />
                    <TransitionLink
                      href="/"
                      className="block rounded-2xl px-3.5 py-2.5 text-sm font-medium text-[#383030] hover:bg-white transition-colors"
                    >
                      Home page
                    </TransitionLink>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full text-left rounded-2xl px-3.5 py-2.5 text-sm font-medium text-[#EC5212] hover:bg-white transition-colors cursor-pointer"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </nav>

            {/* Mobile Menu Button (Nod soft-blue round toggle) */}
            <div className="flex lg:hidden items-center gap-2.5">
              <TransitionLink
                href="/notifications"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F0E5] px-3 py-1.5 text-xs font-semibold text-[#383030]"
              >
                <span>Alerts</span>
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-[#FFD37D] text-[11px] font-bold">
                    {unreadCount}
                  </span>
                )}
              </TransitionLink>
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                className="w-10 h-10 rounded-full bg-[#70A2E1] text-white flex items-center justify-center cursor-pointer"
              >
                {mobileOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Quiet date line on medium/mobile screens */}
          <p className="xl:hidden text-[12px] text-[#9E9D9C] mt-2">
            Today: {formatDemoDate(currentDate, "EEEE, d MMMM yyyy")}
          </p>

          {/* Mobile Menu Drawer */}
          {mobileOpen && (
            <div className="lg:hidden mt-4 pt-4 border-t border-[#E5DFD5] space-y-2">
              <div className="grid grid-cols-2 gap-2">
                {TOP_NAV.map((item) => (
                  <TransitionLink
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "rounded-2xl px-4 py-2.5 text-sm font-medium",
                      isActive(item.href)
                        ? "bg-[#383030] text-white"
                        : "bg-[#FDFAF5] text-[#383030]"
                    )}
                  >
                    {item.label}
                  </TransitionLink>
                ))}
              </div>
              <div className="pt-2 flex flex-wrap gap-2">
                <TransitionLink
                  href="/ai-assistant"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#DCE8FA] px-3.5 py-1.5 text-xs font-semibold text-[#383030]"
                >
                  <BridgeAiMark size={13} />
                  BridgeAI (Prototype)
                </TransitionLink>
                <TransitionLink
                  href="/admin"
                  className="rounded-full border border-dashed border-[#383030] px-3.5 py-1.5 text-xs font-medium text-[#383030]"
                >
                  Admin (Planned)
                </TransitionLink>
                <TransitionLink
                  href="/progress"
                  className="rounded-full bg-[#F6F0E5] px-3.5 py-1.5 text-xs font-medium text-[#383030]"
                >
                  Progress
                </TransitionLink>
                <button
                  type="button"
                  onClick={handleTakeGlobalTour}
                  className="rounded-full bg-[#70A2E1] px-3.5 py-1.5 text-xs font-medium text-white cursor-pointer"
                >
                  Take the tour
                </button>
                <TransitionLink
                  href="/"
                  className="rounded-full bg-[#F6F0E5] px-3.5 py-1.5 text-xs font-medium text-[#383030]"
                >
                  Home page
                </TransitionLink>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="rounded-full bg-[#FFDAD6] px-3.5 py-1.5 text-xs font-medium text-[#EC5212] cursor-pointer"
                >
                  Sign out
                </button>
              </div>
            </div>
          )}
        </header>

        {/* Page Body */}
        <main
          data-transition-content="true"
          className="flex-1 min-w-0 px-4 sm:px-8 lg:px-12 py-6 sm:py-10"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
