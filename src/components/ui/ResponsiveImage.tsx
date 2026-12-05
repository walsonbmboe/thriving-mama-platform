/* eslint-disable @next/next/no-img-element */

/*
 * Responsive photo for the static export (Next's image optimiser is off).
 * Uses the files made by `npm run images`:
 *   /images/<base>-<width>.avif|webp     (and optional "-m" mobile crop)
 * The browser picks AVIF, then WebP, at the right width for the screen.
 * Width/height are set so the page doesn't jump while the image loads.
 */

interface Props {
  /** e.g. "marketing/hero-mother-baby" */
  base: string;
  widths: number[];
  /** Intrinsic size of the desktop crop, for the aspect ratio. */
  width: number;
  height: number;
  alt: string;
  /** How wide the image is shown, e.g. "(min-width: 1024px) 40vw, 100vw". */
  sizes: string;
  /** Hero images: load first. Everything else loads lazily. */
  priority?: boolean;
  /** Optional mobile crop ("-m" files), used below the lg breakpoint. */
  mobile?: { widths: number[] };
  className?: string;
  imgClassName?: string;
}

const srcSet = (base: string, widths: number[], ext: "avif" | "webp") =>
  widths.map((w) => `/images/${base}-${w}.${ext} ${w}w`).join(", ");

export default function ResponsiveImage({
  base,
  widths,
  width,
  height,
  alt,
  sizes,
  priority = false,
  mobile,
  className = "",
  imgClassName = "",
}: Props) {
  const largest = widths[widths.length - 1];
  const mobileMedia = "(max-width: 1023px)";

  return (
    <picture className={`block bg-cream ${className}`}>
      {mobile && (
        <>
          <source media={mobileMedia} type="image/avif" srcSet={srcSet(`${base}-m`, mobile.widths, "avif")} sizes="100vw" />
          <source media={mobileMedia} type="image/webp" srcSet={srcSet(`${base}-m`, mobile.widths, "webp")} sizes="100vw" />
        </>
      )}
      <source type="image/avif" srcSet={srcSet(base, widths, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(base, widths, "webp")} sizes={sizes} />
      <img
        src={`/images/${base}-${largest}.webp`}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </picture>
  );
}
