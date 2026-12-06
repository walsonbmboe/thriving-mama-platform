"use client";

import { ReactNode } from "react";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { AuthProvider } from "@/lib/auth/AuthContext";
import PwaSupport from "@/components/pwa/PwaSupport";

export default function Providers({ children }: { children: ReactNode }) {
 return (
 <AuthProvider>
 <LanguageProvider>
 <PwaSupport />
 {children}
 </LanguageProvider>
 </AuthProvider>
 );
}
