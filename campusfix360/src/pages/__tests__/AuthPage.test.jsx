import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AuthPage from '../AuthPage';

vi.mock('../../lib/auth', () => ({
  useAuth: () => ({
    login: vi.fn(),
    loginDemo: vi.fn().mockResolvedValue({ name: 'Aarav Mehta', role: 'student' }),
    register: vi.fn(),
  }),
}));

vi.mock('../../components/ToastProvider', () => ({
  useToast: () => ({ showToast: vi.fn() }),
}));

describe('AuthPage', () => {
  it('shows validation error for invalid email', () => {
    render(
      <MemoryRouter>
        <AuthPage />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Sign In as Student/i }));
    expect(
      screen.getByText(/Please enter a valid campus email address/i)
    ).toBeInTheDocument();
  });

  it('renders one-click Demo Student and Demo Admin buttons', () => {
    render(
      <MemoryRouter>
        <AuthPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('button', { name: /Login as Demo Student/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Login as Demo Admin/i })).toBeInTheDocument();
  });
});
