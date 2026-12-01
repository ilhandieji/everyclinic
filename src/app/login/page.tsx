import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { SiteLoading } from "@/components/layout/site-shell";
import { AuthScreen } from "@/components/auth/auth-screen";
import { AuthCard } from "@/components/ui/auth-card";
import { authOptions, isAuthenticatedSession } from "@/lib/auth";

async function LoginGate() {
  await connection();
  const session = await getServerSession(authOptions);
  if (isAuthenticatedSession(session)) {
    redirect("/");
  }

  return (
    <AuthScreen>
      <AuthCard mode="login" />
    </AuthScreen>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<SiteLoading label="در حال بارگذاری ورود…" />}>
      <LoginGate />
    </Suspense>
  );
}
