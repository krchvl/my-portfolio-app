import { useAddNotificationMutation } from '../api/notificationApi';
import { addToast } from '../model/toastSlice';
import type { NotificationCategory } from '../model/types';
import { useAppDispatch } from '@/app/store';

interface NotifyPayload {
  title: string;
  description: string;
  category: NotificationCategory;
  assetId?: string;
}

export const useNotify = () => {
  const dispatch = useAppDispatch();
  const [triggerAddNotification] = useAddNotificationMutation();

  const notify = async ({ title, description, category, assetId }: NotifyPayload) => {
    const notificationId = `nt-${Date.now()}`;

    await triggerAddNotification({
      id: notificationId,
      title,
      description,
      category,
      assetId,
    }).unwrap();

    dispatch(
      addToast({
        id: notificationId,
        title,
        description,
        type: 'success',
      }),
    );
  };

  const notifyError = (title: string, description: string) => {
    dispatch(
      addToast({
        title,
        description,
        type: 'error',
        duration: 5000,
      }),
    );
  };

  return { notify, notifyError };
};
