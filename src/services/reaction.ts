// src/services/reaction.ts

import type { ReactionService, ReactionType } from "@/types";

type ReactionCallback = (type: ReactionType, message?: string) => void;

const listeners = new Set<ReactionCallback>();

export const reactionService: ReactionService = {
  name: "reaction",

  init() {
    console.log("[Blossom] ReactionService ready");
  },

  celebrate(message = "Great job!") {
    listeners.forEach((cb) => cb("celebrate", message));
  },

  encourage(message = "You can do it!") {
    listeners.forEach((cb) => cb("encourage", message));
  },

  gentleError(message = "Try again") {
    listeners.forEach((cb) => cb("gentleError", message));
  },

  onReaction(callback: ReactionCallback) {
    listeners.add(callback);
    // Return unsubscribe function
    return () => {
      listeners.delete(callback);
    };
  },
};