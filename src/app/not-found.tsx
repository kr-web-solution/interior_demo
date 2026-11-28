import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F5F0] px-4 text-center text-[#252923]">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#B18C62]">404 · Page Not Found</p>
      <h1 className="font-editorial mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
        This space hasn&apos;t been designed yet.
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#777D75]">
        The route you requested could not be found in KR Interior360. Return to the public showcase or jump into the studio workspace.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-md bg-[#303831] px-5 py-2.5 text-sm font-medium text-white hover:opacity-90"
        >
          Back to Homepage
        </Link>
        <Link
          href="/admin/dashboard"
          className="rounded-md border border-[#E7E5DF] bg-white px-5 py-2.5 text-sm font-medium text-[#252923] hover:bg-[#F5F6F3]"
        >
          Open Admin Studio
        </Link>
      </div>
    </div>
  );
}
