import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-6 text-center">
      <p className="text-gradient font-display text-7xl font-bold">404</p>
      <h1 className="font-display mt-4 text-2xl font-semibold">Page not found</h1>
      <p className="mt-3 max-w-sm text-sm text-fog">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-full bg-gradient-to-r from-electric to-iris px-6 py-3 text-sm font-medium text-white"
      >
        Back to portfolio
      </Link>
    </main>
  );
}
