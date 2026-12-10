// Support file for Cypress E2E tests.
// This file is loaded before each spec file.

import './commands';

// The sidebar of every authenticated page loads the recent notes. Specs run without a backend,
// so stub it by default; a spec can override it with its own cy.intercept.
beforeEach(() => {
  cy.intercept('GET', /\/rest\/notes\/recent/, { statusCode: 200, body: [] });
});
