
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import * as rtl from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Index from '../pages/Index';
import { supabase } from '../integrations/supabase/client';
import { AuthApiError } from '@supabase/supabase-js';

vi.mock('../integrations/supabase/client', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
      signUp: vi.fn(),
      signInWithPassword: vi.fn()
    }
  }
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn()
  };
});

describe('Index Component', () => {
  beforeEach(() => {
    vi.mocked(supabase.auth.getSession).mockResolvedValue({
      data: { session: null },
      error: null
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should render the login form with all required elements by default', async () => {
    render(
      <BrowserRouter>
        <Index />
      </BrowserRouter>
    );
    
    await rtl.waitFor(() => {
      expect(rtl.screen.getByRole('heading', { name: /login/i })).toBeInTheDocument();
      expect(rtl.screen.getByRole('textbox', { name: /email/i })).toBeInTheDocument();
      expect(rtl.screen.getByLabelText(/password/i)).toBeInTheDocument();
    });
  });

  it('should switch between login and signup modes when toggle button is clicked', async () => {
    render(
      <BrowserRouter>
        <Index />
      </BrowserRouter>
    );

    await rtl.waitFor(() => {
      const switchButton = rtl.screen.getByRole('button', { name: /need an account\? sign up/i });
      rtl.fireEvent.click(switchButton);
    });

    expect(rtl.screen.getByRole('heading', { name: /create account/i })).toBeInTheDocument();
    expect(rtl.screen.getByRole('button', { name: /already have an account\? login/i })).toBeInTheDocument();
  });

  it('should successfully log in user with valid credentials', async () => {
    const mockSession = {
      access_token: 'mock-access-token',
      refresh_token: 'mock-refresh-token',
      expires_in: 3600,
      token_type: 'bearer',
      user: {
        id: '123',
        app_metadata: {},
        user_metadata: {},
        aud: 'authenticated',
        created_at: '2023-01-01T00:00:00.000Z'
      }
    };

    vi.mocked(supabase.auth.signInWithPassword).mockResolvedValueOnce({
      data: { user: mockSession.user, session: mockSession },
      error: null
    });

    render(
      <BrowserRouter>
        <Index />
      </BrowserRouter>
    );

    await rtl.waitFor(() => {
      const emailInput = rtl.screen.getByRole('textbox', { name: /email/i });
      const passwordInput = rtl.screen.getByLabelText(/password/i);
      
      rtl.fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      rtl.fireEvent.change(passwordInput, { target: { value: 'password123' } });

      const loginButton = rtl.screen.getByRole('button', { name: /login/i });
      rtl.fireEvent.click(loginButton);
    });

    await rtl.waitFor(() => {
      expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123'
      });
    });
  });

  it('should display error message when login fails', async () => {
    const mockAuthError = new AuthApiError('Invalid credentials', 401, 'invalid_credentials');

    vi.mocked(supabase.auth.signInWithPassword).mockResolvedValueOnce({
      data: { user: null, session: null },
      error: mockAuthError
    });

    render(
      <BrowserRouter>
        <Index />
      </BrowserRouter>
    );

    await rtl.waitFor(() => {
      const emailInput = rtl.screen.getByRole('textbox', { name: /email/i });
      const passwordInput = rtl.screen.getByLabelText(/password/i);

      rtl.fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      rtl.fireEvent.change(passwordInput, { target: { value: 'wrongpassword' } });

      const loginButton = rtl.screen.getByRole('button', { name: /login/i });
      rtl.fireEvent.click(loginButton);
    });

    await rtl.waitFor(() => {
      expect(rtl.screen.getByText('Invalid credentials')).toBeInTheDocument();
    });
  });
});
