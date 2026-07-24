import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { useState, createRef } from 'react';
import { Tabs } from './Tabs';
import { TabsList } from './TabsList';
import { TabsTrigger } from './TabsTrigger';
import { TabsContent } from './TabsContent';
import { useTabs } from './TabsContext';

const ComponentWithoutTabs = () => {
  useTabs();
  return null;
};

const ControlledTabs = ({
  defaultValue = 'tab1',
  baseId = 'test-tabs',
}: {
  defaultValue?: string;
  baseId?: string;
}) => {
  const [value, setValue] = useState(defaultValue);

  return (
    <Tabs value={value} onValueChange={setValue} baseId={baseId}>
      <TabsList label="Test Tabs">
        <TabsTrigger value="tab1">Tab 1</TabsTrigger>
        <TabsTrigger value="tab2">Tab 2</TabsTrigger>
        <TabsTrigger value="tab3">Tab 3</TabsTrigger>
      </TabsList>
      <TabsContent value="tab1">Content 1</TabsContent>
      <TabsContent value="tab2">Content 2</TabsContent>
      <TabsContent value="tab3">Content 3</TabsContent>
    </Tabs>
  );
};

describe('Tabs Component Suite', () => {
  beforeEach(() => {
    cleanup();
  });

  describe('Context safety', () => {
    it('should throw an error when subcomponent is rendered outside <Tabs />', () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

      expect(() => render(<ComponentWithoutTabs />)).toThrow(
        'Tabs components must be used within a <Tabs /> container',
      );

      spy.mockRestore();
    });
  });

  describe('Rendering and Accessibility Attributes', () => {
    it('should render tablist, triggers, and active tabpanel correctly', () => {
      render(<ControlledTabs baseId="custom-id" />);

      const tablist = screen.getByRole('tablist', { name: 'Test Tabs' });
      expect(tablist).toBeInTheDocument();

      const tab1 = screen.getByRole('tab', { name: 'Tab 1' });
      const tab2 = screen.getByRole('tab', { name: 'Tab 2' });

      expect(tab1).toHaveAttribute('aria-selected', 'true');
      expect(tab1).toHaveAttribute('tabIndex', '0');
      expect(tab1).toHaveAttribute('id', 'custom-id-tab-tab1');
      expect(tab1).toHaveAttribute('aria-controls', 'custom-id-panel-tab1');

      expect(tab2).toHaveAttribute('aria-selected', 'false');
      expect(tab2).toHaveAttribute('tabIndex', '-1');

      const panel1 = screen.getByRole('tabpanel');
      expect(panel1).toHaveTextContent('Content 1');
      expect(panel1).toHaveAttribute('id', 'custom-id-panel-tab1');
      expect(panel1).toHaveAttribute('aria-labelledby', 'custom-id-tab-tab1');
    });

    it('should only mount the content panel corresponding to active tab', () => {
      render(<ControlledTabs defaultValue="tab2" />);

      expect(screen.queryByText('Content 1')).not.toBeInTheDocument();
      expect(screen.getByText('Content 2')).toBeInTheDocument();
      expect(screen.queryByText('Content 3')).not.toBeInTheDocument();
    });
  });

  describe('Mouse Interactions', () => {
    it('should switch tabs when clicking an inactive trigger', () => {
      render(<ControlledTabs defaultValue="tab1" />);

      const tab2 = screen.getByRole('tab', { name: 'Tab 2' });
      fireEvent.click(tab2);

      expect(tab2).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByText('Content 2')).toBeInTheDocument();
      expect(screen.queryByText('Content 1')).not.toBeInTheDocument();
    });

    it('should call provided onClick prop on trigger', () => {
      const handleClick = vi.fn();

      render(
        <Tabs value="tab1" onValueChange={() => {}}>
          <TabsList label="Tabs">
            <TabsTrigger value="tab1" onClick={handleClick}>
              Tab 1
            </TabsTrigger>
          </TabsList>
        </Tabs>,
      );

      fireEvent.click(screen.getByRole('tab', { name: 'Tab 1' }));
      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('Keyboard Navigation', () => {
    it('should navigate to next tab on ArrowRight and wrap around to start', () => {
      render(<ControlledTabs defaultValue="tab1" />);

      const tablist = screen.getByRole('tablist');

      fireEvent.keyDown(tablist, { code: 'ArrowRight' });
      expect(screen.getByRole('tab', { name: 'Tab 2' })).toHaveAttribute('aria-selected', 'true');

      fireEvent.keyDown(tablist, { code: 'ArrowRight' });
      expect(screen.getByRole('tab', { name: 'Tab 3' })).toHaveAttribute('aria-selected', 'true');

      fireEvent.keyDown(tablist, { code: 'ArrowRight' });
      expect(screen.getByRole('tab', { name: 'Tab 1' })).toHaveAttribute('aria-selected', 'true');
    });

    it('should navigate to previous tab on ArrowLeft and wrap around to end', () => {
      render(<ControlledTabs defaultValue="tab1" />);

      const tablist = screen.getByRole('tablist');

      fireEvent.keyDown(tablist, { code: 'ArrowLeft' });
      expect(screen.getByRole('tab', { name: 'Tab 3' })).toHaveAttribute('aria-selected', 'true');

      fireEvent.keyDown(tablist, { code: 'ArrowLeft' });
      expect(screen.getByRole('tab', { name: 'Tab 2' })).toHaveAttribute('aria-selected', 'true');
    });

    it('should jump to first tab on Home and last tab on End', () => {
      render(<ControlledTabs defaultValue="tab2" />);

      const tablist = screen.getByRole('tablist');

      fireEvent.keyDown(tablist, { code: 'End' });
      expect(screen.getByRole('tab', { name: 'Tab 3' })).toHaveAttribute('aria-selected', 'true');

      fireEvent.keyDown(tablist, { code: 'Home' });
      expect(screen.getByRole('tab', { name: 'Tab 1' })).toHaveAttribute('aria-selected', 'true');
    });

    it('should jump to boundary tabs when pressing Arrow keys with Meta modifier', () => {
      render(<ControlledTabs defaultValue="tab2" />);

      const tablist = screen.getByRole('tablist');

      fireEvent.keyDown(tablist, { code: 'ArrowRight', metaKey: true });
      expect(screen.getByRole('tab', { name: 'Tab 3' })).toHaveAttribute('aria-selected', 'true');

      fireEvent.keyDown(tablist, { code: 'ArrowLeft', metaKey: true });
      expect(screen.getByRole('tab', { name: 'Tab 1' })).toHaveAttribute('aria-selected', 'true');
    });

    it('should call custom onKeyDown callback when provided', () => {
      const handleKeyDown = vi.fn();

      render(
        <Tabs value="tab1" onValueChange={() => {}}>
          <TabsList label="Custom KeyDown" onKeyDown={handleKeyDown}>
            <TabsTrigger value="tab1">Tab 1</TabsTrigger>
          </TabsList>
        </Tabs>,
      );

      const tablist = screen.getByRole('tablist');
      fireEvent.keyDown(tablist, { code: 'ArrowRight' });

      expect(handleKeyDown).toHaveBeenCalledTimes(1);
    });

    it('should do nothing when invalid key is pressed', () => {
      render(<ControlledTabs defaultValue="tab1" />);

      const tablist = screen.getByRole('tablist');
      fireEvent.keyDown(tablist, { code: 'Enter' });

      expect(screen.getByRole('tab', { name: 'Tab 1' })).toHaveAttribute('aria-selected', 'true');
    });

    it('should return early if no active tab is found during keydown', () => {
      render(
        <Tabs value="non-existent-tab" onValueChange={() => {}}>
          <TabsList label="No Active Tab">
            <TabsTrigger value="tab1">Tab 1</TabsTrigger>
            <TabsTrigger value="tab2">Tab 2</TabsTrigger>
          </TabsList>
        </Tabs>,
      );

      const tablist = screen.getByRole('tablist');
      fireEvent.keyDown(tablist, { code: 'ArrowRight' });

      expect(screen.getByRole('tab', { name: 'Tab 1' })).toHaveAttribute('aria-selected', 'false');
      expect(screen.getByRole('tab', { name: 'Tab 2' })).toHaveAttribute('aria-selected', 'false');
    });
  });

  describe('Ref Forwarding & Callbacks', () => {
    it('should correctly handle function refs on TabsList', () => {
      const handleRef = vi.fn();

      render(
        <Tabs value="tab1" onValueChange={() => {}}>
          <TabsList ref={handleRef} label="Function Ref Test">
            <TabsTrigger value="tab1">Tab 1</TabsTrigger>
          </TabsList>
        </Tabs>,
      );

      expect(handleRef).toHaveBeenCalledWith(expect.any(HTMLDivElement));
    });

    it('should correctly forward object refs on all subcomponents', () => {
      const tabsRef = createRef<HTMLDivElement>();
      const listRef = createRef<HTMLDivElement>();
      const triggerRef = createRef<HTMLButtonElement>();
      const contentRef = createRef<HTMLDivElement>();

      render(
        <Tabs ref={tabsRef} value="tab1" onValueChange={() => {}}>
          <TabsList ref={listRef} label="Ref test">
            <TabsTrigger ref={triggerRef} value="tab1">
              Tab 1
            </TabsTrigger>
          </TabsList>
          <TabsContent ref={contentRef} value="tab1">
            Content 1
          </TabsContent>
        </Tabs>,
      );

      expect(tabsRef.current).toBeInstanceOf(HTMLDivElement);
      expect(listRef.current).toBeInstanceOf(HTMLDivElement);
      expect(triggerRef.current).toBeInstanceOf(HTMLButtonElement);
      expect(contentRef.current).toBeInstanceOf(HTMLDivElement);
    });
  });
});
