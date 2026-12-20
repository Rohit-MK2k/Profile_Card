/** @jest-environment jsdom */
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SummaryForm } from '../summary-form';

const originalFetch = globalThis.fetch;
const fetchMock = jest.fn();

function response(data: unknown, ok = true) {
  return { ok, json: async () => data } as unknown as Response;
}

beforeEach(() => {
  globalThis.fetch = fetchMock;
  fetchMock.mockReset();
});

afterAll(() => {
  globalThis.fetch = originalFetch;
});

describe('SummaryForm', () => {
  it('rejects blank input without requesting a summary', async () => {
    const user = userEvent.setup();
    render(<SummaryForm />);
    await user.click(screen.getByRole('button', { name: 'Generate summary' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Paste a job description');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('shows progress, submits the JD and displays the result', async () => {
    let complete!: (value: Response) => void;
    fetchMock.mockReturnValue(new Promise<Response>(resolve => { complete = resolve; }));
    const user = userEvent.setup();
    render(<SummaryForm />);
    await user.type(screen.getByLabelText('Job description'), 'TypeScript engineer');
    await user.click(screen.getByRole('button', { name: 'Generate summary' }));
    expect(screen.getByRole('button', { name: 'Generating...' })).toBeDisabled();
    expect(screen.getByText('Generating your summary...')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith('/api/summary', expect.objectContaining({
      method: 'POST', body: JSON.stringify({ jobDescription: 'TypeScript engineer' }),
    }));
    await act(async () => complete(response({ summary: 'Backend engineer.', relevantSkills: [{ name: 'TypeScript' }] })));
    expect(await screen.findByText('Backend engineer.')).toBeInTheDocument();
    expect(screen.getByText('TypeScript')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByLabelText('Job description')).toHaveValue('');
    expect(screen.queryByText('Backend engineer.')).not.toBeInTheDocument();
  });

  it('shows an error and allows retry and reset', async () => {
    fetchMock.mockResolvedValue(response({}, false));
    const user = userEvent.setup();
    render(<SummaryForm />);
    await user.type(screen.getByLabelText('Job description'), 'Engineer');
    await user.click(screen.getByRole('button', { name: 'Generate summary' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Please try again');
    expect(screen.getByRole('button', { name: 'Generate summary' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
  });
});
