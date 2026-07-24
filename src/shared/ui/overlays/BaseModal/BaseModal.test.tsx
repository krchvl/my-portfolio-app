import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { BaseModal } from './BaseModal';

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({
    t: {
      shared: {
        form: {
          save: 'Save',
          saving: 'Saving...',
          cancel: 'Cancel',
        },
      },
    },
  }),
}));

describe('BaseModal', () => {
  const defaultProps = {
    title: 'Test Modal Title',
    onClose: vi.fn(),
  };

  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render title and default action buttons with localized text', () => {
      render(<BaseModal {...defaultProps} />);

      expect(screen.getByText('Test Modal Title')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
    });

    it('should render description when provided', () => {
      render(<BaseModal {...defaultProps} description="Test Modal Description" />);

      expect(screen.getByText('Test Modal Description')).toBeInTheDocument();
    });

    it('should not render description when omitted', () => {
      const { container } = render(<BaseModal {...defaultProps} />);

      expect(container.querySelector('p')).not.toBeInTheDocument();
    });

    it('should render children content when provided', () => {
      render(
        <BaseModal {...defaultProps}>
          <div data-testid="modal-child">Child Content</div>
        </BaseModal>,
      );

      expect(screen.getByTestId('modal-child')).toBeInTheDocument();
      expect(screen.getByText('Child Content')).toBeInTheDocument();
    });

    it('should custom render custom confirm and cancel button texts', () => {
      render(<BaseModal {...defaultProps} confirmText="Confirm Delete" cancelText="Dismiss" />);

      expect(screen.getByRole('button', { name: 'Confirm Delete' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
    });

    it('should render submitting text on confirm button when isSubmitting is true', () => {
      render(<BaseModal {...defaultProps} isSubmitting={true} />);

      expect(screen.getByRole('button', { name: 'Saving...' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument();
    });

    it('should render custom footer element when footer prop is provided', () => {
      render(
        <BaseModal
          {...defaultProps}
          footer={<button data-testid="custom-footer-btn">Custom Action</button>}
        />,
      );

      expect(screen.getByTestId('custom-footer-btn')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    it('should trigger onClose callback when clicking close icon button', () => {
      render(<BaseModal {...defaultProps} />);

      const closeButtons = screen.getAllByRole('button');
      const closeIconButton = closeButtons[0];

      fireEvent.click(closeIconButton);

      expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
    });

    it('should trigger onClose callback when clicking default cancel button', () => {
      render(<BaseModal {...defaultProps} />);

      const cancelButton = screen.getByRole('button', { name: 'Cancel' });
      fireEvent.click(cancelButton);

      expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
    });

    it('should trigger onConfirm callback when clicking confirm button', () => {
      const handleConfirm = vi.fn();
      render(<BaseModal {...defaultProps} onConfirm={handleConfirm} />);

      const confirmButton = screen.getByRole('button', { name: 'Save' });
      fireEvent.click(confirmButton);

      expect(handleConfirm).toHaveBeenCalledTimes(1);
    });
  });
});
