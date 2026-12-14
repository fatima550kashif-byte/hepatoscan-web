import type { Metadata } from "next";
import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";
import PageSkeleton from "@/components/PageSkeleton";

export const metadata: Metadata = {
  title: "Sign Up",
  description: "Create a HepatoScan account to save triage predictions and clinical notes.",
};

export default function SignupPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AuthForm mode="signup" />
    </Suspense>
  );
}
