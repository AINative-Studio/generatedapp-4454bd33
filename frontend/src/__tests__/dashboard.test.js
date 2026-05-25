import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Dashboard from '../components/Dashboard';

// Mock fetch globally
global.fetch = jest.fn();

describe('Dashboard Component', () => {
  beforeEach(() => {
    global.fetch.mockClear();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('renders dashboard container with correct testid', () => {
    render(<Dashboard />);
    
    const container = screen.getByTestId('dashboard-container');
    expect(container).toBeInTheDocument();
  });

  test('displays loading state while fetching data', () => {
    global.fetch.mockImplementationOnce(() =>
      new Promise(resolve => 
        setTimeout(() => resolve({
          ok: true,
          json: () => Promise.resolve({ tasks: [], analytics: {} })
        }), 100)
      )
    );

    render(<Dashboard />);
    
    expect(screen.getByText('Loading dashboard...')).toBeInTheDocument();
  });

  test('renders dashboard content after successful data fetch', async () => {
    const mockTasks = [
      { id: 1, title: 'Task 1', status: 'completed' },
      { id: 2, title: 'Task 2', status: 'pending' }
    ];
    
    const mockAnalytics = {
      totalTasks: 2,
      completedTasks: 1,
      teamMembers: 5
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ tasks: mockTasks, analytics: mockAnalytics })
    });

    render(<Dashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Task 1')).toBeInTheDocument();
      expect(screen.getByText('Task 2')).toBeInTheDocument();
      expect(screen.getByText('Total Tasks: 2')).toBeInTheDocument();
      expect(screen.getByText('Completed: 1')).toBeInTheDocument();
      expect(screen.getByText('Team Members: 5')).toBeInTheDocument();
    });
  });

  test('handles API error gracefully', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: () => Promise.resolve({ error: 'Server Error' })
    });

    render(<Dashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Failed to load dashboard data')).toBeInTheDocument();
    });
  });

  test('handles network error properly', async () => {
    global.fetch.mockRejectedValueOnce(new Error('Network Error'));

    render(<Dashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Failed to load dashboard data')).toBeInTheDocument();
    });
  });

  test('is accessible with proper semantic HTML', () => {
    render(<Dashboard />);
    
    const container = screen.getByTestId('dashboard-container');
    expect(container).toBeInTheDocument();
    expect(container).toHaveAttribute('role', 'main');
  });
});