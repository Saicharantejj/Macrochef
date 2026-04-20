import type { Metadata } from "next";
import { MainShell } from "@/components/layout/main-shell";
import { QueryProvider } from "@/components/providers/query-provider";
import { AppInitializer } from "@/components/providers/app-initializer";
import "./globals.css";

export const metadata: Metadata = {
  title: "MacroChef 2.0",
  description: "AI-powered nutrition execution system.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        <QueryProvider>
          <AppInitializer>
            <MainShell>{children}</MainShell>
          </AppInitializer>
        </QueryProvider>
      </body>
    </html>
  );
}
