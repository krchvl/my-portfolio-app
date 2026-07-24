import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLang } from '@/shared/lib/localization';
import { RecoveryCodesModal } from './RecoveryCodesModal';

const mockNotify = vi.fn();
const mockNotifyError = vi.fn();

const defaultTranslations = {
  lang: 'ru',
  t: {
    settings: {
      security: {
        twoFactorAuth: {
          reserveCodes: {
            title: 'Резервные коды',
            fullDescription: 'Сохраните эти коды в надежном месте.',
            danger: 'Каждый код можно использовать только один раз.',
            copy: 'Скопировать коды',
            copied: 'Скопировано',
            notifications: {
              success: 'Коды скопированы в буфер обмена',
            },
          },
        },
      },
    },
    shared: {
      form: {
        cancel: 'Отмена',
      },
    },
  },
};

vi.mock('@/shared/lib/localization', () => ({
  useLang: vi.fn(() => defaultTranslations),
}));

vi.mock('@/entities/notification', () => ({
  useNotify: () => ({
    notify: mockNotify,
    notifyError: mockNotifyError,
  }),
}));

vi.mock('lucide-react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('lucide-react')>();
  return {
    ...actual,
    Shield: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="shield-icon" {...props} />,
    X: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="x-icon" {...props} />,
  };
});

describe('RecoveryCodesModal', () => {
  const mockOnClose = vi.fn();
  const mockOnBack = vi.fn();
  const mockWriteText = vi.fn();

  beforeEach(() => {
    mockWriteText.mockResolvedValue(undefined);
    vi.mocked(useLang).mockReturnValue(defaultTranslations as ReturnType<typeof useLang>);

    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: mockWriteText,
      },
      writable: true,
      configurable: true,
    });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    vi.useRealTimers();
  });

  it('renders modal content, list of codes, and warning message correctly', () => {
    render(<RecoveryCodesModal onClose={mockOnClose} onBack={mockOnBack} />);

    expect(screen.getByText('Резервные коды')).toBeInTheDocument();
    expect(screen.getByText('Сохраните эти коды в надежном месте.')).toBeInTheDocument();
    expect(screen.getByText('Каждый код можно использовать только один раз.')).toBeInTheDocument();
    expect(screen.getByTestId('shield-icon')).toBeInTheDocument();

    expect(screen.getByText('9F7K - 3D2L - B8MN')).toBeInTheDocument();
    expect(screen.getByText('V4QJ - 6P2R - L8MK')).toBeInTheDocument();
  });

  it('calls onBack when cancel button is clicked', async () => {
    const user = userEvent.setup();
    render(<RecoveryCodesModal onClose={mockOnClose} onBack={mockOnBack} />);

    const cancelButton = screen.getByRole('button', { name: 'Отмена' });
    await user.click(cancelButton);

    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  it('copies codes to clipboard, notifies user and changes button label', async () => {
    render(<RecoveryCodesModal onClose={mockOnClose} onBack={mockOnBack} />);

    const copyButton = screen.getByRole('button', { name: 'Скопировать коды' });
    fireEvent.click(copyButton);

    await waitFor(() => {
      expect(mockWriteText).toHaveBeenCalledWith(
        expect.stringContaining('9F7K - 3D2L - B8MN\nP7MN - 3K5L - G9RT'),
      );
      expect(mockNotify).toHaveBeenCalledWith({
        title: 'Резервные коды',
        description: 'Коды скопированы в буфер обмена',
        category: 'system',
      });
      expect(screen.getByRole('button', { name: 'Скопировано' })).toBeInTheDocument();
    });
  });

  it('resets copied state back to false after 2000ms', async () => {
    vi.useFakeTimers();

    render(<RecoveryCodesModal onClose={mockOnClose} onBack={mockOnBack} />);

    const copyButton = screen.getByRole('button', { name: 'Скопировать коды' });
    fireEvent.click(copyButton);

    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByRole('button', { name: 'Скопировано' })).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(2000);
    });

    expect(screen.getByRole('button', { name: 'Скопировать коды' })).toBeInTheDocument();
  });

  it('uses fallback text when dictionary translations are missing', async () => {
    vi.mocked(useLang).mockReturnValueOnce({
      lang: 'ru',
      t: {
        settings: {
          security: {
            twoFactorAuth: {
              reserveCodes: {
                title: 'Резервные коды',
                fullDescription: 'Описание',
                danger: 'Предупреждение',
              },
            },
          },
        },
        shared: {
          form: {
            cancel: 'Отмена',
          },
        },
      } as unknown as ReturnType<typeof useLang>['t'],
    } as ReturnType<typeof useLang>);

    render(<RecoveryCodesModal onClose={mockOnClose} onBack={mockOnBack} />);

    const copyButton = screen.getByRole('button', { name: 'Скопировать коды' });
    fireEvent.click(copyButton);

    await waitFor(() => {
      expect(mockNotify).toHaveBeenCalledWith({
        title: 'Резервные коды',
        description: 'Коды скопированы в буфер обмена',
        category: 'system',
      });
      expect(screen.getByRole('button', { name: 'Скопировано' })).toBeInTheDocument();
    });
  });

  it('shows error notification when copying to clipboard fails', async () => {
    mockWriteText.mockRejectedValueOnce(new Error('Clipboard error'));

    render(<RecoveryCodesModal onClose={mockOnClose} onBack={mockOnBack} />);

    const copyButton = screen.getByRole('button', { name: 'Скопировать коды' });
    fireEvent.click(copyButton);

    await waitFor(() => {
      expect(mockNotifyError).toHaveBeenCalledWith(
        'Скопировать коды',
        'Не удалось скопировать резервные коды',
      );
    });
  });
});
