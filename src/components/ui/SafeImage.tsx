"use client";

import Image from "next/image";
import { useEffect } from "react";
import { registry } from "@/services";
import type { PictureService } from "@/types";

interface Props {
  src: string;
  alt: string;
  className?: string;
  label?: string;
}

export default function SafeImage({ src, alt, className = "", label }: Props) {
  const picture = registry.get<PictureService>("picture");

  useEffect(() => {
    picture?.require(src, label || alt);
  }, [picture, src, label, alt]);

  const finalSrc = picture?.getSrc(src) ?? src;

  return (
    <Image
      src={finalSrc}
      alt={alt}
      width={400}
      height={300}
      unoptimized
      className={`object-cover rounded-xl ${className}`}
    />
  );
}
