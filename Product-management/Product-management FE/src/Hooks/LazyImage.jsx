import { useState, useEffect, useRef } from 'react';

const useLazyImage = (src) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    if (!src) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const img = new Image();
          img.src = src;
          img.onload = () => {
            setLoaded(true);
            if (imgRef.current) {
              imgRef.current.classList.add('loaded');
            }
          };
          img.onerror = () => setError(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '50px' }
    );

    if (imgRef.current) observer.observe(imgRef.current);

    return () => observer.disconnect();
  }, [src]);

  return { imgRef, loaded, error };
};

export default useLazyImage;