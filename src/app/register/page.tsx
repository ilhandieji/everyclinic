import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { SiteLoading } from "@/components/layout/site-shell";
import { AuthScreen } from "@/components/auth/auth-screen";
import { AuthCard } from "@/components/ui/auth-card";
import { authOptions, isAuthenticatedSession } from "@/lib/auth";

async function RegisterGate() {
  await connection();
  const session = await getServerSession(authOptions);
  if (isAuthenticatedSession(session)) {
    redirect("/");
  }

  return (
    <AuthScreen>
      <AuthCard mode="register" />
    </AuthScreen>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<SiteLoading label="در حال بارگذاری ثبت‌نام…" />}>
      <RegisterGate />
    </Suspense>
  );
}
