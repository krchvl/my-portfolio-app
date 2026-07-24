import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { createRef } from 'react';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from './Table';

describe('Table UI Components', () => {
  beforeEach(() => {
    cleanup();
  });

  it('should render complete table structure correctly', () => {
    render(
      <Table data-testid="table-root">
        <TableHeader>
          <TableRow>
            <TableHead>Header 1</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Cell 1</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );

    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Header 1' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Cell 1' })).toBeInTheDocument();
    expect(screen.getAllByRole('rowgroup')).toHaveLength(2);
  });

  describe('Table', () => {
    it('should forward ref and render container wrapper', () => {
      const ref = createRef<HTMLTableElement>();
      const { container } = render(<Table ref={ref} />);

      expect(ref.current).not.toBeNull();
      expect(ref.current).toBeInstanceOf(HTMLTableElement);

      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper).toHaveClass('relative', 'w-full', 'overflow-x-auto');
    });

    it('should merge custom className with default classes', () => {
      render(<Table className="custom-table" />);

      const table = screen.getByRole('table');
      expect(table).toHaveClass('custom-table', 'text-body', 'w-full', 'caption-bottom');
    });
  });

  describe('TableHeader', () => {
    it('should forward ref and apply default classes', () => {
      const ref = createRef<HTMLTableSectionElement>();
      render(
        <table>
          <TableHeader ref={ref} className="custom-header" />
        </table>,
      );

      expect(ref.current).not.toBeNull();
      expect(ref.current).toBeInstanceOf(HTMLTableSectionElement);
      expect(ref.current).toHaveClass('border-border', 'border-b', 'custom-header');
    });
  });

  describe('TableBody', () => {
    it('should forward ref and apply default classes', () => {
      const ref = createRef<HTMLTableSectionElement>();
      render(
        <table>
          <TableBody ref={ref} className="custom-body" />
        </table>,
      );

      expect(ref.current).not.toBeNull();
      expect(ref.current).toBeInstanceOf(HTMLTableSectionElement);
      expect(ref.current).toHaveClass('[&_tr:last-child]:border-0', 'custom-body');
    });
  });

  describe('TableHead', () => {
    it('should forward ref and apply default classes', () => {
      const ref = createRef<HTMLTableCellElement>();
      render(
        <table>
          <thead>
            <tr>
              <TableHead ref={ref} className="custom-head">
                Title
              </TableHead>
            </tr>
          </thead>
        </table>,
      );

      expect(ref.current).not.toBeNull();
      expect(ref.current).toBeInstanceOf(HTMLTableCellElement);
      expect(ref.current).toHaveClass('bg-surface-secondary/30', 'text-h3', 'h-12', 'custom-head');
    });
  });

  describe('TableRow', () => {
    it('should forward ref and apply default classes', () => {
      const ref = createRef<HTMLTableRowElement>();
      render(
        <table>
          <tbody>
            <TableRow ref={ref} className="custom-row" />
          </tbody>
        </table>,
      );

      expect(ref.current).not.toBeNull();
      expect(ref.current).toBeInstanceOf(HTMLTableRowElement);
      expect(ref.current).toHaveClass('border-border', 'border-b', 'custom-row');
    });

    it('should support selected data attribute styling', () => {
      render(
        <table>
          <tbody>
            <TableRow data-state="selected" data-testid="selected-row" />
          </tbody>
        </table>,
      );

      const row = screen.getByTestId('selected-row');
      expect(row).toHaveAttribute('data-state', 'selected');
    });
  });

  describe('TableCell', () => {
    it('should forward ref and apply default classes', () => {
      const ref = createRef<HTMLTableCellElement>();
      render(
        <table>
          <tbody>
            <tr>
              <TableCell ref={ref} className="custom-cell">
                Data
              </TableCell>
            </tr>
          </tbody>
        </table>,
      );

      expect(ref.current).not.toBeNull();
      expect(ref.current).toBeInstanceOf(HTMLTableCellElement);
      expect(ref.current).toHaveClass('p-4', 'text-center', 'align-middle', 'custom-cell');
    });
  });
});
