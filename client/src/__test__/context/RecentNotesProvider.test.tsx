import React, { useContext } from 'react';
import { render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import RecentNotesProvider from '../../context/RecentNotesProvider';
import RecentNotesContext from '../../context/RecentNotesContext';
import AuthContext from '../../context/AuthContext';
import api from '../../api-service/api';

vi.mock('../../api-service/api', () => ({
  default: { getJSON: vi.fn() }
}));

const authValue = (userId?: number) => ({
  signed: userId !== undefined,
  loading: false,
  user: userId === undefined ? undefined : { userId },
  checkCurrentAuthUser: vi.fn(),
  signIn: vi.fn(),
  signOut: vi.fn(),
  register: vi.fn(),
  isAdmin: false,
  updateUser: vi.fn()
}) as unknown as React.ContextType<typeof AuthContext>;

function Probe(): React.ReactNode {
  const { recentNotes, refreshRecentNotes } = useContext(RecentNotesContext);
  return (
    <div>
      <span data-testid="titles">{recentNotes.map(n => n.title).join(',')}</span>
      <button onClick={() => void refreshRecentNotes()}>refresh</button>
    </div>
  );
}

const renderProvider = (userId?: number) => render(
  <AuthContext.Provider value={authValue(userId)}>
    <RecentNotesProvider>
      <Probe />
    </RecentNotesProvider>
  </AuthContext.Provider>
);

describe('RecentNotesProvider', () => {
  beforeEach(() => {
    vi.mocked(api.getJSON).mockReset();
  });

  it('loads the 10 most recent notes when a user is signed in', async () => {
    vi.mocked(api.getJSON).mockResolvedValue([{ id: 2, title: 'B' }, { id: 1, title: 'A' }]);

    const { getByTestId } = renderProvider(1);

    await waitFor(() => expect(getByTestId('titles').textContent).toBe('B,A'));
    expect(api.getJSON).toHaveBeenCalledWith(expect.stringMatching(/\/rest\/notes\/recent\?limit=10$/));
  });

  it('does not fetch without a signed user', () => {
    const { getByTestId } = renderProvider(undefined);

    expect(api.getJSON).not.toHaveBeenCalled();
    expect(getByTestId('titles').textContent).toBe('');
  });

  it('keeps the last known list when a refresh fails', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.mocked(api.getJSON).mockResolvedValueOnce([{ id: 1, title: 'A' }]);
    const { getByTestId, getByText } = renderProvider(1);
    await waitFor(() => expect(getByTestId('titles').textContent).toBe('A'));

    vi.mocked(api.getJSON).mockRejectedValueOnce(new Error('boom'));
    getByText('refresh').click();

    await waitFor(() => expect(api.getJSON).toHaveBeenCalledTimes(2));
    expect(getByTestId('titles').textContent).toBe('A');
  });
});
