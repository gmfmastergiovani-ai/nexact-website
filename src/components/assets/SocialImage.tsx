import { AssetImage } from "@/components/assets/AssetImage";

type SocialImageProps = {
  alt: string;
  assetId?: string;
  className?: string;
};

export function SocialImage({ alt, assetId, className }: SocialImageProps) {
  return (
    <AssetImage
      alt={alt}
      assetId={assetId}
      className={className}
      height={630}
      width={1200}
    />
  );
}
