import type { Metadata } from "next";
import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";
import PageSkeleton from "@/components/PageSkeleton";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your HepatoScan account to analyse liver scans and review case history.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AuthForm mode="login" />
    </Suspense>
  );
}
