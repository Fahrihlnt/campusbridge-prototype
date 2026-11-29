"use client";

import React from "react";
import Link, { LinkProps } from "next/link";
import { usePathname } from "next/navigation";
import { usePageTransition } from "@/components/transitions/PageTransitionProvider";

type TransitionLinkProps = Omit<
  React.AnchorHTMLAttributes<HTMLAnchorElement>,
  keyof LinkProps
> &
  LinkProps & {
    children: React.ReactNode;
    replace?: boolean;
    beforeNavigate?: () => void;
  };

function normalize(url: string): string {
  const base = (url.split("#")[0] ?? "").split("?")[0] ?? "";
  if (base.length > 1 && base.endsWith("/")) return base.slice(0, -1);
  return base || "/";
}

/**
 * Next.js Link wrapper that intercepts standard internal clicks to play the
 * coordinated GSAP exit -> route change -> staggered enter transition.
 * Preserves Cmd/Ctrl/Shift/middle-click new-tab behavior and ignores current route.
 */
export function TransitionLink({
  href,
  onClick,
  replace,
  beforeNavigate,
  children,
  ...rest
}: TransitionLinkProps) {
  const pathname = usePathname();
  const { navigate } = usePageTransition();

  const hrefString = typeof href === "string" ? href : href.pathname ?? "/";

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;

    // Preserve standard browser behavior for modified/non-left clicks
    if (
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0 ||
      rest.target === "_blank"
    ) {
      return;
    }

    // Ignore external or pure-hash links
    if (
      hrefString.startsWith("http://") ||
      hrefString.startsWith("https://") ||
      hrefString.startsWith("#")
    ) {
      return;
    }

    e.preventDefault();

    // Ignore clicks targeting the current route
    if (normalize(hrefString) === normalize(pathname)) {
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;

    navigate(hrefString, {
      replace,
      originX,
      beforeNavigate,
    });
  };

  return (
    <Link href={href} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
