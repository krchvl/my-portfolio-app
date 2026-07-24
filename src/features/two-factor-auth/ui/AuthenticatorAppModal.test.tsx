import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLang } from '@/shared/lib/localization';
import { AuthenticatorAppModal } from './AuthenticatorAppModal';

const mockNotify = vi.fn();
const mockNotifyError = vi.fn();

const defaultTranslations = {
  lang: 'ru',
  t: {
    settings: {
      security: {
        twoFactorAuth: {
          methods: {
            app: {
              title: 'Приложение аутентификатор',
              fullDescription: 'Отсканируйте QR-код или введите секретный ключ вручную.',
              howItWorks: {
                title: 'Как это работает',
                steps: ['Установите приложение', 'Отсканируйте QR-код', 'Введите код'],
              },
              form: {
                secretKey: { title: 'Секретный ключ' },
                appCode: { title: 'Код из приложения', placeholder: '000000' },
              },
              errors: {
                codeLength: 'Код должен состоять из 6 цифр',
                codeDigits: 'Код должен содержать только цифры',
              },
            },
          },
          notifications: {
            success: 'Приложение успешно привязано',
            error: 'Ошибка привязке',
          },
          reserveCodes: {
            copy: 'Копирование ключа',
          },
        },
      },
    },
    shared: {
      form: {
        cancel: 'Отмена',
        save: 'Сохранить',
        saving: 'Сохранение...',
      },
    },
  },
} as unknown as ReturnType<typeof useLang>;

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
    Copy: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="copy-icon" {...props} />,
    Check: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="check-icon" {...props} />,
    QrCode: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="qr-icon" {...props} />,
    X: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="x-icon" {...props} />,
  };
});

