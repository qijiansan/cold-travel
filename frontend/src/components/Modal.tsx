import React, { useEffect, useRef, useState } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'full';
  closeOnOverlay?: boolean;
}

/**
 * 带动画的模态框组件
 * - 入场: backdrop fade + content scale
 * - 退出: content scale down + backdrop fade
 * - ESC 关闭 / 点击遮罩关闭
 * - 锁定 body 滚动
 */
const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  children,
  className = '',
  size = 'md',
  closeOnOverlay = true,
}) => {
  const [visible, setVisible] = useState(isOpen);
  const [animating, setAnimating] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setVisible(true);
      // 触发进入动画
      requestAnimationFrame(() => {
        setAnimating(true);
      });
      // 锁定 body 滚动
      document.body.style.overflow = 'hidden';
      // 底部安全区域
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
    } else if (visible) {
      // 触发退出动画
      setAnimating(false);
      setTimeout(() => {
        setVisible(false);
        // 恢复 body 滚动
        document.body.style.overflow = '';
        document.body.style.position = '';
        document.body.style.width = '';
      }, 300);
    }
  }, [isOpen, visible]);

  // ESC 关闭
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (closeOnOverlay && e.target === overlayRef.current) {
      onClose();
    }
  };

  if (!visible) return null;

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    full: 'max-w-full mx-0 rounded-none max-h-full',
  };

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center safe-bottom"
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
        animation: animating ? 'fadeIn 0.3s ease-out' : 'fadeIn 0.3s ease-out reverse',
      }}
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`bg-white rounded-2xl shadow-2xl w-full ${sizeClasses[size]} ${className} safe-bottom`}
        style={{
          maxHeight: size === 'full' ? '100vh' : '85vh',
          overflowY: 'auto',
          animation: animating
            ? 'scaleIn 0.3s ease-out, slideUp 0.3s ease-out'
            : 'scaleIn 0.2s ease-out reverse, slideUp 0.2s ease-out reverse',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
};

export default Modal;
