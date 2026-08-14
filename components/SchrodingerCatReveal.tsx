export function SchrodingerCatReveal() {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center justify-center gap-3 rounded-lg border border-black/10 bg-white p-8 shadow-sm">
      <div className="cat-reveal-stage relative h-20 w-20 text-6xl">
        <span className="cat-reveal-cat absolute inset-0">🐱</span>
        <span className="cat-reveal-box absolute inset-0">📦</span>
      </div>
      <p className="font-hand text-lg text-gray-600">superposición…</p>
    </div>
  );
}
