import { AssetImage } from "@/components/assets/AssetImage";

type BackgroundAssetProps = {
  alt: string;
  assetId?: string;
  className?: string;
};

export function BackgroundAsset({
  alt,
  assetId,
  className,
}: BackgroundAssetProps) {
  return (
    <AssetImage
      alt={alt}
      assetId={assetId}
      className={className}
      height={1080}
      width={1920}
    />
  );
}
