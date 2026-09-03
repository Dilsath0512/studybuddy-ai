/**
 * components/RouteProgressBar.js
 * Glowing top navigation progress bar that animates during route transitions.
 */

'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export default function RouteProgressBar() {
  const pathname = usePathname();
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    setAnimating(true);
    const timer = setTimeout(() => setAnimating(false), 550);
    return () => clearTimeout(timer);
  }, [pathname]);

  if (!animating) return null;

  return <div className="route-progress-bar" />;
}
