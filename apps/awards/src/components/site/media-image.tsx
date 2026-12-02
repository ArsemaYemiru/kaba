import Image from "next/image";
import type { MediaLite } from "@/server/queries/media";
import { cn } from "@/lib/utils";
import { FitImage } from "./fit-image";

/**
 * next/image for a Media row: alt text, blur placeholder, intrinsic size or fill.
 * Fill images are shown whole (FitImage) so artists aren't cropped out; pass
 * `plain` for logos and other images that shouldn't get the blurred backdrop.
 */
export function MediaImage({
  media,
  sizes,
  className,
  fill,
  priority,
  alt,
  plain,
}: {
  media: Pick<MediaLite, "url" | "alt" | "width" | "height" | "blurDataUrl">;
  sizes: string;
  className?: string;
  fill?: boolean;
  priority?: boolean;
  alt?: string;
  plain?: boolean;
}) {
  const altText = alt ?? media.alt;
  if ((fill || !media.width || !media.height) && !plain) {
    return <FitImage src={media.url} alt={altText} sizes={sizes} priority={priority} blurDataUrl={media.blurDataUrl} className={className} />;
  }
  const common = {
    src: media.url,
    sizes,
    priority,
    placeholder: media.blurDataUrl ? ("blur" as const) : ("empty" as const),
    blurDataURL: media.blurDataUrl ?? undefined,
  };
  if (fill || !media.width || !media.height) {
    return <Image {...common} alt={altText} fill className={cn("object-contain", className)} />;
  }
  return <Image {...common} alt={altText} width={media.width} height={media.height} className={className} />;
}
