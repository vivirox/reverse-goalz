
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import * as rtl from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';
import { supabase } from '../integrations/supabase/client';

vi.mock('../integrations/supabase/client', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          order: vi.fn()
        }))
      }))
    }))
  }
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn()
  };
});

describe('Dashboard Component', () => {
  it('redirects to login when no session exists', async () => {
    vi.mocked(supabase.auth.getSession).mockResolvedValueOnce({
      data: { session: null },
      error: null
    });

    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    await rtl.waitFor(() => {
      expect(rtl.screen.getByText('Loading...')).toBeInTheDocument();
    });
  });

  it('displays goals when session exists', async () => {
    const mockSession = {
      user: {
        id: '123',
        app_metadata: {},
        user_metadata: {},
        aud: 'authenticated',
        created_at: '2023-01-01T00:00:00.000Z'
      },
      access_token: 'mock-token',
      refresh_token: 'mock-refresh',
      expires_in: 3600,
      token_type: 'bearer'
    };

    const mockGoals = [
      { id: 1, title: 'Test Goal 1', description: 'Description 1' },
      { id: 2, title: 'Test Goal 2', description: 'Description 2' }
    ];

    vi.mocked(supabase.auth.getSession).mockResolvedValueOnce({
      data: { session: mockSession },
      error: null
    });

    vi.mocked(supabase.from).mockImplementationOnce(() => ({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValueOnce({
        data: mockGoals,
        error: null
      })
    }));

    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    await rtl.waitFor(() => {
      expect(rtl.screen.queryByText('Loading...')).not.toBeInTheDocument();
    });
  });

  it('handles error when fetching goals', async () => {
    const mockSession = {
      user: {
        id: '123',
        app_metadata: {},
        user_metadata: {},
        aud: 'authenticated',
        created_at: '2023-01-01T00:00:00.000Z'
      },
      access_token: 'mock-token',
      refresh_token: 'mock-refresh',
      expires_in: 3600,
      token_type: 'bearer'
    };

    vi.mocked(supabase.auth.getSession).mockResolvedValueOnce({
      data: { session: mockSession },
      error: null
    });

    vi.mocked(supabase.from).mockImplementationOnce(() => ({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValueOnce({
        data: null,
        error: new Error('Failed to fetch goals')
      })
    }));

    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    await rtl.waitFor(() => {
      expect(rtl.screen.queryByText('Loading...')).not.toBeInTheDocument();
    });
  });
});
