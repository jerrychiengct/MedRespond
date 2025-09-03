import { useEffect, useCallback } from 'react';

export function usePerformanceOptimization() {
  useEffect(() => {
    // Optimize scrolling performance
    const optimizeScrolling = () => {
      document.body.style.setProperty('scroll-behavior', 'auto');
      document.documentElement.style.setProperty('scroll-behavior', 'auto');
      
      // Disable smooth scrolling on low-end devices
      const isLowEndDevice = navigator.hardwareConcurrency <= 2 || 
                           (navigator as any).deviceMemory <= 2;
      
      if (isLowEndDevice) {
        document.body.classList.add('reduced-motion');
      }
    };

    // Optimize touch responsiveness
    const optimizeTouch = () => {
      // Disable 300ms click delay on mobile
      const viewport = document.querySelector('meta[name="viewport"]');
      if (viewport) {
        viewport.setAttribute('content', 
          'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, shrink-to-fit=no'
        );
      }
      
      // Optimize touch actions
      document.body.style.touchAction = 'manipulation';
    };

    // Optimize animations based on device capabilities
    const optimizeAnimations = () => {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const isLowEndDevice = navigator.hardwareConcurrency <= 2;
      
      if (prefersReducedMotion || isLowEndDevice) {
        document.documentElement.style.setProperty('--animation-duration', '0ms');
        document.documentElement.style.setProperty('--transition-duration', '0ms');
      }
    };

    // Optimize images and media
    const optimizeMedia = () => {
      // Lazy load images that are not in viewport
      const images = document.querySelectorAll('img');
      images.forEach(img => {
        if (!img.loading) {
          img.loading = 'lazy';
        }
      });
    };

    // CPU and memory optimization
    const optimizePerformance = () => {
      // Throttle resize events
      let resizeTimeout: NodeJS.Timeout;
      const handleResize = () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
          // Handle resize logic here if needed
        }, 150);
      };
      
      window.addEventListener('resize', handleResize, { passive: true });
      
      return () => {
        window.removeEventListener('resize', handleResize);
        clearTimeout(resizeTimeout);
      };
    };

    // Apply all optimizations
    optimizeScrolling();
    optimizeTouch();
    optimizeAnimations();
    optimizeMedia();
    const cleanupPerformance = optimizePerformance();

    return cleanupPerformance;
  }, []);

  // Debounce function for expensive operations
  const debounce = useCallback((func: Function, delay: number) => {
    let timeoutId: NodeJS.Timeout;
    return (...args: any[]) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(null, args), delay);
    };
  }, []);

  // Throttle function for frequent events
  const throttle = useCallback((func: Function, delay: number) => {
    let inThrottle: boolean;
    return (...args: any[]) => {
      if (!inThrottle) {
        func.apply(null, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, delay);
      }
    };
  }, []);

  return { debounce, throttle };
}