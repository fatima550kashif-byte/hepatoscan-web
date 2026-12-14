/**
 * Smooth fade-and-slide page transition. App Router re-mounts templates on
 * every navigation, so the entrance animation (340ms, Tip 9) replays per view.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-page-in">{children}</div>;
}
