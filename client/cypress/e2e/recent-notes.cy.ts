/**
 * E2E tests for the "Recent notes" sidebar section.
 */

const mockUser = {
  userId: 1,
  name: 'Test User',
  email: 'test@example.com',
  admin: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  gravatarImageUrl: '',
  lang: 'en'
};

const buildNote = (id: number, title: string, description: string) => ({
  id,
  title,
  description,
  url: null,
  tags: [],
  lastUpdate: '1 hour ago',
  shared: false,
  shareToken: null,
  archived: false
});

// Already ordered the way the server returns them: most recently updated first.
const recentNotes = [
  buildNote(30, 'Newest note', 'Newest body'),
  buildNote(20, 'Middle note', 'Middle body'),
  buildNote(10, 'Oldest note', 'Oldest body')
];

describe('Recent notes sidebar', () => {
  beforeEach(() => {
    cy.intercept('GET', /\/rest\/user-sessions\/refresh/, {
      statusCode: 200,
      body: { token: 'fake-jwt-token', ...mockUser }
    });
    cy.intercept('GET', /\/rest\/users\/me/, { statusCode: 200, body: mockUser });
    cy.intercept('GET', /\/rest\/home\/tasks\/tags/, { statusCode: 200, body: [] });
    // The Home window only holds the newest note: the older ones must open by id.
    cy.intercept('GET', /\/rest\/home\/items/, {
      statusCode: 200,
      body: { tasks: [], notes: [recentNotes[0]] }
    });
    cy.intercept('GET', /\/rest\/notes\/recent/, { statusCode: 200, body: recentNotes }).as('getRecent');
    cy.intercept('GET', /\/rest\/notes\/\d+/, (req) => {
      const id = Number(req.url.split('/').pop());
      req.reply({ statusCode: 200, body: recentNotes.find(n => n.id === id) });
    }).as('getNote');

    cy.visit('/home', {
      onBeforeLoad(win) {
        win.localStorage.setItem('TASKNOTE-TOKEN', 'fake-jwt-token');
        win.localStorage.setItem('TASKNOTE-USER', JSON.stringify(mockUser));
        win.localStorage.setItem('SIDEBAR_COLLAPSED', 'false');
      }
    });
    cy.wait('@getRecent');
  });

  it('lists the recent notes in the order returned by the server', () => {
    cy.get('[data-testid="recent-notes"] a')
      .should('have.length', 3)
      .then($links => {
        expect([...$links].map(a => a.textContent)).to.deep.eq(['Newest note', 'Middle note', 'Oldest note']);
      });
  });

  it('opens the note modal, not the editor, when a note is clicked', () => {
    cy.get('[data-testid="recent-notes"]').contains('a', 'Oldest note').click();

    cy.wait('@getNote');
    cy.get('[data-testid="modal-header-title"]').should('have.text', 'Oldest note');
    cy.location('pathname').should('eq', '/home');
    cy.location('search').should('eq', '');
  });

  it('shows nothing about the recent notes once the sidebar is collapsed', () => {
    cy.get('[aria-label="Collapse sidebar"]').click();

    cy.get('.sidebar-collapsed').should('exist');
    cy.get('[data-testid="recent-notes"]').should('not.exist');
    cy.get('.sidebar').should('not.contain.text', 'Recent notes');
    cy.get('.sidebar').should('not.contain.text', 'Newest note');
  });
});
