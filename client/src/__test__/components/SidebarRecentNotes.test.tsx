import React from 'react';
import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import { I18nextProvider } from 'react-i18next';
import Sidebar from '../../components/Sidebar';
import AuthContext from '../../context/AuthContext';
import SidebarContext from '../../context/SidebarContext';
import RecentNotesContext from '../../context/RecentNotesContext';
import { NoteResponse } from '../../types/NoteResponse';
import i18n from '../../i18n';

const authContextMock = {
  signed: true,
  loading: false,
  user: {
    userId: 1,
    name: 'Ricardo',
    email: 'ricardo@campos.com',
    admin: false,
    createdAt: new Date(),
    gravatarImageUrl: 'http://url.com'
  },
  checkCurrentAuthUser: vi.fn(),
  signIn: vi.fn(),
  signOut: vi.fn(),
  register: vi.fn(),
  isAdmin: false,
  updateUser: vi.fn()
};

const buildNote = (id: number, title: string): NoteResponse => ({
  id,
  title,
  description: '',
  url: null,
  tags: [],
  lastUpdate: '1 hour ago',
  shared: false,
  shareToken: null,
  archived: false
});

const notes = [buildNote(3, 'Third note'), buildNote(2, 'Second note'), buildNote(1, 'First note')];

const renderSidebar = (isCollapsed: boolean, recentNotes: NoteResponse[] = notes) => {
  const sidebarContext = {
    currentPage: '/home',
    setNewPage: vi.fn(),
    isCollapsed,
    toggleCollapsed: vi.fn()
  };
  const setIsMobileOpen = vi.fn();
  const view = render(
    <MemoryRouter>
      <AuthContext.Provider value={authContextMock}>
        <I18nextProvider i18n={i18n}>
          <SidebarContext.Provider value={sidebarContext}>
            <RecentNotesContext.Provider value={{ recentNotes, refreshRecentNotes: vi.fn() }}>
              <Sidebar isMobileOpen={false} setIsMobileOpen={setIsMobileOpen} />
            </RecentNotesContext.Provider>
          </SidebarContext.Provider>
        </I18nextProvider>
      </AuthContext.Provider>
    </MemoryRouter>
  );
  return { ...view, setIsMobileOpen, sidebarContext };
};

describe('Sidebar recent notes', () => {
  afterEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('lists the notes in the given order, linking each one to the Home modal', () => {
    const { getByTestId } = renderSidebar(false);
    const links = Array.from(getByTestId('recent-notes').querySelectorAll('a'));

    expect(links.map(a => a.textContent)).toEqual(['Third note', 'Second note', 'First note']);
    expect(links.map(a => a.getAttribute('href'))).toEqual([
      '/home?note=3',
      '/home?note=2',
      '/home?note=1'
    ]);
  });

  it('renders nothing about the recent notes when the sidebar is collapsed', () => {
    const { container, queryByTestId, queryByText } = renderSidebar(true);

    expect(queryByTestId('recent-notes')).toBeNull();
    expect(queryByText('Recent notes')).toBeNull();
    expect(queryByText('Third note')).toBeNull();
    expect(container.querySelector('a[href^="/home?note="]')).toBeNull();
    expect(container.querySelector('[title="Third note"]')).toBeNull();
  });

  it('renders no section when there are no recent notes', () => {
    const { queryByTestId } = renderSidebar(false, []);
    expect(queryByTestId('recent-notes')).toBeNull();
  });

  it('closes the mobile drawer and selects Home when a note is clicked', () => {
    const { getByText, setIsMobileOpen, sidebarContext } = renderSidebar(false);
    getByText('Second note').click();

    expect(setIsMobileOpen).toHaveBeenCalledWith(false);
    expect(sidebarContext.setNewPage).toHaveBeenCalledWith('/home');
  });

  it.each([
    ['en', 'Recent notes'],
    ['es', 'Notas recientes'],
    ['pt_br', 'Notas recentes'],
    ['ru', 'Недавние заметки']
  ])('translates the section heading to %s', async (lang, heading) => {
    await i18n.changeLanguage(lang);
    const { getByRole } = renderSidebar(false);

    expect(getByRole('heading', { name: heading })).toBeDefined();
  });
});
