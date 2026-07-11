import { AssetImage } from "@/components/assets/AssetImage";

type HeroImageProps = {
  alt: string;
  assetId?: string;
  className?: string;
  priority?: boolean;
};

export function HeroImage({
  alt,
  assetId,
  className,
  priority = false,
}: HeroImageProps) {
  return (
    <AssetImage
      alt={alt}
      assetId={assetId}
      className={className}
      height={900}
      priority={priority}
      width={1600}
    />
  );
}
