import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UpdateProfileForm } from './UpdateProfileForm';

const mockNotify = vi.fn();
const mockNotifyError = vi.fn();
const mockUpdateProfile = vi.fn();
const mockGetUserProfileQuery = vi.fn();

vi.mock('@/entities/notification', () => ({
  useNotify: () => ({
    notify: mockNotify,
    notifyError: mockNotifyError,
  }),
}));

vi.mock('@/entities/user', () => ({
  useGetUserProfileQuery: () => mockGetUserProfileQuery(),
  useUpdateProfileMutation: () => [mockUpdateProfile, { isLoading: false }],
}));

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({
    t: {
      shared: {
        form: {
          cancel: 'Cancel',
          save: 'Save',
        },
      },
      settings: {
        profile: {
          edit: {
            title: 'EDIT PROFILE',
            choosePhoto: 'Choose photo',
            fileType: 'JPG, PNG up to 5MB',
            name: 'Name',
            placeholderName: 'Enter name',
            email: 'Email',
            placeholderEmail: 'Enter email',
            errors: {
              nameRequired: 'Name is required',
              nameTooLong: 'Name is too long',
              emailInvalid: 'Invalid email format',
              fileSize: 'Max file size 5MB',
              fileType: 'Unsupported file format',
            },
            notifications: {
              title: 'Profile Settings',
              successDescription: 'Profile updated successfully.',
              errorDescription: 'Error updating profile settings.',
            },
          },
        },
      },
    },
  }),
}));

interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  isLoading?: boolean;
}

vi.mock('@/shared/ui/controls', () => ({
  Button: ({ children, isLoading, disabled, ...props }: ButtonProps) => (
    <button {...props} disabled={isLoading || disabled}>
      {isLoading ? 'Loading...' : children}
    </button>
  ),
}));

