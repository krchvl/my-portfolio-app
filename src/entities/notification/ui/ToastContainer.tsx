import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { removeToast, type ActiveToast } from '../model/toastSlice';
import cn from '@/shared/lib/clsx';
import { useUpdateNotificationMutation } from '../api/notificationApi';

const ToastItem = ({ id, title, description, duration = 4000, type }: ActiveToast) => {
  const dispatch = useAppDispatch();
  const [updateNotification] = useUpdateNotificationMutation();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (type === 'success' && id) {
        updateNotification({ id, isRead: true });
      }

      dispatch(removeToast(id ?? ''));
    }, duration);

    return () => clearTimeout(timer);
  }, [id, duration, type, dispatch, updateNotification]);

  const handleCloseClick = () => {
    dispatch(removeToast(id ?? ''));
  };

  return (
    <div
      className={cn(
        'rounded-ui pointer-events-auto z-100 flex w-80 flex-col gap-1 border p-4 shadow-xl backdrop-blur-md transition-all duration-300',
        'animate-in slide-in-from-top-4 fade-in',
        type === 'error'
          ? 'bg-status-danger-muted border-danger'
          : 'bg-status-success-muted border-border',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <h5 className={cn('text-body font-semibold', type === 'error' && 'text-danger')}>
          {title}
        </h5>
        <button
          onClick={handleCloseClick}
          className="text-caption hover:text-foreground text-foreground-secondary shrink-0 cursor-pointer transition-colors"
        >
          ✕
        </button>
      </div>
      <p className="text-caption">{description}</p>
    </div>
  );
};

export const ToastContainer = () => {
  const toasts = useAppSelector((state) => state.toast.toasts);

  if (typeof window === 'undefined') return null;

  return createPortal(
    <div className="pointer-events-none fixed top-4 right-4 z-50 flex flex-col gap-3">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} {...toast} />
      ))}
    </div>,
    document.body,
  );
};
