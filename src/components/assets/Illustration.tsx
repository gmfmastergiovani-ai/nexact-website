import { AssetImage } from "@/components/assets/AssetImage";

type IllustrationProps = {
  alt: string;
  assetId?: string;
  className?: string;
};

export function Illustration({ alt, assetId, className }: IllustrationProps) {
  return (
    <AssetImage
      alt={alt}
      assetId={assetId}
      className={className}
      height={720}
      width={960}
    />
  );
}
