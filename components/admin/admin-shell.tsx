"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { activeSectionForPath, adminNavItems, backDestinationForPath } from "@/lib/admin-navigation";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const activeHref = activeSectionForPath(pathname);
  const backHref = backDestinationForPath(pathname);

  return (
    <div className="flex w-full min-w-0 flex-col gap-6 lg:flex-row">
      <aside className="app-stage__panel w-full min-w-0 lg:w-56 lg:shrink-0">
        <Button
          type="button"
          aria-controls="admin-nav"
          aria-expanded={menuOpen}
          className="w-full justify-between lg:hidden"
          onClick={() => setMenuOpen((open) => !open)}
        >
          Menu
        </Button>
        <nav
          id="admin-nav"
          aria-label="Admin sections"
          className={`${menuOpen ? "flex" : "hidden"} min-w-0 flex-col gap-1 lg:flex`}
        >
          {adminNavItems.map((item) => {
            const active = item.href === activeHref;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`block truncate rounded px-3 py-2 text-sm ${active ? "bg-accent font-semibold text-white" : "text-text-secondary hover:text-white"}`}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="mb-4">
          {pathname === "/admin" ? (
            <Link href={backHref} className="text-sm text-text-secondary hover:text-white">
              Back to site
            </Link>
          ) : (
            <Button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined" && window.history.length > 1) router.back();
                else router.push(backHref);
              }}
            >Back</Button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
