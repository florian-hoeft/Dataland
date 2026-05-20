import { describeIf } from '@e2e/support/TestUtility';
import { getBaseUrl, uploader_name, uploader_pw } from '@e2e/utils/Cypress';

describeIf(
  'Framework link navigation',
  { executionEnvironments: ['developmentLocal', 'ci'] },
  () => {
    /**
     * US1 / FR-002: Clicking the DATA FRAMEWORK link navigates to the Frameworks tab
     * with the correct framework pre-selected (URL changes to /frameworks/<id>).
     *
     * US1 / FR-003 (negative): Clicking the DATA FRAMEWORK link must NOT navigate to
     * the dataset detail route (/companies/.../frameworks/.../dataId).
     */
    it('should navigate to the Frameworks tab when clicking a framework link in My Datasets', () => {
      cy.ensureLoggedIn(uploader_name, uploader_pw);
      cy.visit('/datasets');
      cy.get('[data-test="datasets-table"]').should('be.visible');

      cy.get('[data-test="framework-link"]')
        .first()
        .then(($link) => {
          const frameworkLabel = $link.text().trim();
          cy.log(`Clicking framework link: ${frameworkLabel}`);
        });

      // Intercept to assert dataset detail is NOT visited (FR-003 negative assertion)
      cy.intercept('/api/companies/*/frameworks/*/*').as('datasetDetail');

      cy.get('[data-test="framework-link"]').first().click();

      // Assert URL includes /frameworks/ and NOT a dataset detail path (FR-002)
      cy.url().should('include', '/frameworks/');
      cy.url().should('not.include', '/companies/');

      // Assert dataset detail API was NOT called (FR-003 negative)
      // eslint-disable-next-line cypress/no-unnecessary-waiting
      cy.wait(500);
      cy.get('@datasetDetail.all').should('have.length', 0);
    });

    /**
     * US1: Back button after clicking a framework link returns to My Datasets.
     */
    it('should allow navigating back to My Datasets via browser history after clicking a framework link', () => {
      cy.ensureLoggedIn(uploader_name, uploader_pw);
      cy.visit('/datasets');
      cy.get('[data-test="datasets-table"]').should('be.visible');

      cy.get('[data-test="framework-link"]').first().click();
      cy.url().should('include', '/frameworks/');

      cy.go('back');
      cy.url().should('eq', getBaseUrl() + '/datasets');
    });

    /**
     * US2 / FR-005: When the Frameworks tab loads a framework, all category nodes
     * in the tree are automatically expanded without any manual interaction.
     */
    it('should auto-expand all tree nodes when a framework loads on the Frameworks tab', () => {
      cy.ensureLoggedIn(uploader_name, uploader_pw);
      cy.visit('/frameworks');

      // Wait for the sidebar and tree to load
      cy.get('.framework-sidebar__list', { timeout: Cypress.env('long_timeout_in_ms') as number }).should(
        'be.visible'
      );
      cy.get('.framework-tree__tree', { timeout: Cypress.env('long_timeout_in_ms') as number }).should('be.visible');

      // Assert no tree togglers are in a collapsed state (all category nodes expanded, FR-005)
      cy.get('.p-tree-node-toggle-button[aria-expanded="false"]').should('not.exist');
    });

    /**
     * FR-006: Switching to a different framework also auto-expands its tree nodes.
     */
    it('should auto-expand tree nodes when switching between frameworks', () => {
      cy.ensureLoggedIn(uploader_name, uploader_pw);
      cy.visit('/frameworks');

      cy.get('.framework-sidebar__list', { timeout: Cypress.env('long_timeout_in_ms') as number }).should(
        'be.visible'
      );

      // Manually collapse all nodes first
      cy.get('[title="Collapse All"]').click();
      cy.get('.p-tree-node-toggle-button[aria-expanded="false"]').should('exist');

      // Switch to a second framework via the sidebar
      cy.get('.framework-sidebar__item').eq(1).click();
      cy.get('.framework-tree__tree', { timeout: Cypress.env('long_timeout_in_ms') as number }).should('be.visible');

      // New framework tree should be auto-expanded
      cy.get('.p-tree-node-toggle-button[aria-expanded="false"]').should('not.exist');
    });

    /**
     * FR-007: Manual Expand All / Collapse All toolbar buttons continue to work
     * after the auto-expand watcher is in place.
     */
    it('should still allow manual collapse and expand of the framework tree', () => {
      cy.ensureLoggedIn(uploader_name, uploader_pw);
      cy.visit('/frameworks');

      cy.get('.framework-tree__tree', { timeout: Cypress.env('long_timeout_in_ms') as number }).should('be.visible');
      // Auto-expand has fired — verify expanded state
      cy.get('.p-tree-node-toggle-button[aria-expanded="false"]').should('not.exist');

      // Collapse All
      cy.get('[title="Collapse All"]').click();
      cy.get('.p-tree-node-toggle-button[aria-expanded="false"]').should('exist');

      // Expand All
      cy.get('[title="Expand All"]').click();
      cy.get('.p-tree-node-toggle-button[aria-expanded="false"]').should('not.exist');
    });
  }
);
