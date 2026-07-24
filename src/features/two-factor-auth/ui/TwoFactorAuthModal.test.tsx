import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TwoFactorAuthModal } from './TwoFactorAuthModal';

const mockNotify = vi.fn();

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({
    t: {
      shared: {
        form: {
          cancel: 'Отмена',
          save: 'Сохранить',
          saving: 'Сохранение...',
        },
      },
      settings: {
        security: {
          twoFactorAuth: {
            title: 'Двухфакторная аутентификация',
            fullDescription: 'Защитите свой аккаунт дополнительным уровнем безопасности.',
            status: {
              on: {
                title: '2FA включена',
                smallDescription: 'Ваш аккаунт защищен',
                toggle: 'Отключить',
              },
              off: {
                title: '2FA отключена',
                smallDescription: 'Ваш аккаунт уязвим',
                toggle: 'Включить',
              },
            },
            methods: {
              title: 'Способы аутентификации',
              app: {
                title: 'Приложение аутентификатор',
                recommend: 'Рекомендуется',
                smallDescription: 'Google Authenticator, 1Password и др.',
              },
              smsCode: {
                title: 'SMS-код',
                smallDescription: 'Коды в СМС-сообщениях',
              },
            },
            reserveCodes: {
              title: 'Резервные коды',
              smallDescription: 'Для входа, если нет доступа к телефону',
              watch: 'Посмотреть коды',
            },
          },
        },
      },
    },
  }),
}));

vi.mock('@/entities/notification', () => ({
  useNotify: () => ({
    notify: mockNotify,
  }),
}));

vi.mock('./AuthenticatorAppModal', () => ({
  AuthenticatorAppModal: ({ onBack }: { onBack: () => void }) => (
    <div>
      <span>Экран приложения аутентификатора</span>
      <button onClick={onBack}>Назад в главное меню</button>
    </div>
  ),
}));

vi.mock('./SmsCodesModal', () => ({
  SmsCodesModal: ({ onBack }: { onBack: () => void }) => (
    <div>
      <span>Экран SMS-кодов</span>
      <button onClick={onBack}>Назад в главное меню</button>
    </div>
  ),
}));

vi.mock('./RecoveryCodesModal', () => ({
  RecoveryCodesModal: ({ onBack }: { onBack: () => void }) => (
    <div>
      <span>Экран резервных кодов</span>
      <button onClick={onBack}>Назад в главное меню</button>
    </div>
  ),
}));

vi.mock('lucide-react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('lucide-react')>();
  return {
    ...actual,
    Shield: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="shield-icon" {...props} />,
    Smartphone: (props: React.SVGProps<SVGSVGElement>) => (
      <svg data-testid="smartphone-icon" {...props} />
    ),
    SmartphoneNfc: (props: React.SVGProps<SVGSVGElement>) => (
      <svg data-testid="smartphone-nfc-icon" {...props} />
    ),
    ChevronRight: (props: React.SVGProps<SVGSVGElement>) => (
      <svg data-testid="chevron-right-icon" {...props} />
    ),
    X: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="x-icon" {...props} />,
  };
});

describe('TwoFactorAuthModal', () => {
  const mockOnClose = vi.fn();

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders main screen with enabled 2FA status, methods and backup section', () => {
    render(<TwoFactorAuthModal onClose={mockOnClose} />);

    expect(screen.getByText('Двухфакторная аутентификация')).toBeInTheDocument();
    expect(screen.getByText('2FA включена')).toBeInTheDocument();
    expect(screen.getByText('Ваш аккаунт защищен')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Отключить' })).toBeInTheDocument();

    expect(screen.getByText('Приложение аутентификатор')).toBeInTheDocument();
    expect(screen.getByText('Рекомендуется')).toBeInTheDocument();
    expect(screen.getByText('SMS-код')).toBeInTheDocument();
    expect(screen.getByText('Резервные коды')).toBeInTheDocument();
  });

  it('toggles 2FA status and sends notification', async () => {
    const user = userEvent.setup();
    render(<TwoFactorAuthModal onClose={mockOnClose} />);

    const toggleButton = screen.getByRole('button', { name: 'Отключить' });
    await user.click(toggleButton);

    expect(screen.getByText('2FA отключена')).toBeInTheDocument();
    expect(screen.getByText('Ваш аккаунт уязвим')).toBeInTheDocument();
    expect(mockNotify).toHaveBeenCalledWith({
      title: 'Двухфакторная аутентификация',
      description: '2FA отключена',
      category: 'system',
    });

    const enableButton = screen.getByRole('button', { name: 'Включить' });
    await user.click(enableButton);

    expect(screen.getByText('2FA включена')).toBeInTheDocument();
    expect(mockNotify).toHaveBeenCalledWith({
      title: 'Двухфакторная аутентификация',
      description: '2FA включена',
      category: 'system',
    });
  });

  it('navigates to AuthenticatorAppModal and returns back', async () => {
    render(<TwoFactorAuthModal onClose={mockOnClose} />);

    const appMethodOption = screen.getByText('Приложение аутентификатор');
    fireEvent.click(appMethodOption);

    expect(screen.getByText('Экран приложения аутентификатора')).toBeInTheDocument();

    const backButton = screen.getByRole('button', { name: 'Назад в главное меню' });
    fireEvent.click(backButton);

    expect(screen.getByText('2FA включена')).toBeInTheDocument();
  });

  it('navigates to SmsCodesModal and returns back', async () => {
    render(<TwoFactorAuthModal onClose={mockOnClose} />);

    const smsMethodOption = screen.getByText('SMS-код');
    fireEvent.click(smsMethodOption);

    expect(screen.getByText('Экран SMS-кодов')).toBeInTheDocument();

    const backButton = screen.getByRole('button', { name: 'Назад в главное меню' });
    fireEvent.click(backButton);

    expect(screen.getByText('2FA включена')).toBeInTheDocument();
  });

  it('navigates to RecoveryCodesModal and returns back', async () => {
    const user = userEvent.setup();
    render(<TwoFactorAuthModal onClose={mockOnClose} />);

    const watchCodesButton = screen.getByRole('button', { name: 'Посмотреть коды' });
    await user.click(watchCodesButton);

    expect(screen.getByText('Экран резервных кодов')).toBeInTheDocument();

    const backButton = screen.getByRole('button', { name: 'Назад в главное меню' });
    await user.click(backButton);

    expect(screen.getByText('2FA включена')).toBeInTheDocument();
  });
});
