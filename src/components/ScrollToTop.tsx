import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  const previousPathname = useRef<string>('');
  const scrollAttempts = useRef<number>(0);
  const maxScrollAttempts = 5;

  useEffect(() => {
    // Only scroll to top if the pathname actually changed
    if (pathname !== previousPathname.current) {
      // Reset scroll attempts counter
      scrollAttempts.current = 0;

      // Aggressive scroll reset function
      const forceScrollToTop = () => {
        // Increment attempt counter
        scrollAttempts.current += 1;

        // Multiple scroll methods for maximum compatibility
        window.scrollTo(0, 0);
        window.scrollTo({ top: 0, behavior: 'auto' });
        
        if (document.documentElement) {
          document.documentElement.scrollTop = 0;
        }
        
        if (document.body) {
          document.body.scrollTop = 0;
        }

        // Check if we need to try again
        if (scrollAttempts.current < maxScrollAttempts) {
          setTimeout(forceScrollToTop, 100 * scrollAttempts.current);
        }
      };

      // Initial immediate scroll
      forceScrollToTop();
      
      // Force scroll using requestAnimationFrame (for iOS Safari)
      requestAnimationFrame(forceScrollToTop);
      
      // Update the previous pathname
      previousPathname.current = pathname;
    }
  }, [pathname]);

  return null;
};

export default ScrollToTop;