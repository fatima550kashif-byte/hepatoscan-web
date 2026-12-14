import { Lock } from "lucide-react";
import { PulseLink } from "@/components/ui/PulseButton";

/** Shown in place of authenticated workspaces when no user is signed in. */
export default function AuthGate({ title, message, next }: { title: string; message: string; next: string }) {
  return (
    <div className="card mx-auto flex max-w-2xl flex-col items-center px-6 py-12 text-center sm:px-12">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-plumeria-soft text-garden">
        <Lock className="h-7 w-7" aria-hidden />
      </span>
      <h3 className="mt-5 text-3xl font-semibold text-garden">{title}</h3>
      <p className="mt-3 max-w-md leading-relaxed text-ink/75">{message}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <PulseLink href={`/login?next=${encodeURIComponent(next)}`} variant="surface" size="lg">
          Sign In
        </PulseLink>
        <PulseLink href={`/signup?next=${encodeURIComponent(next)}`} variant="plumeria" size="lg">
          Create Account
        </PulseLink>
      </div>
    </div>
  );
}
