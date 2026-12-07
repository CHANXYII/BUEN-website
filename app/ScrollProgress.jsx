'use client';
// Header scroll effects, as on the main site: the crimson line under the header grows with how far down the page you
// are, and the header darkens once you scroll.
import { useEffect, useRef } from 'react';

export default function ScrollProgress() {
  const bar = useRef(null);
  useEffect(() => {
    const header = bar.current?.closest('.lb-bar');
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      header?.classList.toggle('scrolled', scrollY > 20);
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => removeEventListener('scroll', onScroll);
  }, []);
  return <span ref={bar} className="progress" aria-hidden="true" />;
}
