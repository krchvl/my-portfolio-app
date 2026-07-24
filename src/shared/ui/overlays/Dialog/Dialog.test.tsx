import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { useState, createRef } from 'react';
import {
  Dialog,
  DialogTrigger,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from './Dialog';
import { useDialog } from './DialogContext';

const ComponentWithoutDialog = () => {
  useDialog();
  return null;
};

const ControlledDialog = ({ defaultOpen = false }: { defaultOpen?: boolean }) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger data-testid="trigger">Open Dialog</DialogTrigger>
      <DialogOverlay data-testid="overlay" />
      <DialogContent data-testid="content">
        <DialogHeader>
          <DialogTitle>Dialog Title</DialogTitle>
          <DialogDescription>Dialog Description</DialogDescription>
        </DialogHeader>
        <div>Body Content</div>
        <DialogFooter>
          <DialogClose>
            <button>Close</button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const UncontrolledDialog = () => (
  <Dialog>
    <DialogTrigger data-testid="uncontrolled-trigger">Open</DialogTrigger>
    <DialogContent data-testid="uncontrolled-content">
      <DialogTitle>Title</DialogTitle>
      <DialogClose>
        <button data-testid="uncontrolled-close">Close</button>
      </DialogClose>
    </DialogContent>
  </Dialog>
);

describe('Dialog Component Suite', () => {
  beforeEach(() => {
    cleanup();
  });

  describe('Context Safety', () => {
    it('should throw error when subcomponent is rendered outside <Dialog />', () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

      expect(() => render(<ComponentWithoutDialog />)).toThrow(
        'useDialog must be used within a Dialog',
      );

      spy.mockRestore();
    });
  });

  describe('Uncontrolled State', () => {
    it('should open and close dialog using local state', () => {
      render(<UncontrolledDialog />);

      const contentWrapper = screen.getByTestId('uncontrolled-content').parentElement;
      expect(contentWrapper).toHaveClass('pointer-events-none', 'invisible');

      fireEvent.click(screen.getByTestId('uncontrolled-trigger'));
      expect(contentWrapper).toHaveClass('pointer-events-auto', 'visible');

      fireEvent.click(screen.getByTestId('uncontrolled-close'));
      expect(contentWrapper).toHaveClass('pointer-events-none', 'invisible');
    });
  });

  describe('Controlled State and Rendering', () => {
    it('should render closed dialog by default', () => {
      render(<ControlledDialog defaultOpen={false} />);

      const dialog = screen.getByRole('dialog', { hidden: true });
      expect(dialog).toBeInTheDocument();

      const contentWrapper = screen.getByTestId('content').parentElement;
      expect(contentWrapper).toHaveClass('pointer-events-none', 'invisible');
      expect(screen.queryByTestId('overlay')).not.toBeInTheDocument();
    });

    it('should render open dialog correctly with accessibility attributes', () => {
      render(<ControlledDialog defaultOpen={true} />);

      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
      expect(dialog).toHaveAttribute('aria-modal', 'true');

      expect(screen.getByText('Dialog Title')).toBeInTheDocument();
      expect(screen.getByText('Dialog Description')).toBeInTheDocument();
      expect(screen.getByTestId('overlay')).toBeInTheDocument();
    });

    it('should open dialog when trigger is clicked', () => {
      render(<ControlledDialog defaultOpen={false} />);

      fireEvent.click(screen.getByTestId('trigger'));

      const contentWrapper = screen.getByTestId('content').parentElement;
      expect(contentWrapper).toHaveClass('pointer-events-auto', 'visible');
      expect(screen.getByTestId('overlay')).toBeInTheDocument();
    });
  });

  describe('Closing Interactions', () => {
    it('should close dialog when clicking overlay backdrop', () => {
      render(<ControlledDialog defaultOpen={true} />);

      fireEvent.click(screen.getByTestId('overlay'));

      const contentWrapper = screen.getByTestId('content').parentElement;
      expect(contentWrapper).toHaveClass('pointer-events-none', 'invisible');
    });

    it('should close dialog when clicking backdrop inside DialogContent', () => {
      render(<ControlledDialog defaultOpen={true} />);

      const contentWrapper = screen.getByTestId('content').parentElement;
      const internalBackdrop = contentWrapper?.firstElementChild as HTMLElement;

      fireEvent.click(internalBackdrop);

      expect(contentWrapper).toHaveClass('pointer-events-none', 'invisible');
    });

    it('should close dialog when clicking DialogClose trigger', () => {
      render(<ControlledDialog defaultOpen={true} />);

      fireEvent.click(screen.getByRole('button', { name: 'Close' }));

      const contentWrapper = screen.getByTestId('content').parentElement;
      expect(contentWrapper).toHaveClass('pointer-events-none', 'invisible');
    });

    it('should stop propagation when clicking inside DialogContent body', () => {
      render(<ControlledDialog defaultOpen={true} />);

      const content = screen.getByTestId('content');
      fireEvent.click(content);

      const contentWrapper = content.parentElement;
      expect(contentWrapper).toHaveClass('pointer-events-auto', 'visible');
    });
  });

  describe('Variants', () => {
    it('should render bottom-sheet variant styles when open', () => {
      render(
        <Dialog open={true}>
          <DialogContent variant="bottom-sheet" data-testid="bottom-sheet-content">
            Content
          </DialogContent>
        </Dialog>,
      );

      const content = screen.getByTestId('bottom-sheet-content');
      expect(content).toHaveClass('rounded-t-2xl', 'translate-y-0', 'opacity-100');

      const wrapper = content.parentElement;
      expect(wrapper).toHaveClass('items-end', 'justify-center');
    });

    it('should render bottom-sheet variant styles when closed', () => {
      render(
        <Dialog open={false}>
          <DialogContent variant="bottom-sheet" data-testid="bottom-sheet-closed-content">
            Content
          </DialogContent>
        </Dialog>,
      );

      const content = screen.getByTestId('bottom-sheet-closed-content');
      expect(content).toHaveClass('rounded-t-2xl', 'translate-y-full', 'opacity-0');
    });

    it('should render default variant styles', () => {
      render(
        <Dialog open={true}>
          <DialogContent variant="default" data-testid="default-content">
            Content
          </DialogContent>
        </Dialog>,
      );

      const content = screen.getByTestId('default-content');
      expect(content).toHaveClass('rounded-ui', 'max-w-lg');

      const wrapper = content.parentElement;
      expect(wrapper).toHaveClass('items-center', 'justify-center');
    });
  });

  describe('Ref Forwarding', () => {
    it('should correctly forward refs on subcomponents', () => {
      const triggerRef = createRef<HTMLDivElement>();
      const overlayRef = createRef<HTMLDivElement>();
      const contentRef = createRef<HTMLDivElement>();
      const titleRef = createRef<HTMLHeadingElement>();
      const descriptionRef = createRef<HTMLParagraphElement>();

      render(
        <Dialog open={true}>
          <DialogTrigger ref={triggerRef}>Trigger</DialogTrigger>
          <DialogOverlay ref={overlayRef} />
          <DialogContent ref={contentRef}>
            <DialogTitle ref={titleRef}>Title</DialogTitle>
            <DialogDescription ref={descriptionRef}>Description</DialogDescription>
          </DialogContent>
        </Dialog>,
      );

      expect(triggerRef.current).toBeInstanceOf(HTMLSpanElement);
      expect(overlayRef.current).toBeInstanceOf(HTMLDivElement);
      expect(contentRef.current).toBeInstanceOf(HTMLDivElement);
      expect(titleRef.current).toBeInstanceOf(HTMLHeadingElement);
      expect(descriptionRef.current).toBeInstanceOf(HTMLParagraphElement);
    });
  });
});
