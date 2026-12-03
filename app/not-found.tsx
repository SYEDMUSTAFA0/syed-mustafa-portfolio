import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-[#03070c] px-6 text-center text-mist">
      <p className="text-gradient font-display text-7xl font-bold">404</p>
      <h1 className="mt-4 font-display text-2xl font-semibold">Page not found</h1>
      <p className="mt-3 max-w-sm text-sm text-[#9cb4c7]">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-300 px-6 py-3 text-sm font-semibold text-[#030a12]"
      >
        Back to portfolio
      </Link>
    </main>
  );
}
