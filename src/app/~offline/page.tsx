import Link from "next/link";

// Shown only if a page that wasn't saved on the device is opened with no connection.
export default function Offline() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-120 place-items-center px-4">
      <div className="rounded-3xl bg-paper/96 px-6 py-8 text-center shadow-[0_24px_60px_rgb(76_18_40/0.18)]">
        <h1 className="text-3xl font-extrabold text-brand">You&apos;re offline</h1>
        <p className="mt-3">This page isn&apos;t saved on this device yet. All the activities still work.</p>
        <Link href="/" className="mt-6 inline-block rounded-full bg-brand px-6 py-3 font-bold text-white">
          Go to the activities
        </Link>
      </div>
    </main>
  );
}
