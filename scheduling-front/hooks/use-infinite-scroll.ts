'use client';

import { useEffect, useRef, useState } from 'react';

interface Options {
  hasMore: boolean;
  loading: boolean;
  onLoadMore: () => void;
  rootMargin: string;
  waitForScroll?: boolean;
}

export function useInfiniteScroll({ hasMore, loading, onLoadMore, rootMargin, waitForScroll = false }: Options) {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const loadRef = useRef(onLoadMore);
  loadRef.current = onLoadMore;

  useEffect(() => {
    if (!hasMore || loading) return;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    let observer: IntersectionObserver | null = null;
    const start = () => {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) loadRef.current();
        },
        { rootMargin },
      );
      observer.observe(node);
      window.removeEventListener('scroll', start);
    };

    if (!waitForScroll || window.scrollY > 0) start();
    else window.addEventListener('scroll', start, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', start);
    };
  }, [node, hasMore, loading, rootMargin, waitForScroll]);

  return setNode;
}
