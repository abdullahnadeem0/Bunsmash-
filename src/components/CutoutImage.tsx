import { useEffect, useState } from 'react';
import { getTransparentCutout } from '../utils/imageCutout';

interface CutoutImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  strictWhite?: boolean;
}

export function CutoutImage({
  src,
  alt,
  className = '',
  loading = 'eager',
  strictWhite = false,
}: CutoutImageProps) {
  const [cutoutSrc, setCutoutSrc] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setCutoutSrc(null);
    getTransparentCutout(src, { strictWhite }).then((res) => {
      if (active) {
        setCutoutSrc(res.src);
      }
    });
    return () => {
      active = false;
    };
  }, [src, strictWhite]);

  if (!cutoutSrc) {
    return (
      <img
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        className={`opacity-0 transition-opacity duration-300 ${className}`}
      />
    );
  }

  return (
    <img
      src={cutoutSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      draggable={false}
      className={`opacity-100 transition-opacity duration-300 select-none ${className}`}
    />
  );
}
