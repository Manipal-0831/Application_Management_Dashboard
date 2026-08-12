"use client";

export default function GlobalError({ error, reset }) {
  return (
    <main className="flex flex-col items-center justify-center gap-3 py-24 text-center">
      <p className="font-medium text-rose-600">Something went wrong.</p>
      <p className="text-sm text-slate-500">Please try again.</p>
      <button className="btn-secondary" onClick={() => reset()}>
        Retry
      </button>
    </main>
  );
}
