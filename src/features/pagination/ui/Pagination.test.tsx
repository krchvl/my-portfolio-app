import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import Pagination from './Pagination';

const mockOnPageChange = vi.hoisted(() => vi.fn());

interface ButtonMockProps {
  children?: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  variant?: string;
}

vi.mock('@/shared/ui/controls', () => ({
  Button: ({ children, onClick, disabled, type = 'button', ...props }: ButtonMockProps) => (
    <button type={type} onClick={onClick} disabled={disabled} {...props}>
      {children}
    </button>
  ),
}));

vi.mock('lucide-react', () => ({
  ChevronLeft: () => <span data-testid="chevron-left" />,
  ChevronRight: () => <span data-testid="chevron-right" />,
}));

describe('Pagination', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('should render nothing when totalPages is 1 or less', () => {
    const { container } = render(
      <Pagination currentPage={1} totalCount={10} perPage={10} onPageChange={mockOnPageChange} />,
    );

    expect(container.firstChild).toBeNull();
  });

  it('should render all page numbers without ellipsis when total pages count is small', () => {
    render(
      <Pagination currentPage={1} totalCount={30} perPage={10} onPageChange={mockOnPageChange} />,
    );

    expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '2' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '3' })).toBeInTheDocument();
    expect(screen.queryByText('...')).not.toBeInTheDocument();
  });

  it('should show right ellipsis when on initial pages of a long list', () => {
    render(
      <Pagination currentPage={1} totalCount={100} perPage={10} onPageChange={mockOnPageChange} />,
    );

    expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '4' })).toBeInTheDocument();
    expect(screen.getByText('...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '10' })).toBeInTheDocument();
  });

  it('should show left ellipsis when on end pages of a long list', () => {
    render(
      <Pagination currentPage={10} totalCount={100} perPage={10} onPageChange={mockOnPageChange} />,
    );

    expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument();
    expect(screen.getByText('...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '7' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '10' })).toBeInTheDocument();
  });

  it('should show both left and right ellipsis when in the middle of a long list', () => {
    render(
      <Pagination currentPage={5} totalCount={100} perPage={10} onPageChange={mockOnPageChange} />,
    );

    const ellipses = screen.getAllByText('...');
    expect(ellipses).toHaveLength(2);
    expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '5' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '10' })).toBeInTheDocument();
  });

  it('should handle prev and next buttons disabled state and clicks', () => {
    const { rerender } = render(
      <Pagination currentPage={1} totalCount={50} perPage={10} onPageChange={mockOnPageChange} />,
    );

    const buttons = screen.getAllByRole('button');
    const prevButton = buttons[0];
    const nextButton = buttons[buttons.length - 1];

    expect(prevButton).toBeDisabled();
    expect(nextButton).not.toBeDisabled();

    fireEvent.click(nextButton);
    expect(mockOnPageChange).toHaveBeenCalledWith(2);

    rerender(
      <Pagination currentPage={5} totalCount={50} perPage={10} onPageChange={mockOnPageChange} />,
    );

    expect(prevButton).not.toBeDisabled();
    expect(nextButton).toBeDisabled();

    fireEvent.click(prevButton);
    expect(mockOnPageChange).toHaveBeenCalledWith(4);
  });

  it('should trigger onPageChange when clicking a page button', () => {
    render(
      <Pagination currentPage={1} totalCount={50} perPage={10} onPageChange={mockOnPageChange} />,
    );

    fireEvent.click(screen.getByRole('button', { name: '3' }));
    expect(mockOnPageChange).toHaveBeenCalledWith(3);
  });
});
