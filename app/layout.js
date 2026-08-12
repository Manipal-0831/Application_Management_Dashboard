import "./globals.css";

export const metadata = {
  title: "Application Management Dashboard",
  description: "Internal dashboard for reviewing and processing customer applications.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </body>
    </html>
  );
}
