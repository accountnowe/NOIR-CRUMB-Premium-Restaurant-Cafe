interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  draggable?: boolean;
}

/**
 * Plain <img> with consistent lazy-loading defaults.
 * Anything below the fold is lazy + async-decoded; the hero opts out.
 */
export default function SmartImage({
  src,
  alt,
  className,
  eager = false,
  draggable = false,
}: SmartImageProps) {
  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={draggable}
      className={className}
    />
  );
}
