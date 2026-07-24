import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { ToastContainer } from './ToastContainer';

const mockDispatch = vi.hoisted(() => vi.fn());
const mockUpdateNotification = vi.hoisted(() => vi.fn());

let mockToasts: Array<{
  id?: string;
  title: string;
  description?: string;
  duration?: number;
  type?: 'success' | 'error';
}> = [];

vi.mock('@/app/store', () => ({
  useAppDispatch: () => mockDispatch,
  useAppSelector: (selector: (state: unknown) => unknown) =>
    selector({
      toast: {
        toasts: mockToasts,
      },
    }),
}));

vi.mock('../model/toastSlice', () => ({
  removeToast: (id: string) => ({ type: 'toast/removeToast', payload: id }),
}));

vi.mock('../api/notificationApi', () => ({
  useUpdateNotificationMutation: () => [mockUpdateNotification],
}));

describe('ToastContainer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockToasts = [];
  });

  afterEach(() => {
    cleanup();
  });

  it('should render list of toasts from store', () => {
    mockToasts = [
      {
        id: 'toast-1',
        title: 'Success Title',
        description: 'Success Description',
        type: 'success',
      },
    ];

    render(<ToastContainer />);

    expect(screen.getByText('Success Title')).toBeInTheDocument();
    expect(screen.getByText('Success Description')).toBeInTheDocument();
  });

  it('should apply error styles when type is error', () => {
    mockToasts = [
      {
        id: 'toast-1',
        title: 'Error Title',
        description: 'Error Description',
        type: 'error',
      },
    ];

    render(<ToastContainer />);

    const titleElement = screen.getByText('Error Title');
    expect(titleElement).toHaveClass('text-danger');
  });

  it('should call updateNotification and removeToast after duration when type is success', () => {
    vi.useFakeTimers();

    mockToasts = [
      {
        id: 'toast-success',
        title: 'Success Toast',
        type: 'success',
        duration: 4000,
      },
    ];

    render(<ToastContainer />);

    act(() => {
      vi.advanceTimersByTime(4000);
    });

    expect(mockUpdateNotification).toHaveBeenCalledWith({ id: 'toast-success', isRead: true });
    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'toast/removeToast',
      payload: 'toast-success',
    });

    vi.useRealTimers();
  });

  it('should removeToast but not call updateNotification after duration when type is error', () => {
    vi.useFakeTimers();

    mockToasts = [
      {
        id: 'toast-error',
        title: 'Error Toast',
        type: 'error',
        duration: 3000,
      },
    ];

    render(<ToastContainer />);

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(mockUpdateNotification).not.toHaveBeenCalled();
    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'toast/removeToast',
      payload: 'toast-error',
    });

    vi.useRealTimers();
  });

  it('should dispatch removeToast on close button click', () => {
    mockToasts = [
      {
        id: 'toast-1',
        title: 'Toast to close',
        type: 'success',
      },
    ];

    render(<ToastContainer />);

    const closeButton = screen.getByRole('button', { name: '✕' });
    fireEvent.click(closeButton);

    expect(mockDispatch).toHaveBeenCalledWith({ type: 'toast/removeToast', payload: 'toast-1' });
  });

  it('should clear timer on unmount', () => {
    vi.useFakeTimers();

    mockToasts = [
      {
        id: 'toast-1',
        title: 'Unmount test',
        type: 'success',
        duration: 4000,
      },
    ];

    const { unmount } = render(<ToastContainer />);
    unmount();

    act(() => {
      vi.advanceTimersByTime(4000);
    });

    expect(mockDispatch).not.toHaveBeenCalled();

    vi.useRealTimers();
  });

  it('should handle fallback when id is undefined on timeout and click', () => {
    vi.useFakeTimers();

    mockToasts = [
      {
        id: undefined,
        title: 'No ID Toast',
        type: 'success',
        duration: 1000,
      },
    ];

    render(<ToastContainer />);

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'toast/removeToast',
      payload: '',
    });

    const closeButton = screen.getByRole('button', { name: '✕' });
    fireEvent.click(closeButton);

    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'toast/removeToast',
      payload: '',
    });

    vi.useRealTimers();
  });

  it('should return null if window is undefined', () => {
    vi.stubGlobal('window', undefined);

    const result = ToastContainer();

    expect(result).toBeNull();
  });
});
