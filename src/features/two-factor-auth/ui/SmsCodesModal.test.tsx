import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLang } from '@/shared/lib/localization';
import { SmsCodesModal } from './SmsCodesModal';

const mockNotify = vi.fn();
const mockNotifyError = vi.fn();

const defaultTranslations = {
  lang: 'ru',
  t: {
    settings: {
      security: {
        twoFactorAuth: {
          title: 'Двухфакторная аутентификация',
          methods: {
            smsCode: {
              title: 'SMS-код',
              fullDescription: 'Получайте одноразовые коды по SMS.',
              howItWorks: {
                title: 'Как это работает',
                steps: ['Введите номер телефона', 'Введите полученный код'],
              },
              form: {
                phoneNumber: { title: 'Номер телефона' },
                getCode: 'Получить код',
              },
              notifications: {
                sent: 'Код подтверждения отправлен',
                success: 'SMS-аутентификация успешно настроена',
                error: 'Введен неверный код из SMS',
              },
              errors: {
                phoneTooShort: 'Введите корректный номер телефона',
                phoneInvalid: 'Неверный формат номера телефона',
                codeLength: 'Код должен состоять из 6 цифр',
                codeDigits: 'Код должен содержать только цифры',
              },
            },
            app: {
              form: {
                appCode: { title: 'Код из SMS', placeholder: '000000' },
              },
            },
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
    X: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="x-icon" {...props} />,
  };
});

describe('SmsCodesModal', () => {
  const mockOnClose = vi.fn();
  const mockOnBack = vi.fn();

  beforeEach(() => {
    vi.mocked(useLang).mockReturnValue(defaultTranslations);
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders initial state with phone input and get code button', () => {
    render(<SmsCodesModal onClose={mockOnClose} onBack={mockOnBack} />);

    expect(screen.getByText('SMS-код')).toBeInTheDocument();
    expect(screen.getByText('Получайте одноразовые коды по SMS.')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('+7 (999) 123-45-67')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Получить код' })).toBeInTheDocument();
    expect(screen.queryByPlaceholderText('000000')).not.toBeInTheDocument();
  });

  it('calls onBack when cancel button is clicked', async () => {
    const user = userEvent.setup();
    render(<SmsCodesModal onClose={mockOnClose} onBack={mockOnBack} />);

    const cancelButton = screen.getByRole('button', { name: 'Отмена' });
    await user.click(cancelButton);

    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  it('shows validation error when entering an invalid phone number', async () => {
    const user = userEvent.setup();
    render(<SmsCodesModal onClose={mockOnClose} onBack={mockOnBack} />);

    const phoneInput = screen.getByPlaceholderText('+7 (999) 123-45-67');
    await user.type(phoneInput, '123');

    const getCodeButton = screen.getByRole('button', { name: 'Получить код' });
    await user.click(getCodeButton);

    expect(await screen.findByText('Введите корректный номер телефона')).toBeInTheDocument();
    expect(mockNotify).not.toHaveBeenCalled();
  });

  it('sends code when valid phone is entered and reveals SMS code input', async () => {
    const user = userEvent.setup();
    render(<SmsCodesModal onClose={mockOnClose} onBack={mockOnBack} />);

    const phoneInput = screen.getByPlaceholderText('+7 (999) 123-45-67');
    await user.type(phoneInput, '79991234567');

    const getCodeButton = screen.getByRole('button', { name: 'Получить код' });
    await user.click(getCodeButton);

    await waitFor(() => {
      expect(mockNotify).toHaveBeenCalledWith({
        title: 'SMS-код',
        description: 'Код подтверждения отправлен',
        category: 'system',
      });
      expect(screen.getByPlaceholderText('000000')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Сохранить' })).toBeInTheDocument();
      expect(phoneInput).toBeDisabled();
    });
  });

  it('shows validation error for invalid SMS code length', async () => {
    const user = userEvent.setup();
    render(<SmsCodesModal onClose={mockOnClose} onBack={mockOnBack} />);

    const phoneInput = screen.getByPlaceholderText('+7 (999) 123-45-67');
    await user.type(phoneInput, '79991234567');

    const getCodeButton = screen.getByRole('button', { name: 'Получить код' });
    await user.click(getCodeButton);

    const codeInput = await screen.findByPlaceholderText('000000');
    await user.type(codeInput, '123');

    const saveButton = screen.getByRole('button', { name: 'Сохранить' });
    await user.click(saveButton);

    expect(await screen.findByText('Код должен состоять из 6 цифр')).toBeInTheDocument();
  });

  it('submits form successfully with valid 6-digit SMS code', async () => {
    const user = userEvent.setup();
    render(<SmsCodesModal onClose={mockOnClose} onBack={mockOnBack} />);

    const phoneInput = screen.getByPlaceholderText('+7 (999) 123-45-67');
    await user.type(phoneInput, '79991234567');

    const getCodeButton = screen.getByRole('button', { name: 'Получить код' });
    await user.click(getCodeButton);

    const codeInput = await screen.findByPlaceholderText('000000');
    await user.type(codeInput, '123456');

    const saveButton = screen.getByRole('button', { name: 'Сохранить' });
    await user.click(saveButton);

    await waitFor(() => {
      expect(mockNotify).toHaveBeenCalledWith({
        title: 'Двухфакторная аутентификация',
        description: 'SMS-аутентификация успешно настроена',
        category: 'system',
      });
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
  });

  it('shows error notification when submission throws an error', async () => {
    const mockOnCloseError = vi.fn().mockImplementation(() => {
      throw new Error('Submit failed');
    });

    const user = userEvent.setup();
    render(<SmsCodesModal onClose={mockOnCloseError} onBack={mockOnBack} />);

    const phoneInput = screen.getByPlaceholderText('+7 (999) 123-45-67');
    await user.type(phoneInput, '79991234567');

    const getCodeButton = screen.getByRole('button', { name: 'Получить код' });
    await user.click(getCodeButton);

    const codeInput = await screen.findByPlaceholderText('000000');
    await user.type(codeInput, '123456');

    const saveButton = screen.getByRole('button', { name: 'Сохранить' });
    await user.click(saveButton);

    await waitFor(() => {
      expect(mockNotifyError).toHaveBeenCalledWith('SMS-код', 'Введен неверный код из SMS');
    });
  });

  it('uses fallback text when notification and form translations are missing', async () => {
    vi.mocked(useLang).mockReturnValue({
      lang: 'ru',
      t: {
        settings: {
          security: {
            twoFactorAuth: {
              title: 'Двухфакторная аутентификация',
              methods: {
                smsCode: {
                  title: 'SMS-код',
                  fullDescription: 'Получайте одноразовые коды по SMS.',
                  howItWorks: {
                    title: 'Как это работает',
                    steps: ['Шаг 1', 'Шаг 2'],
                  },
                  form: {
                    phoneNumber: { title: 'Номер телефона' },
                    getCode: 'Получить код',
                  },
                  errors: {
                    phoneTooShort: 'Введите корректный номер телефона',
                    phoneInvalid: 'Неверный формат номера телефона',
                    codeLength: 'Код должен состоять из 6 цифр',
                    codeDigits: 'Код должен содержать только цифры',
                  },
                },
                app: {
                  form: {
                    appCode: { title: 'Код из SMS', placeholder: '000000' },
                  },
                },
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

    const mockOnCloseError = vi.fn().mockImplementation(() => {
      throw new Error('Submit failed');
    });

    const user = userEvent.setup();
    render(<SmsCodesModal onClose={mockOnCloseError} onBack={mockOnBack} />);

    const phoneInput = screen.getByPlaceholderText('+7 (999) 123-45-67');
    await user.type(phoneInput, '79991234567');

    const getCodeButton = screen.getByRole('button', { name: 'Получить код' });
    await user.click(getCodeButton);

    await waitFor(() => {
      expect(mockNotify).toHaveBeenCalledWith({
        title: 'SMS-код',
        description: 'Код подтверждения отправлен на указанный номер',
        category: 'system',
      });
    });

    const codeInput = await screen.findByPlaceholderText('000000');
    await user.type(codeInput, '123456');

    const saveButton = screen.getByRole('button', { name: 'Сохранить' });
    await user.click(saveButton);

    await waitFor(() => {
      expect(mockNotify).toHaveBeenCalledWith({
        title: 'Двухфакторная аутентификация',
        description: 'SMS-аутентификация успешно настроена',
        category: 'system',
      });
      expect(mockNotifyError).toHaveBeenCalledWith('SMS-код', 'Введен неверный код из SMS');
    });
  });
});
