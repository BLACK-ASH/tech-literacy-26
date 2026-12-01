"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import gsap from "gsap";
import { authClient } from "@/lib/auth-client";
import { NAV_LINKS } from "@/lib/home-content";

type NavOverlayProps = {
  authHref: string;
  authLabel: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  isAdmin?: boolean;
};

export function NavOverlay({ authHref, authLabel, secondaryHref, secondaryLabel, isAdmin = false }: NavOverlayProps) {
  const [open, setOpen] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const controlsId = useId();
  const router = useRouter();
  const signedIn = authLabel !== "Login";
  const showPlayerArena = signedIn && !isAdmin;

  async function handleSignOut() {
    await authClient.signOut();
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  useEffect(() => {
    const overlay = overlayRef.current;
    const links = linksRef.current?.querySelectorAll("a");
    if (!overlay || !links) return;

    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        if (open) {
          gsap.to(overlay, { autoAlpha: 1, duration: 0.25, ease: "power2.out" });
          gsap.fromTo(links, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, ease: "power3.out" });
        } else {
          gsap.to(links, { opacity: 0, y: -16, duration: 0.15 });
          gsap.to(overlay, { autoAlpha: 0, duration: 0.2 });
        }
      });
      media.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(overlay, { autoAlpha: open ? 1 : 0 });
        gsap.set(links, { opacity: 1, y: 0 });
      });
      return () => media.revert();
    }, overlay);

    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      context.revert();
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const overlayLinks = [
    ...NAV_LINKS,
    ...(showPlayerArena ? [{ label: "Arena", href: "/join" }] : []),
    { label: authLabel, href: authHref },
    ...(secondaryHref && secondaryLabel ? [{ label: secondaryLabel, href: secondaryHref }] : []),
  ];

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-white/10 bg-background/85 backdrop-blur">
        <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-sm font-bold tracking-[0.18em] text-text-primary">
            TECH LITERACY DAY
          </Link>
          <div className="flex items-center gap-3">
            {signedIn && (
              <button
                type="button"
                onClick={handleSignOut}
                className="rounded-full border border-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-text-primary hover:border-accent-highlight hover:text-accent-highlight"
              >
                SIGN OUT
              </button>
            )}
            <button
              type="button"
              aria-expanded={open}
              aria-controls={controlsId}
              onClick={() => setOpen(true)}
              className="rounded-full border border-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-text-primary hover:border-accent-highlight hover:text-accent-highlight"
            >
              Menu
            </button>
          </div>
        </nav>
      </header>

      <div
        id={controlsId}
        ref={overlayRef}
        className="nav-overlay px-6 py-10"
        data-open={open}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="absolute right-6 top-6 rounded-full border border-white/20 px-4 py-2 text-sm text-text-secondary hover:text-text-primary"
        >
          Close
        </button>
        <div ref={linksRef} className="mx-auto w-full max-w-4xl">
          {overlayLinks.map((link) => (
            <Link key={`${link.label}-${link.href}`} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
