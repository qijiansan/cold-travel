import React, { useRef, useState, CSSProperties } from 'react';

interface AnimatedCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverScale?: number;
  hoverShadow?: string;
  staggerDelay?: number;
  interactive?: boolean;
}

/**
 * 带动画的卡片组件
 * - hover: scale + shadow 提升
 * - click: scale 缩小反馈
 * - stagger: 交错入场动画
 * - ripple: 点击涟漪效果
 */
const AnimatedCard: React.FC<AnimatedCardProps> = ({
  children,
  className = '',
  onClick,
  hoverScale = 1.02,
  interactive = true,
  staggerDelay = 0,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([]);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive) return;

    // 涟漪效果
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();

    setRipples((prev) => [...prev, { x, y, id }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 600);

    onClick?.();
  };

  const rippleStyle = (x: number, y: number): CSSProperties => ({
    left: x,
    top: y,
    width: '10px',
    height: '10px',
    position: 'absolute' as const,
  });

  const animStyle = staggerDelay > 0
    ? {
        animation: `staggerFadeIn var(--anim-normal) ease-out both`,
        animationDelay: `${staggerDelay}ms`,
      }
    : undefined;

  const interactiveClasses = interactive
    ? 'interactive-card'
    : '';

  return (
    <div
      ref={cardRef}
      className={`bg-white rounded-xl overflow-hidden shadow-md ${interactiveClasses} ${className}`}
      style={{
        ...animStyle,
        ['--hover-scale' as string]: hoverScale,
        position: 'relative',
        overflow: 'hidden',
      }}
      onClick={handleClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      {/* 涟漪效果 */}
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="ripple-circle"
          style={rippleStyle(ripple.x, ripple.y)}
        />
      ))}
      {children}
    </div>
  );
};

export default AnimatedCard;
