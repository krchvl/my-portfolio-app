import { forwardRef, type ReactNode, type InputHTMLAttributes } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { OperationFiltersSidebar } from './OperationFiltersSidebar';
import { defaultFilters, type OperationFiltersFormValues } from '../model/filterSchema';

const mockOnClose = vi.hoisted(() => vi.fn());
const mockOnSubmit = vi.hoisted(() => vi.fn());

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({
    t: {
      operations: {
        filtersButton: 'Filters',
        filters: {
          period: {
            title: 'Period',
            today: 'Today',
            yesterday: 'Yesterday',
            week: 'Week',
            month: 'Month',
            quarter: 'Quarter',
            year: 'Year',
            custom: 'Custom range',
          },
          type: {
            title: 'Operation Type',
            buy: 'Buy',
            sell: 'Sell',
            dividends: 'Dividends',
            deposit: 'Deposit',
            withdraw: 'Withdraw',
            transfer: 'Transfer',
          },
          instruments: {
            title: 'Instruments',
            stocks: 'Stocks',
            funds: 'Funds',
            bonds: 'Bonds',
            currency: 'Currency',
          },
          amount: {
            title: 'Amount',
          },
          actions: {
            reset: 'Сбросить',
            apply: 'Применить',
          },
        },
      },
    },
  }),
}));

interface OverlayMockProps {
  children?: ReactNode;
  open?: boolean;
  title?: ReactNode;
  footer?: ReactNode;
  onClose?: () => void;
}

vi.mock('@/shared/ui/overlays', () => ({
  Dialog: ({ open, children }: OverlayMockProps) => (open ? <div>{children}</div> : null),
  DialogContent: ({ children }: OverlayMockProps) => <div>{children}</div>,
  BaseModal: ({ title, children, footer, onClose }: OverlayMockProps) => (
    <div data-testid="base-modal">
      <h2>{title}</h2>
      <button onClick={onClose} data-testid="modal-close">
        Close
      </button>
      <div>{children}</div>
      <div>{footer}</div>
    </div>
  ),
}));

interface ButtonMockProps {
  children?: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  variant?: string;
  size?: string;
}

interface CheckboxMockProps {
  label?: string;
  checked?: boolean;
  onChange?: (e: { target: { checked: boolean } }) => void;
}

interface InputMockProps extends InputHTMLAttributes<HTMLInputElement> {
  rightIcon?: ReactNode;
  error?: boolean | string;
}

vi.mock('@/shared/ui/controls', () => ({
  Button: ({ children, onClick, type = 'button', variant, size, ...props }: ButtonMockProps) => {
    void variant;
    void size;

    return (
      <button type={type} onClick={onClick} {...props}>
        {children}
      </button>
    );
  },
  Checkbox: ({ label, checked, onChange }: CheckboxMockProps) => (
    <label>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange?.({ target: { checked: e.target.checked } })}
      />
      {label}
    </label>
  ),
  Input: forwardRef<HTMLInputElement, InputMockProps>(({ rightIcon, error, ...props }, ref) => (
    <div>
      <input ref={ref} data-error={String(error)} {...props} />
      {rightIcon && <div data-testid="right-icon">{rightIcon}</div>}
    </div>
  )),
}));

describe('OperationFiltersSidebar', () => {
  const initialFilters: OperationFiltersFormValues = {
    ...defaultFilters,
    periodType: undefined,
    types: ['buy'],
    instruments: ['shares'],
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('should not render content when isOpen is false', () => {
    render(
      <OperationFiltersSidebar
        isOpen={false}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
        filters={initialFilters}
      />,
    );

    expect(screen.queryByTestId('base-modal')).not.toBeInTheDocument();
  });

  it('should render form controls and filter sections when isOpen is true', () => {
    render(
      <OperationFiltersSidebar
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
        filters={initialFilters}
      />,
    );

    expect(screen.getByText('Filters')).toBeInTheDocument();
    expect(screen.getByText('Period')).toBeInTheDocument();
    expect(screen.getByText('Operation Type')).toBeInTheDocument();
    expect(screen.getByText('Instruments')).toBeInTheDocument();
    expect(screen.getByText('Amount')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Today' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Custom range' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Stocks' })).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Сбросить' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Применить' })).toBeInTheDocument();
  });

  it('should show custom date inputs when custom period option is selected', () => {
    render(
      <OperationFiltersSidebar
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
        filters={{ ...initialFilters, periodType: 'custom' }}
      />,
    );

    const inputs = screen.getAllByRole('textbox');
    expect(inputs.length).toBeGreaterThanOrEqual(2);
  });

  it('should allow toggling period selection', () => {
    render(
      <OperationFiltersSidebar
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
        filters={initialFilters}
      />,
    );

    const monthButton = screen.getByRole('button', { name: 'Month' });
    fireEvent.click(monthButton);

    expect(monthButton).toHaveClass('bg-primary/10');
  });

  it('should reset filters and invoke callbacks when reset button is clicked', () => {
    render(
      <OperationFiltersSidebar
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
        filters={initialFilters}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Сбросить' }));

    expect(mockOnSubmit).toHaveBeenCalledWith(defaultFilters);
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should submit form and call onSubmit and onClose', async () => {
    render(
      <OperationFiltersSidebar
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
        filters={initialFilters}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Применить' }));

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalled();
      expect(mockOnClose).toHaveBeenCalled();
    });
  });
});
