import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-col items-center justify-center gap-3 py-24 text-center">
      <p className="text-lg font-medium text-slate-800">Page not found</p>
      <Link href="/" className="btn-primary mt-2">
        Back to dashboard
      </Link>
    </main>
  );
}