vi.mock('@/shared/ui/overlays', () => ({
  DialogHeader: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  DialogTitle: ({ children, className }: { children: ReactNode; className?: string }) => (
    <h2 className={className}>{children}</h2>
  ),
  DialogFooter: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  DialogClose: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock('@/shared/ui/data-display', () => ({
  Avatar: ({ src, alt, fallback }: { src?: string | null; alt?: string; fallback?: string }) => (
    <div data-testid="avatar">
      <img src={src || undefined} alt={alt} />
      <span>{fallback}</span>
    </div>
  ),
}));

vi.mock('@/shared/ui/feedback', () => ({
  Skeleton: ({ className }: { className?: string }) => (
    <div data-testid="skeleton" className={className} />
  ),
}));

describe('UpdateProfileForm', () => {
  const mockOnSuccess = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn(() => 'blob:mock-avatar-url'),
      revokeObjectURL: vi.fn(),
    });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders loading skeletons while fetching profile data', () => {
    mockGetUserProfileQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
    });

    render(<UpdateProfileForm onSuccess={mockOnSuccess} />);

    expect(screen.getAllByTestId('skeleton').length).toBeGreaterThan(0);
    expect(screen.queryByPlaceholderText('Enter name')).not.toBeInTheDocument();
  });

  it('renders form populated with current user data when loaded', () => {
    mockGetUserProfileQuery.mockReturnValue({
      data: {
        name: 'John Doe',
        email: 'john@example.com',
        avatarUrl: 'https://example.com/avatar.jpg',
      },
      isLoading: false,
    });

    render(<UpdateProfileForm onSuccess={mockOnSuccess} />);

    expect(screen.getByPlaceholderText('Enter name')).toHaveValue('John Doe');
    expect(screen.getByPlaceholderText('Enter email')).toHaveValue('john@example.com');
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
  });

  it('submits form successfully and triggers notifications and onSuccess callback', async () => {
    const user = userEvent.setup();
    mockGetUserProfileQuery.mockReturnValue({
      data: { name: 'John Doe', email: 'john@example.com' },
      isLoading: false,
    });
    mockUpdateProfile.mockReturnValue({
      unwrap: () => Promise.resolve({ success: true }),
    });

    render(<UpdateProfileForm onSuccess={mockOnSuccess} />);

    const nameInput = screen.getByPlaceholderText('Enter name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Jane Doe');

    const submitButton = screen.getByRole('button', { name: 'Save' });
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockUpdateProfile).toHaveBeenCalledTimes(1);
      expect(mockOnSuccess).toHaveBeenCalledTimes(1);
      expect(mockNotify).toHaveBeenCalledWith({
        title: 'Profile Settings',
        description: 'Profile updated successfully.',
        category: 'system',
      });
    });
  });

  it('handles submit failure and shows error notification', async () => {
    const user = userEvent.setup();
    mockGetUserProfileQuery.mockReturnValue({
      data: { name: 'John Doe', email: 'john@example.com' },
      isLoading: false,
    });
    mockUpdateProfile.mockReturnValue({
      unwrap: () => Promise.reject(new Error('Server Error')),
    });

    render(<UpdateProfileForm onSuccess={mockOnSuccess} />);

    const submitButton = screen.getByRole('button', { name: 'Save' });
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockUpdateProfile).toHaveBeenCalledTimes(1);
      expect(mockOnSuccess).not.toHaveBeenCalled();
      expect(mockNotifyError).toHaveBeenCalledWith(
        'Profile Settings',
        'Error updating profile settings.',
      );
    });
  });

  it('displays validation errors when fields are invalid', async () => {
    const user = userEvent.setup();
    mockGetUserProfileQuery.mockReturnValue({
      data: { name: 'John Doe', email: 'john@example.com' },
      isLoading: false,
    });

    render(<UpdateProfileForm onSuccess={mockOnSuccess} />);

    const nameInput = screen.getByPlaceholderText('Enter name');
    const emailInput = screen.getByPlaceholderText('Enter email');

    const form = nameInput.closest('form');
    if (form) form.noValidate = true;

    await user.clear(nameInput);
    await user.clear(emailInput);
    await user.type(emailInput, 'invalid-email');

    const submitButton = screen.getByRole('button', { name: 'Save' });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Name is required')).toBeInTheDocument();
      expect(screen.getByText('Invalid email format')).toBeInTheDocument();
    });

    expect(mockUpdateProfile).not.toHaveBeenCalled();
  });

  it('handles avatar file upload and updates preview', async () => {
    const user = userEvent.setup();
    mockGetUserProfileQuery.mockReturnValue({
      data: { name: 'John Doe', email: 'john@example.com' },
      isLoading: false,
    });

    render(<UpdateProfileForm onSuccess={mockOnSuccess} />);

    const file = new File(['avatar-content'], 'avatar.png', { type: 'image/png' });
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;

    await user.upload(fileInput, file);

    await waitFor(() => {
      expect(URL.createObjectURL).toHaveBeenCalledWith(file);
    });
  });

  it('triggers file input click when choose photo button is clicked', async () => {
    const user = userEvent.setup();
    mockGetUserProfileQuery.mockReturnValue({
      data: { name: 'John Doe', email: 'john@example.com' },
      isLoading: false,
    });

    render(<UpdateProfileForm />);

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    const clickSpy = vi.spyOn(fileInput, 'click');

    const choosePhotoButton = screen.getByRole('button', { name: 'Choose photo' });
    await user.click(choosePhotoButton);

    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  it('renders fallback "?" when user name is missing', () => {
    mockGetUserProfileQuery.mockReturnValue({
      data: { name: '', email: 'no-name@example.com' },
      isLoading: false,
    });

    render(<UpdateProfileForm />);

    expect(screen.getByText('?')).toBeInTheDocument();
  });

  it('handles submission with selected avatar file', async () => {
    const user = userEvent.setup();
    mockGetUserProfileQuery.mockReturnValue({
      data: { name: 'John Doe', email: 'john@example.com' },
      isLoading: false,
    });
    mockUpdateProfile.mockReturnValue({
      unwrap: () => Promise.resolve({ success: true }),
    });

    render(<UpdateProfileForm onSuccess={mockOnSuccess} />);

    const file = new File(['avatar-content'], 'avatar.png', { type: 'image/png' });
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;

    await user.upload(fileInput, file);

    const submitButton = screen.getByRole('button', { name: 'Save' });
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockUpdateProfile).toHaveBeenCalledTimes(1);
      const formDataArg = mockUpdateProfile.mock.calls[0][0] as FormData;
      expect(formDataArg.get('avatar')).toBeInstanceOf(File);
    });
  });
});
