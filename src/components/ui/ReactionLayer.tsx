"use client";

import { useEffect, useRef, useState } from "react";
import { registry } from "@/services";
import type { ReactionService, ReactionType } from "@/types";

interface ReactionState {
  type: ReactionType;
  message?: string;
  id: number;
}

export default function ReactionLayer() {
  const [reaction, setReaction] = useState<ReactionState | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const reactionService = registry.get<ReactionService>("reaction");
    if (!reactionService) return;

    const unsubscribe = reactionService.onReaction((type, message) => {
      if (hideTimer.current) clearTimeout(hideTimer.current);

      const id = Date.now();
      setReaction({ type, message, id });

      hideTimer.current = setTimeout(() => {
        setReaction((current) => (current?.id === id ? null : current));
        hideTimer.current = null;
      }, 1800);
    });

    return () => {
      unsubscribe();
      if (hideTimer.current) {
        clearTimeout(hideTimer.current);
        hideTimer.current = null;
      }
    };
  }, []);

  if (!reaction) return null;

  const styles = {
    celebrate: "bg-green-100 text-green-800 border-green-300",
    encourage: "bg-blue-100 text-blue-800 border-blue-300",
    gentleError: "bg-orange-100 text-orange-800 border-orange-300",
  };

  const emojis = {
    celebrate: "⭐",
    encourage: "💪",
    gentleError: "🌱",
  };

  return (
    <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-50">
      <div
        key={reaction.id}
        className={`
          px-6 py-4 rounded-2xl border-2 shadow-lg text-lg font-semibold
          animate-bounce-in
          ${styles[reaction.type]}
        `}
      >
        <span className="text-2xl mr-2">{emojis[reaction.type]}</span>
        {reaction.message}
      </div>
    </div>
  );
}
