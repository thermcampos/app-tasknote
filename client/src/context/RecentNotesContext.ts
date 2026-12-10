import { createContext } from 'react';
import { NoteResponse } from '../types/NoteResponse';

export interface RecentNotesContextData {
  recentNotes: NoteResponse[];
  refreshRecentNotes: () => Promise<void>;
}

const RecentNotesContext = createContext<RecentNotesContextData>({
  recentNotes: [],
  refreshRecentNotes: () => Promise.resolve()
});

export default RecentNotesContext;
