import type { Metadata } from "next";
import "./globals.css";
import { Suspense } from "react";
import { AuthOverlayProvider } from "@/components/auth/auth-overlay";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { MotionProvider } from "@/components/motion/motion-provider";
import { AuthSessionProvider } from "@/components/providers/session-provider";
import { AppThemeProvider } from "@/components/providers/theme-provider";
import { ToastProvider } from "@/components/providers/toast-provider";
import { loadSiteSettings } from "@/lib/site-settings";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await loadSiteSettings();
  return {
    title: { default: settings.clinicName, template: `%s · ${settings.clinicName}` },
    description: settings.heroSubtitle ?? settings.tagline ?? undefined,
  };
}

const themeInitScript = `(function(){try{var m=document.cookie.match(/(?:^|; )theme=([^;]*)/);var t=m?decodeURIComponent(m[1]):"light";document.documentElement.classList.toggle("dark",t==="dark");}catch(e){document.documentElement.classList.remove("dark");}})();`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await loadSiteSettings();
  return (
    <html
      lang="fa-IR"
      dir="rtl"
      data-theme={settings.themePreset}
      className="h-full font-sans antialiased"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <AuthSessionProvider>
          <AppThemeProvider>
            <MotionProvider>
              <ToastProvider>
                <AuthOverlayProvider>
                  <a
                    href="#main"
                    className="sr-only rounded-full bg-primary px-5 py-3 text-primary-foreground shadow-lift focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[100]"
                  >
                    رفتن به محتوای اصلی
                  </a>
                  <Suspense fallback={<header className="h-[4.5rem] bg-background" />}>
                    <SiteHeader />
                  </Suspense>
                  <main id="main" tabIndex={-1} className="flex min-h-0 flex-1 flex-col outline-none">{children}</main>
                  <Suspense fallback={null}>
                    <SiteFooter />
                  </Suspense>
                </AuthOverlayProvider>
              </ToastProvider>
            </MotionProvider>
          </AppThemeProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
