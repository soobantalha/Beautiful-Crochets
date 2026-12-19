export default function ShopLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="h-10 w-64 rounded-2xl skeleton-warm" />
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="hidden lg:col-span-3 lg:block">
          <div className="h-[520px] rounded-3xl skeleton-warm" />
        </div>
        <div className="lg:col-span-9 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-[420px] rounded-3xl skeleton-warm" />
          ))}
        </div>
      </div>
    </div>
  );
}
