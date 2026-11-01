"use client";

import { registry } from "@/services";
import type { PictureService } from "@/types";

interface Props {
  src: string;          // e.g. "/images/animals/cat.png"
  alt: string;
  className?: string;
  label?: string;       // optional human name for the missing list
}

export default function SafeImage({ src, alt, className = "", label }: Props) {
  const picture = registry.get<PictureService>("picture");

  // Tell the engine this image is needed
  picture?.require(src, label || alt);

  const finalSrc = picture?.getSrc(src) ?? src;

  return (
    <img
      src={finalSrc}
      alt={alt}
      className={`object-cover rounded-xl ${className}`}
    />
  );
}