import { useEffect, useRef, useState } from 'react';

interface SwipeGestureConfig {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  threshold?: number; // Minimum distance for swipe
  velocity?: number;  // Minimum velocity for swipe
  preventScroll?: boolean;
}

export function useSwipeGestures(config: SwipeGestureConfig) {
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const [isSwipeActive, setIsSwipeActive] = useState(false);
  
  const threshold = config.threshold || 50;
  const velocityThreshold = config.velocity || 0.3;
  
  const handleTouchStart = (e: TouchEvent) => {
    const touch = e.touches[0];
    if (touch) {
      touchStartRef.current = {
        x: touch.clientX,
        y: touch.clientY,
        time: Date.now()
      };
      setIsSwipeActive(true);
    }
  };
  
  const handleTouchMove = (e: TouchEvent) => {
    if (!touchStartRef.current) return;
    
    if (config.preventScroll) {
      const touch = e.touches[0];
      const deltaX = Math.abs(touch.clientX - touchStartRef.current.x);
      const deltaY = Math.abs(touch.clientY - touchStartRef.current.y);
      
      // Prevent scroll if horizontal swipe is more prominent
      if (deltaX > deltaY) {
        e.preventDefault();
      }
    }
  };
  
  const handleTouchEnd = (e: TouchEvent) => {
    if (!touchStartRef.current) return;
    
    const touch = e.changedTouches[0];
    const startPos = touchStartRef.current;
    
    const deltaX = touch.clientX - startPos.x;
    const deltaY = touch.clientY - startPos.y;
    const deltaTime = Date.now() - startPos.time;
    
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);
    
    // Calculate velocity (pixels per ms)
    const velocityX = absX / deltaTime;
    const velocityY = absY / deltaTime;
    
    // Determine if it's a valid swipe
    const isValidSwipe = (absX >= threshold || absY >= threshold) &&
                        (velocityX >= velocityThreshold || velocityY >= velocityThreshold);
    
    if (isValidSwipe) {
      // Determine swipe direction (prioritize the axis with greater movement)
      if (absX > absY) {
        // Horizontal swipe
        if (deltaX > 0 && config.onSwipeRight) {
          config.onSwipeRight();
        } else if (deltaX < 0 && config.onSwipeLeft) {
          config.onSwipeLeft();
        }
      } else {
        // Vertical swipe
        if (deltaY > 0 && config.onSwipeDown) {
          config.onSwipeDown();
        } else if (deltaY < 0 && config.onSwipeUp) {
          config.onSwipeUp();
        }
      }
    }
    
    touchStartRef.current = null;
    setIsSwipeActive(false);
  };
  
  return {
    isSwipeActive,
    swipeHandlers: {
      onTouchStart: (e: React.TouchEvent) => handleTouchStart(e.nativeEvent),
      onTouchMove: (e: React.TouchEvent) => handleTouchMove(e.nativeEvent),
      onTouchEnd: (e: React.TouchEvent) => handleTouchEnd(e.nativeEvent),
    }
  };
}

// Hook for tab swiping specifically
export function useTabSwipe(tabs: string[], activeTab: string, onTabChange: (tab: string) => void) {
  const swipeConfig = {
    onSwipeLeft: () => {
      const currentIndex = tabs.indexOf(activeTab);
      const nextIndex = Math.min(currentIndex + 1, tabs.length - 1);
      if (nextIndex !== currentIndex) {
        onTabChange(tabs[nextIndex]);
      }
    },
    onSwipeRight: () => {
      const currentIndex = tabs.indexOf(activeTab);
      const prevIndex = Math.max(currentIndex - 1, 0);
      if (prevIndex !== currentIndex) {
        onTabChange(tabs[prevIndex]);
      }
    },
    threshold: 75,
    velocity: 0.2,
    preventScroll: true
  };
  
  return useSwipeGestures(swipeConfig);
}