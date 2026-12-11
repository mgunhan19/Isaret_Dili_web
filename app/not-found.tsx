import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-24 text-center space-y-3">
      <p className="font-display text-5xl font-semibold text-brand">404</p>
      <p className="text-sm text-ink-muted">Aradığınız sayfa bulunamadı.</p>
      <div className="pt-3">
        <Link
          href="/"
          className="inline-block px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-[#FAF7F2] text-sm font-medium transition-colors"
        >
          Ana Sayfaya Dön
        </Link>
      </div>
    </div>
  );
}