describe('AuthenticatorAppModal', () => {
  const mockOnClose = vi.fn();
  const mockOnBack = vi.fn();
  const mockWriteText = vi.fn();

  beforeEach(() => {
    vi.mocked(useLang).mockReturnValue(defaultTranslations);
    mockWriteText.mockResolvedValue(undefined);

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

  it('renders modal header, instructions, and form controls correctly', () => {
    render(<AuthenticatorAppModal onClose={mockOnClose} onBack={mockOnBack} />);

    expect(screen.getByText('Приложение аутентификатор')).toBeInTheDocument();
    expect(
      screen.getByText('Отсканируйте QR-код или введите секретный ключ вручную.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Как это работает')).toBeInTheDocument();
    expect(screen.getByText('Установите приложение')).toBeInTheDocument();
    expect(screen.getByTestId('qr-icon')).toBeInTheDocument();
    expect(screen.getByDisplayValue('JBSW Y3DE 6K2P H7XR')).toBeInTheDocument();
  });

  it('copies secret key to clipboard and reverts icon after timeout', async () => {
    vi.useFakeTimers();

    render(<AuthenticatorAppModal onClose={mockOnClose} onBack={mockOnBack} />);

    const copyIcon = screen.getByTestId('copy-icon');
    fireEvent.click(copyIcon);

    await act(async () => {
      await Promise.resolve();
    });

    expect(mockWriteText).toHaveBeenCalledWith('JBSW Y3DE 6K2P H7XR');
    expect(screen.getByTestId('check-icon')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(screen.getByTestId('copy-icon')).toBeInTheDocument();
  });

  it('notifies error when copying to clipboard fails', async () => {
    mockWriteText.mockRejectedValueOnce(new Error('Clipboard error'));

    render(<AuthenticatorAppModal onClose={mockOnClose} onBack={mockOnBack} />);

    const copyIcon = screen.getByTestId('copy-icon');
    fireEvent.click(copyIcon);

    await waitFor(() => {
      expect(mockNotifyError).toHaveBeenCalledWith(
        'Копирование ключа',
        'Не удалось скопировать ключ',
      );
    });
  });

  it('calls onBack when cancel button is clicked', async () => {
    const user = userEvent.setup();
    render(<AuthenticatorAppModal onClose={mockOnClose} onBack={mockOnBack} />);

    const cancelButton = screen.getByRole('button', { name: 'Отмена' });
    await user.click(cancelButton);

    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  it('shows validation error when entering an invalid code', async () => {
    const user = userEvent.setup();
    render(<AuthenticatorAppModal onClose={mockOnClose} onBack={mockOnBack} />);

    const codeInput = screen.getByPlaceholderText('000000');
    await user.type(codeInput, '123');

    const saveButton = screen.getByRole('button', { name: 'Сохранить' });
    await user.click(saveButton);

    expect(await screen.findByText('Код должен состоять из 6 цифр')).toBeInTheDocument();
    expect(mockNotify).not.toHaveBeenCalled();
    expect(mockOnClose).not.toHaveBeenCalled();
  });

  it('submits form successfully with valid 6-digit code', async () => {
    const user = userEvent.setup();
    render(<AuthenticatorAppModal onClose={mockOnClose} onBack={mockOnBack} />);

    const codeInput = screen.getByPlaceholderText('000000');
    await user.type(codeInput, '123456');

    const saveButton = screen.getByRole('button', { name: 'Сохранить' });
    await user.click(saveButton);

    await waitFor(() => {
      expect(mockNotify).toHaveBeenCalledWith({
        title: 'Приложение аутентификатор',
        description: 'Приложение успешно привязано',
        category: 'system',
      });
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
  });

  it('shows error notification when submission throws an error', async () => {
    const mockOnCloseError = vi.fn().mockImplementation(() => {
      throw new Error('Submission error');
    });

    const user = userEvent.setup();
    render(<AuthenticatorAppModal onClose={mockOnCloseError} onBack={mockOnBack} />);

    const codeInput = screen.getByPlaceholderText('000000');
    await user.type(codeInput, '123456');

    const saveButton = screen.getByRole('button', { name: 'Сохранить' });
    await user.click(saveButton);

    await waitFor(() => {
      expect(mockNotifyError).toHaveBeenCalledWith('Приложение аутентификатор', 'Ошибка привязке');
    });
  });

  it('uses fallback text when notification translations are missing', async () => {
    vi.mocked(useLang).mockReturnValue({
      lang: 'ru',
      t: {
        settings: {
          security: {
            twoFactorAuth: {
              methods: {
                app: {
                  title: 'Приложение аутентификатор',
                  fullDescription: 'Отсканируйте QR-код или введите секретный ключ вручную.',
                  howItWorks: {
                    title: 'Как это работает',
                    steps: ['Установите приложение', 'Отсканируйте QR-код', 'Введите код'],
                  },
                  form: {
                    secretKey: { title: 'Секретный ключ' },
                    appCode: { title: 'Код из приложения', placeholder: '000000' },
                  },
                  errors: {
                    codeLength: 'Код должен состоять из 6 цифр',
                    codeDigits: 'Код должен содержать только цифры',
                  },
                },
              },
              reserveCodes: {
                copy: 'Копирование ключа',
              },
            },
          },
        },
        shared: {
          form: {
            cancel: 'Отмена',
            save: 'Сохранить',
          },
        },
      } as unknown as ReturnType<typeof useLang>['t'],
    } as unknown as ReturnType<typeof useLang>);

    const user = userEvent.setup();
    render(<AuthenticatorAppModal onClose={mockOnClose} onBack={mockOnBack} />);

    const codeInput = screen.getByPlaceholderText('000000');
    await user.type(codeInput, '123456');

    const saveButton = screen.getByRole('button', { name: 'Сохранить' });
    await user.click(saveButton);

    await waitFor(() => {
      expect(mockNotify).toHaveBeenCalledWith({
        title: 'Приложение аутентификатор',
        description: 'Приложение успешно привязано',
        category: 'system',
      });
    });
  });
});
