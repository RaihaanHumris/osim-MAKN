export default function LoadingPage() {
  return (
    <div className="container-osim py-12 sm:py-16">
      <div className="space-y-4">
        <div className="h-6 w-36 animate-pulse rounded-full bg-[#E2E8F0]" />
        <div className="h-10 w-3/4 max-w-lg animate-pulse rounded-lg bg-[#E2E8F0]" />
        <div className="h-4 w-full max-w-2xl animate-pulse rounded bg-[#E2E8F0]" />
      </div>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm">
            <div className="aspect-video animate-pulse bg-[#F1F5F9]" />
            <div className="space-y-3 p-6">
              <div className="h-4 w-24 animate-pulse rounded bg-[#F1F5F9]" />
              <div className="h-5 w-4/5 animate-pulse rounded bg-[#F1F5F9]" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-[#F1F5F9]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
