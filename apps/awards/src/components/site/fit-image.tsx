import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * A fill image shown whole: top to bottom, nothing cropped (object-contain).
 * Any empty space around it is filled with a blurred, cropped copy of the same
 * image (same src and sizes, so the browser downloads it once). Use inside a
 * positioned frame; `className` applies to the sharp image (hover scale etc.).
 */
export function FitImage({
  src,
  alt,
  sizes,
  priority,
  blurDataUrl,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  blurDataUrl?: string | null;
  className?: string;
}) {
  const placeholder = blurDataUrl ? ("blur" as const) : ("empty" as const);
  return (
    <>
      <Image
        src={src}
        alt=""
        aria-hidden="true"
        fill
        sizes={sizes}
        priority={priority}
        placeholder={placeholder}
        blurDataURL={blurDataUrl ?? undefined}
        className="scale-110 object-cover opacity-50 blur-2xl"
      />
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        placeholder={placeholder}
        blurDataURL={blurDataUrl ?? undefined}
        className={cn("object-contain", className)}
      />
    </>
  );
}
