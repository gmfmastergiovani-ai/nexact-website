import Image from "next/image";

import { resolveAssetPath } from "@/lib/assets";
import { cn } from "@/lib/cn";

type AssetImageProps = {
  alt: string;
  assetId?: string;
  className?: string;
  fallbackClassName?: string;
  height?: number;
  priority?: boolean;
  src?: string;
  width?: number;
};

export function AssetImage({
  alt,
  assetId,
  className,
  fallbackClassName,
  height = 720,
  priority = false,
  src,
  width = 1280,
}: AssetImageProps) {
  const resolvedSrc = src ?? resolveAssetPath(assetId);

  if (!resolvedSrc) {
    return (
      <div
        aria-label={alt}
        className={cn(
          "grid aspect-video place-items-center rounded-xl border border-dashed border-slate-300 bg-slate-100 text-sm font-medium text-content-muted",
          fallbackClassName,
          className,
        )}
        role="img"
      >
        Asset pendente
      </div>
    );
  }

  return (
    <Image
      alt={alt}
      className={className}
      height={height}
      priority={priority}
      src={resolvedSrc}
      width={width}
    />
  );
}
