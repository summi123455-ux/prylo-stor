import React, { useEffect, useState } from "react";
import { Package } from "lucide-react";

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  className = "",
  aspectClass = "",
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[var(--prylo-surface)] text-[var(--prylo-primary)] px-3 text-center ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <Package className="w-8 h-8 mb-1.5 opacity-80" strokeWidth={1.8} />
        <span className="text-xs font-bold text-[var(--prylo-text)] line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={src.startsWith("data:") ? "eager" : "lazy"}
      onError={() => setFailed(true)}
      className={`object-cover ${aspectClass} ${className}`}
    />
  );
};
