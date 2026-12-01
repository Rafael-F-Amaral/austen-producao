import { useEffect } from 'react';

export function useBodyScrollLock(isLocked: boolean): void {
  useEffect(() => {
    if (!isLocked) return;

    const viewport = document.getElementById('dashboard-viewport');
    const mobileView = document.getElementById('terminal-mobile-view');

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    if (viewport) viewport.style.overflow = 'hidden';
    if (mobileView) mobileView.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      if (viewport) viewport.style.overflow = '';
      if (mobileView) mobileView.style.overflow = '';
    };
  }, [isLocked]);
}
