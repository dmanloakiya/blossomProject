"use client";

import { useEffect, useState } from "react";

interface Props {
  fileName: string;
  title: string;
}

export default function LegacyActivityFrame({ fileName, title }: Props) {
  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadActivity() {
      try {
        const response = await fetch("/legacy/activities.json.gz");
        if (!response.ok || !response.body) {
          throw new Error("Could not load the activity archive.");
        }

        const decompressed = response.body.pipeThrough(
          new DecompressionStream("gzip")
        );
        const activities = (await new Response(decompressed).json()) as Record<
          string,
          string
        >;

        if (!activities[fileName]) {
          throw new Error("The requested activity was not found.");
        }

        if (!cancelled) setHtml(activities[fileName]);
      } catch (cause) {
        console.error("[Blossom] Could not load legacy activity:", cause);
        if (!cancelled) setError(true);
      }
    }

    void loadActivity();
    return () => {
      cancelled = true;
    };
  }, [fileName]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#b3054f] via-[#d65b8e] to-[#dfd4c0] p-3 sm:p-5">
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-3">
        <header className="flex items-center justify-between gap-3 rounded-2xl border border-white/60 bg-white/20 px-4 py-3 text-white shadow-sm backdrop-blur-md">
          <a
            href="/"
            className="rounded-full bg-white/90 px-4 py-2 text-sm font-bold text-[#914aa7] transition hover:bg-white"
          >
            ← All activities
          </a>
          <h1 className="min-w-0 truncate text-right text-base font-extrabold sm:text-lg">
            {title}
          </h1>
        </header>

        <section className="min-h-[720px] overflow-hidden rounded-2xl border border-white/70 bg-white/70 shadow-[0_18px_50px_rgba(76,18,40,0.18)]">
          {error ? (
            <div className="flex min-h-[720px] flex-col items-center justify-center gap-3 p-6 text-center text-[#71334f]">
              <h2 className="text-xl font-extrabold text-[#a9005a]">
                Activity could not be loaded
              </h2>
              <p className="max-w-md text-sm">
                Please return to the activity list and try again.
              </p>
              <a
                href="/"
                className="rounded-full bg-[#bd005e] px-5 py-2.5 text-sm font-bold text-white"
              >
                Back to Blossom
              </a>
            </div>
          ) : html ? (
            <iframe
              title={title}
              srcDoc={html}
              className="block h-[calc(100dvh-112px)] min-h-[720px] w-full border-0 bg-transparent"
              sandbox="allow-scripts allow-same-origin allow-forms allow-top-navigation-by-user-activation"
            />
          ) : (
            <div className="flex min-h-[720px] items-center justify-center text-sm font-semibold text-[#855267]">
              Loading activity…
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
