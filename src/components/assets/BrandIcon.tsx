import { AssetImage } from "@/components/assets/AssetImage";

type BrandIconProps = {
  alt: string;
  assetId?: string;
  className?: string;
};

export function BrandIcon({
  alt,
  assetId = "NXT-ICON-000001",
  className,
}: BrandIconProps) {
  return (
    <AssetImage
      alt={alt}
      assetId={assetId}
      className={className}
      fallbackClassName="aspect-square"
      height={512}
      width={512}
    />
  );
}
