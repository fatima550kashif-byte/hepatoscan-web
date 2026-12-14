/** Subtle loading transition skeleton shown between route views. */
export default function PageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl animate-page-in px-5 pb-16 pt-32 sm:px-8 xl:pl-20" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-7 w-40 rounded-full" />
      <div className="skeleton mt-6 h-14 w-full max-w-2xl" />
      <div className="skeleton mt-4 h-5 w-full max-w-xl" />
      <div className="mt-12 grid gap-6 md:grid-cols-[1.4fr_1fr]">
        <div className="skeleton h-[22rem] rounded-3xl" />
        <div className="space-y-4">
          <div className="skeleton h-24 rounded-3xl" />
          <div className="skeleton h-24 rounded-3xl" />
          <div className="skeleton h-24 rounded-3xl" />
        </div>
      </div>
      <span className="sr-only">Loading content</span>
    </div>
  );
}
