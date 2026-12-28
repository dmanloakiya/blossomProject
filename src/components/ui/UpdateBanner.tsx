"use client";

// Tells the grown-up when Blossom is saved for offline use, and when a new version has been downloaded.
// A new version only takes over when they tap Update, so a child is never interrupted mid-activity.

import { useSerwist } from "@serwist/turbopack/react";
import { useEffect, useState } from "react";
import Icon from "./Icon";

const CHECK_EVERY_MS = 60 * 60 * 1000; // look for a new version every hour while the app is open
const SAVED_NOTE_MS = 6000;

export default function UpdateBanner() {
  const { serwist } = useSerwist();
  const [show, setShow] = useState<"saved" | "update" | null>(null);

  useEffect(() => {
    if (!serwist) return;
    const onWaiting = () => setShow("update");
    const onInstalled = (event: { isUpdate?: boolean }) => {
      if (!event.isUpdate) setShow("saved"); // the first time: everything is now on the device
    };
    const check = () => {
      if (navigator.onLine) void serwist.update();
    };
    serwist.addEventListener("waiting", onWaiting);
    serwist.addEventListener("installed", onInstalled);
    window.addEventListener("online", check); // back online: see if anything new came out
    const timer = setInterval(check, CHECK_EVERY_MS);
    return () => {
      serwist.removeEventListener("waiting", onWaiting);
      serwist.removeEventListener("installed", onInstalled);
      window.removeEventListener("online", check);
      clearInterval(timer);
    };
  }, [serwist]);

  useEffect(() => {
    if (show !== "saved") return;
    const timer = setTimeout(() => setShow(null), SAVED_NOTE_MS);
    return () => clearTimeout(timer);
  }, [show]);

  if (!show || !serwist) return null;

  const update = () => {
    serwist.addEventListener("controlling", () => window.location.reload());
    serwist.messageSkipWaiting();
  };

  return (
    <div className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-110 items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-sm text-white shadow-[0_12px_30px_rgb(43_10_22/0.35)] md:text-base" role="status">
      <p className="flex-1">{show === "update" ? "A new version of Blossom is ready." : "Blossom is saved on this device and works offline."}</p>
      {show === "update" && (
        <button type="button" className="rounded-full bg-white px-4 py-1.5 font-bold text-brand-dark hover:bg-blush" onClick={update}>
          Update
        </button>
      )}
      <button type="button" className="grid size-8 flex-none place-items-center rounded-full hover:bg-white/15" aria-label={show === "update" ? "Later" : "Close"} title={show === "update" ? "Later" : "Close"} onClick={() => setShow(null)}>
        <Icon name="close" size={18} />
      </button>
    </div>
  );
}
