"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/meal-plan", label: "Meal Plan" },
  { href: "/recipes", label: "Recipes" },
  { href: "/rotation", label: "Rotation" },
  { href: "/progress", label: "Progress" },
  { href: "/notifications", label: "Alerts" },
  { href: "/inventory", label: "Inventory" },
];

export function MainShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthRoute = pathname.startsWith("/login") || pathname.startsWith("/signup");

  return (
    <div className="min-h-screen bg-page-gradient">
      <header className="border-b border-gray-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="text-base font-bold text-brand-700 sm:text-lg">
            {APP_NAME}
          </Link>
          {!isAuthRoute ? (
            <nav className="flex items-center gap-1 sm:gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-gray-900",
                    pathname.startsWith(item.href) && "bg-brand-100 text-brand-800",
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          ) : null}
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </div>
  );
}
