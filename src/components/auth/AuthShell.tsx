"use client";

import { ReactNode } from "react";
import ResponsiveImage from "@/components/ui/ResponsiveImage";
import { useLanguage } from "@/lib/i18n/LanguageContext";

/*
 * Layout for login / register / verification.
 * Desktop (lg+): form on the left, a calm portrait on the right.
 * Mobile: form only. The portrait isn't rendered, so phones never download it.
 */
export default function AuthShell({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  return (
    <main className="flex-1 grid grid-cols-1 lg:grid-cols-2">
      <div className="flex items-center justify-center py-12 px-4">{children}</div>
      <div className="hidden lg:block relative bg-cream">
        <ResponsiveImage
          base="auth/mother-self-care"
          widths={[600, 900, 1200]}
          width={1200}
          height={1600}
          alt={t.auth.sideImageAlt}
          sizes="50vw"
          className="absolute inset-0"
        />
      </div>
    </main>
  );
}
