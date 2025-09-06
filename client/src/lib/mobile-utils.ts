// Mobile utility functions for enhanced mobile experience

// Detect device type and capabilities
export function getDeviceInfo() {
  const ua = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua);
  const isAndroid = /Android/.test(ua);
  const isMobile = /Mobi|Android/i.test(ua);
  const isTablet = /iPad/.test(ua) || (isAndroid && !/Mobile/.test(ua));
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
  
  return {
    isIOS,
    isAndroid,
    isMobile,
    isTablet,
    isStandalone,
    hasNotch: isIOS && window.screen.height >= 812, // iPhone X and newer
    supportsVibration: 'vibrate' in navigator,
    supportsWakeLock: 'wakeLock' in navigator,
    supportsTouchPressure: 'TouchEvent' in window && 'force' in TouchEvent.prototype,
  };
}

// Screen orientation utilities
export function getScreenOrientation() {
  if (screen.orientation) {
    return {
      type: screen.orientation.type,
      angle: screen.orientation.angle,
      isLandscape: screen.orientation.type.includes('landscape'),
      isPortrait: screen.orientation.type.includes('portrait')
    };
  }
  
  // Fallback for older browsers
  const angle = (window.orientation as number) || 0;
  const isLandscape = Math.abs(angle) === 90;
  
  return {
    type: isLandscape ? 'landscape-primary' : 'portrait-primary',
    angle,
    isLandscape,
    isPortrait: !isLandscape
  };
}

// Viewport utilities
export function getViewportInfo() {
  const vw = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
  const vh = Math.max(document.documentElement.clientHeight || 0, window.innerHeight || 0);
  const { isLandscape } = getScreenOrientation();
  
  return {
    width: vw,
    height: vh,
    isLandscape,
    isNarrow: vw < 640,
    isCompact: vh < 600,
    aspectRatio: vw / vh,
    safeAreaInsets: {
      top: parseInt(getComputedStyle(document.documentElement).getPropertyValue('env(safe-area-inset-top)')) || 0,
      right: parseInt(getComputedStyle(document.documentElement).getPropertyValue('env(safe-area-inset-right)')) || 0,
      bottom: parseInt(getComputedStyle(document.documentElement).getPropertyValue('env(safe-area-inset-bottom)')) || 0,
      left: parseInt(getComputedStyle(document.documentElement).getPropertyValue('env(safe-area-inset-left)')) || 0,
    }
  };
}

// Performance utilities
export function isLowEndDevice(): boolean {
  // Check for indicators of low-end devices
  const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
  const deviceMemory = (navigator as any).deviceMemory;
  const hardwareConcurrency = navigator.hardwareConcurrency;
  
  // Low-end indicators
  const hasSlowConnection = connection && (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g');
  const hasLowMemory = deviceMemory && deviceMemory <= 2; // 2GB or less
  const hasFewCores = hardwareConcurrency && hardwareConcurrency <= 2; // 2 cores or less
  const hasLowDPR = window.devicePixelRatio <= 1.5;
  
  return hasSlowConnection || hasLowMemory || hasFewCores || hasLowDPR;
}

// Wake lock utilities for emergency mode
export class WakeLockManager {
  private wakeLock: any = null;
  
  async requestWakeLock(): Promise<boolean> {
    if (!('wakeLock' in navigator)) {
      return false;
    }
    
    try {
      this.wakeLock = await (navigator as any).wakeLock.request('screen');
      return true;
    } catch (error) {
      console.error('Wake lock request failed:', error);
      return false;
    }
  }
  
  async releaseWakeLock(): Promise<void> {
    if (this.wakeLock) {
      try {
        await this.wakeLock.release();
        this.wakeLock = null;
      } catch (error) {
        console.error('Wake lock release failed:', error);
      }
    }
  }
  
  isActive(): boolean {
    return this.wakeLock && !this.wakeLock.released;
  }
}

// Touch utilities
export function preventZoom() {
  // Prevent pinch zoom on touch devices
  document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('gesturechange', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('gestureend', (e) => e.preventDefault(), { passive: false });
}

export function addTouchFriendlyFocus() {
  // Ensure touch interactions are properly handled for accessibility
  document.addEventListener('touchend', (e) => {
    const target = e.target as HTMLElement;
    if (target.matches('button, [role="button"], input, textarea, select')) {
      target.focus();
    }
  });
}

// Network-aware loading
export function shouldReduceAnimations(): boolean {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isLowEnd = isLowEndDevice();
  const { isLandscape, height } = getViewportInfo();
  const isCompactLandscape = isLandscape && height < 500;
  
  return prefersReducedMotion || isLowEnd || isCompactLandscape;
}

// Auto-adjust font sizes for better readability
export function getOptimalFontSize(baseSize: number): number {
  const { width, height } = getViewportInfo();
  const deviceInfo = getDeviceInfo();
  
  // Increase font size on very small screens
  if (width < 360) {
    return Math.max(baseSize * 1.1, 16); // Never go below 16px to prevent zoom on iOS
  }
  
  // Adjust for tablet in landscape
  if (deviceInfo.isTablet && width > height) {
    return baseSize * 0.9;
  }
  
  return Math.max(baseSize, 16);
}

// Initialize mobile optimizations
export function initializeMobileOptimizations() {
  const deviceInfo = getDeviceInfo();
  
  // Prevent zoom on iOS
  if (deviceInfo.isIOS) {
    preventZoom();
  }
  
  // Add touch-friendly focus
  addTouchFriendlyFocus();
  
  // Set mobile-specific CSS classes
  document.documentElement.classList.toggle('is-mobile', deviceInfo.isMobile);
  document.documentElement.classList.toggle('is-ios', deviceInfo.isIOS);
  document.documentElement.classList.toggle('is-android', deviceInfo.isAndroid);
  document.documentElement.classList.toggle('is-standalone', deviceInfo.isStandalone);
  document.documentElement.classList.toggle('has-notch', deviceInfo.hasNotch);
  document.documentElement.classList.toggle('low-end-device', isLowEndDevice());
  document.documentElement.classList.toggle('reduce-animations', shouldReduceAnimations());
  
  // Handle orientation changes
  window.addEventListener('orientationchange', () => {
    setTimeout(() => {
      const orientation = getScreenOrientation();
      document.documentElement.classList.toggle('is-landscape', orientation.isLandscape);
      document.documentElement.classList.toggle('is-portrait', orientation.isPortrait);
      
      // Trigger resize event for components that need to know
      window.dispatchEvent(new Event('resize'));
    }, 100); // Small delay to ensure orientation change is complete
  });
}

// Export singleton wake lock manager
export const wakeLockManager = new WakeLockManager();