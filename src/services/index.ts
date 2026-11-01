// src/services/index.ts

"use client";

import { useEffect } from "react";
import type { PictureService } from "@/types";

import { registry } from "./registry";
import { speechService } from "./speech";
import { dictionaryService } from "./dictionary";
import { reactionService } from "./reaction";
import { pictureService } from "./picture";

registry.register(speechService);
registry.register(dictionaryService);
registry.register(reactionService);
registry.register(pictureService);

export default function MissingImagesDebug() {
  useEffect(() => {
    const picture = registry.get<PictureService>("picture");
    console.log("Missing images:", picture?.getMissing());
  }, []);
  return null;
}

export { registry };