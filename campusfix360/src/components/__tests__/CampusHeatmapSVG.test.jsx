import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import CampusHeatmapSVG from '../CampusHeatmapSVG';

const SAMPLE_COMPLAINTS = [
  {
    complaintId: 'CF-2026-0001',
    title: 'Sparking panel',
    location: 'Library',
    status: 'Submitted',
    priority: 'Critical',
    priorityScore: 90,
  },
  {
    complaintId: 'CF-2026-0002',
    title: 'Broken bench',
    location: 'Main Block',
    status: 'Resolved',
    priority: 'Low',
    priorityScore: 15,
  },
];

describe('CampusHeatmapSVG', () => {
  it('renders all 9 campus buildings and open issue counts', () => {
    render(
      <CampusHeatmapSVG
        complaints={SAMPLE_COMPLAINTS}
        selectedLocation="All"
        onSelectLocation={vi.fn()}
      />
    );
    expect(screen.getByText('Library')).toBeInTheDocument();
    expect(screen.getByText('Main Block')).toBeInTheDocument();
    expect(screen.getByText('Hostel A')).toBeInTheDocument();
    expect(screen.getByText('1 open issue')).toBeInTheDocument();
  });

  it('calls onSelectLocation when a building is clicked', () => {
    const onSelect = vi.fn();
    render(
      <CampusHeatmapSVG
        complaints={SAMPLE_COMPLAINTS}
        selectedLocation="All"
        onSelectLocation={onSelect}
      />
    );
    fireEvent.click(screen.getByText('Library'));
    expect(onSelect).toHaveBeenCalledWith('Library');
  });
});
