import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import DuplicateModal from '../DuplicateModal';

const MATCH = {
  complaint: {
    complaintId: 'CF-2026-0001',
    title: 'Sparking distribution board',
    description: 'Burning smell in reading hall',
    location: 'Library',
    status: 'In Progress',
    priority: 'Critical',
    supportCount: 14,
  },
  sharedKeywords: ['sparking', 'library'],
};

describe('DuplicateModal', () => {
  it('renders matching complaint details and triggers callbacks', () => {
    const onSupport = vi.fn();
    const onSubmitAnyway = vi.fn();
    const onClose = vi.fn();

    render(
      <DuplicateModal
        match={MATCH}
        onSupport={onSupport}
        onSubmitAnyway={onSubmitAnyway}
        onClose={onClose}
      />
    );

    expect(
      screen.getByText(/Similar complaint already reported by 14 students/i)
    ).toBeInTheDocument();
    expect(screen.getByText('CF-2026-0001')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Support existing/i }));
    expect(onSupport).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Submit anyway/i }));
    expect(onSubmitAnyway).toHaveBeenCalledTimes(1);
  });
});
