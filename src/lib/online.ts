"use client";

// Whether the device has a connection, kept up to date as it comes and goes.

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

export const isOnline = () => typeof navigator === "undefined" || navigator.onLine;

// The server and the first render assume online, so the page matches what was sent.
export const useOnline = () => useSyncExternalStore(subscribe, isOnline, () => true);
