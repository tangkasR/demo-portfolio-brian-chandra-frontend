'use client';

import { useEffect, useRef, useState } from 'react';
import Image, { type ImageProps } from 'next/image';

interface SkeletonImageProps extends Omit<ImageProps, 'onLoad' | 'onError'> {
  wrapperClassName?: string;
  loadingPlaceholderClassName?: string;
}

export function SkeletonImage({
  src,
  alt,
  fill,
  className = '',
  wrapperClassName = '',
  loadingPlaceholderClassName = '',
  ...rest
}: SkeletonImageProps) {
  const srcKey = typeof src === 'string' ? src : JSON.stringify(src);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const isLoaded = loadedSrc === srcKey;

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      const node = imgRef.current;
      if (node && node.complete) {
        setLoadedSrc(srcKey);
      }
    });
    return () => cancelAnimationFrame(frameId);
  }, [srcKey]);

  const handleReady = () => {
    setLoadedSrc(srcKey);
  };

  if (fill) {
    return (
      <span
        className={`relative block h-full w-full overflow-hidden ${wrapperClassName}`}
      >
        {!isLoaded ? (
          <span
            aria-hidden="true"
            className="pbc-skeleton-shimmer pointer-events-none absolute inset-0 z-10 block"
          />
        ) : null}
        <Image
          ref={imgRef}
          src={src}
          alt={alt}
          fill
          onLoad={handleReady}
          onError={handleReady}
          className={`${className} transition-opacity duration-500 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          {...rest}
        />
      </span>
    );
  }

  return (
    <span
      className={`relative inline-flex max-w-full overflow-hidden ${
        !isLoaded && loadingPlaceholderClassName
          ? loadingPlaceholderClassName
          : ''
      } ${wrapperClassName}`}
    >
      {!isLoaded ? (
        <span
          aria-hidden="true"
          className="pbc-skeleton-shimmer pointer-events-none absolute inset-0 z-10 block"
        />
      ) : null}
      <Image
        ref={imgRef}
        src={src}
        alt={alt}
        onLoad={handleReady}
        onError={handleReady}
        className={`${className} transition-opacity duration-500 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
        {...rest}
      />
    </span>
  );
}
