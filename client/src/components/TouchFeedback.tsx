import { useEffect, useRef } from 'react';

interface TouchFeedbackProps {
  onTouch?: () => void;
  hapticType?: 'light' | 'medium' | 'heavy' | 'notification' | 'error' | 'warning' | 'success';
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  rippleColor?: string;
}

export default function TouchFeedback({
  onTouch,
  hapticType = 'light',
  children,
  className = '',
  disabled = false,
  rippleColor = 'rgba(0, 0, 0, 0.1)'
}: TouchFeedbackProps) {
  const rippleRef = useRef<HTMLDivElement>(null);

  // Enhanced haptic feedback with more types
  const triggerHapticFeedback = (type: string) => {
    if (disabled || !('vibrate' in navigator)) return;

    const patterns: Record<string, number | number[]> = {
      light: 10,
      medium: 20,
      heavy: 40,
      notification: [50, 100, 50],
      error: [100, 50, 100, 50, 100],
      warning: [50, 50, 50],
      success: [100]
    };

    try {
      navigator.vibrate(patterns[type] || patterns.light);
    } catch (error) {
      // Silently fail on unsupported devices
    }
  };

  // Create ripple effect on touch
  const createRipple = (event: React.TouchEvent | React.MouseEvent) => {
    if (!rippleRef.current || disabled) return;

    const button = rippleRef.current;
    const rect = button.getBoundingClientRect();
    
    // Get touch/click position relative to button
    const x = 'touches' in event 
      ? event.touches[0]?.clientX - rect.left 
      : event.clientX - rect.left;
    const y = 'touches' in event 
      ? event.touches[0]?.clientY - rect.top 
      : event.clientY - rect.top;

    // Remove existing ripples
    const existingRipples = button.querySelectorAll('.touch-ripple');
    existingRipples.forEach(ripple => ripple.remove());

    // Create new ripple element
    const ripple = document.createElement('div');
    ripple.className = 'touch-ripple';
    ripple.style.cssText = `
      position: absolute;
      border-radius: 50%;
      background: ${rippleColor};
      pointer-events: none;
      transform: scale(0);
      animation: rippleAnimation 0.6s linear;
      left: ${x - 10}px;
      top: ${y - 10}px;
      width: 20px;
      height: 20px;
    `;

    // Add ripple animation keyframes if not already present
    if (!document.getElementById('ripple-keyframes')) {
      const style = document.createElement('style');
      style.id = 'ripple-keyframes';
      style.textContent = `
        @keyframes rippleAnimation {
          to {
            transform: scale(4);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }

    button.appendChild(ripple);

    // Clean up ripple after animation
    setTimeout(() => {
      if (ripple.parentNode) {
        ripple.parentNode.removeChild(ripple);
      }
    }, 600);
  };

  const handleTouchStart = (event: React.TouchEvent) => {
    if (disabled) return;
    
    triggerHapticFeedback(hapticType);
    createRipple(event);
    onTouch?.();
  };

  const handleMouseDown = (event: React.MouseEvent) => {
    if (disabled || 'ontouchstart' in window) return; // Skip on touch devices
    
    createRipple(event);
    onTouch?.();
  };

  return (
    <div
      ref={rippleRef}
      className={`relative overflow-hidden ${className} ${
        disabled ? 'opacity-50 pointer-events-none' : 'cursor-pointer'
      }`}
      onTouchStart={handleTouchStart}
      onMouseDown={handleMouseDown}
      style={{
        WebkitTapHighlightColor: 'transparent',
        touchAction: 'manipulation',
      }}
      data-testid="touch-feedback-wrapper"
    >
      {children}
    </div>
  );
}