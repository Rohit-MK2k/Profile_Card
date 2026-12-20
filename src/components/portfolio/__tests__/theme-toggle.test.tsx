/** @jest-environment jsdom */
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '../../theme-provider';
import { ThemeToggle } from '../theme-toggle';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = '';
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: jest.fn().mockReturnValue({
      matches: false,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    }),
  });
  const reportError = console.error;
  jest.spyOn(console, 'error').mockImplementation((message, ...args) => {
    // next-themes emits its initialization script during rendering.
    if (typeof message === 'string' && message.startsWith('Encountered a script tag while rendering React component')) return;
    reportError(message, ...args);
  });
});

afterEach(() => jest.restoreAllMocks());

describe('ThemeToggle', () => {
  it('switches between light and dark and saves the selection', async () => {
    const user = userEvent.setup();
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
    await waitFor(() => expect(document.documentElement).toHaveClass('light'));
    await user.click(screen.getByRole('button', { name: 'Toggle color theme' }));
    await waitFor(() => expect(document.documentElement).toHaveClass('dark'));
    expect(localStorage.getItem('theme')).toBe('dark');
    await user.click(screen.getByRole('button', { name: 'Toggle color theme' }));
    await waitFor(() => expect(document.documentElement).toHaveClass('light'));
    expect(localStorage.getItem('theme')).toBe('light');
  });
});
