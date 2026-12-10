import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import RecentNotesContext, { RecentNotesContextData } from './RecentNotesContext';
import AuthContext from './AuthContext';
import api from '../api-service/api';
import ApiConfig from '../api-service/apiConfig';
import { NoteResponse } from '../types/NoteResponse';

export const RECENT_NOTES_LIMIT = 10;

interface Props {
  children: React.ReactNode;
}

/**
 * Keeps the latest edited notes shown in the sidebar. Pages that change notes
 * must call `refreshRecentNotes` so the list does not go stale.
 *
 * @param {Props} props The provider props.
 * @returns {React.ReactNode} The provider.
 */
const RecentNotesProvider: React.FC<{ children: React.ReactNode }> = ({ children }: Props) => {
  const { user } = useContext(AuthContext);
  const userId = user?.userId;
  const [recentNotes, setRecentNotes] = useState<NoteResponse[]>([]);

  const refreshRecentNotes = useCallback(async (): Promise<void> => {
    if (userId === undefined) {
      setRecentNotes([]);
      return;
    }
    try {
      const response: NoteResponse[] = await api.getJSON(
        `${ApiConfig.notesUrl}/recent?limit=${RECENT_NOTES_LIMIT}`
      );
      setRecentNotes(response ?? []);
    }
    catch (e) {
      // The sidebar list is a convenience: keep the last known list on failure.
      console.warn(e instanceof Error ? e.message : e);
    }
  }, [userId]);

  useEffect(() => {
    void refreshRecentNotes();
  }, [refreshRecentNotes]);

  const contextValue: RecentNotesContextData = useMemo(
    () => ({ recentNotes, refreshRecentNotes }),
    [recentNotes, refreshRecentNotes]
  );

  return (
    <RecentNotesContext.Provider value={contextValue}>
      { children }
    </RecentNotesContext.Provider>
  );
};

export default RecentNotesProvider;
