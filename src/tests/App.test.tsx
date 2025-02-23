
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import * as rtl from '@testing-library/react';
import App from '../App';

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />);
    expect(rtl.screen.getByRole('main')).toBeInTheDocument();
  });
});
