import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { PageSection } from './PageSection';

describe('PageSection', () => {
  beforeEach(() => {
    cleanup();
  });

  it('should render title and content correctly', () => {
    render(
      <PageSection title="Dashboard Section">
        <div>Child Content</div>
      </PageSection>,
    );

    const section = screen.getByRole('region', { name: 'Dashboard Section' });
    expect(section).toBeInTheDocument();

    const heading = screen.getByRole('heading', { level: 1, name: 'Dashboard Section' });
    expect(heading).toBeInTheDocument();

    expect(screen.getByText('Child Content')).toBeInTheDocument();
  });

  it('should link aria-labelledby on section with heading id', () => {
    render(
      <PageSection title="Accessible Section">
        <div>Section Body</div>
      </PageSection>,
    );

    const heading = screen.getByRole('heading', { level: 1, name: 'Accessible Section' });
    const headingId = heading.getAttribute('id');
    expect(headingId).toBeTruthy();

    const section = screen.getByRole('region');
    expect(section).toHaveAttribute('aria-labelledby', headingId);
  });

  it('should render description when provided', () => {
    render(
      <PageSection
        title="Settings"
        description="Manage your account preferences and security options."
      >
        <div>Form Content</div>
      </PageSection>,
    );

    const description = screen.getByText('Manage your account preferences and security options.');
    expect(description).toBeInTheDocument();
    expect(description).toHaveClass('text-foreground-muted', 'hidden', 'md:block');
  });

  it('should not render description when prop is missing', () => {
    const { container } = render(
      <PageSection title="Analytics">
        <div>Charts</div>
      </PageSection>,
    );

    expect(container.querySelector('p')).not.toBeInTheDocument();
  });

  it('should apply layout styles to section and containers', () => {
    const { container } = render(
      <PageSection title="Layout Test">
        <div>Item</div>
      </PageSection>,
    );

    const section = container.querySelector('section');
    expect(section).toHaveClass('mx-auto', 'flex', 'w-full', 'flex-col', 'gap-7', 'p-8');
  });
});
