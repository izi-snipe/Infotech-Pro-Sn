import React, { useState, ImgHTMLAttributes } from 'react';

export interface OptimizedImageProps {
  src: string;
  alt?: string;
  className?: string;
  fallbackSrc?: string;
  [x: string]: any;
}

export default function OptimizedImage({ 
  className = '', 
  alt = '', 
  src,
  fallbackSrc,
  ...props 
}: OptimizedImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState(false);

  return (
    <img
      src={error && fallbackSrc ? fallbackSrc : src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={`transition-opacity duration-500 ease-in-out ${isLoaded ? 'opacity-100' : 'opacity-0'} ${className}`}
      onLoad={() => setIsLoaded(true)}
      onError={() => {
        setError(true);
        setIsLoaded(true);
      }}
      {...props}
    />
  );
}
