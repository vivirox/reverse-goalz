import { describe, expect, it } from "vitest";
import '@testing-library/jest-dom';
import { render } from '@testing-library/react';
import React from 'react';

// Correctly import the AppShell component
import { AppShell } from '../../components/AppShell';

describe('App Shell', () => {
  it('should render shell components', () => {
    // Correct JSX syntax: Use the component directly without curly braces
    const { getByTestId } = render(<AppShell>Test content</AppShell>);
    
    // Check if the header, main, and footer are in the document
    expect(getByTestId('header')).toBeInTheDocument();
    expect(getByTestId('main')).toBeInTheDocument();
    expect(getByTestId('footer')).toBeInTheDocument();

  });
});