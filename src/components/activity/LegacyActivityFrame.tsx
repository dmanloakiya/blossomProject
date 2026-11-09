import Link from "next/link";

interface Props {
  fileName: string;
  title: string;
}

export default function LegacyActivityFrame({ fileName, title }: Props) {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#b3054f] via-[#d65b8e] to-[#dfd4c0] p-3 sm:p-5">
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-3">
        <header className="flex items-center justify-between gap-3 rounded-2xl border border-white/60 bg-white/20 px-4 py-3 text-white shadow-sm backdrop-blur-md">
          <Link
            href="/"
            className="rounded-full bg-white/90 px-4 py-2 text-sm font-bold text-[#914aa7] transition hover:bg-white"
          >
            ← All activities
          </Link>
          <h1 className="min-w-0 truncate text-right text-base font-extrabold sm:text-lg">
            {title}
          </h1>
        </header>

        <section className="min-h-[720px] overflow-hidden rounded-2xl border border-white/70 bg-white/70 shadow-[0_18px_50px_rgba(76,18,40,0.18)]">
          <iframe
            title={title}
            src={`/legacy/${fileName}`}
            className="block h-[calc(100dvh-112px)] min-h-[720px] w-full border-0 bg-transparent"
          />
        </section>
      </div>
    </main>
  );
}
