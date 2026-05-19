import FrameworksPage from '@/components/pages/FrameworksPage.vue';
import { minimalKeycloakMock } from '@ct/testUtils/Keycloak';
import { getMountingFunction } from '@ct/testUtils/Mount';
import { interceptSpecificationServiceCalls } from '@ct/testUtils/FrameworkTestData';
import router from '@/router';

describe('FrameworksPage', () => {
  const keycloak = minimalKeycloakMock({ authenticated: true });
  const mountPage = getMountingFunction({ keycloak, router });

  it('renders sidebar, tree, and detail panel', () => {
    interceptSpecificationServiceCalls();
    void router.push('/frameworks/mock-fw-1');

    mountPage(
      // @ts-ignore
      FrameworksPage,
      {}
    );

    cy.wait('@getFrameworks');
    cy.wait('@getFrameworkDetail1');

    // Sidebar visible with framework names
    cy.contains('Mock Framework One').should('be.visible');
    cy.contains('Mock Framework Two').should('be.visible');

    // Tree visible with top-level categories
    cy.contains('Environmental').should('be.visible');
    cy.contains('Social').should('be.visible');

    // Detail panel shows placeholder
    cy.contains('Select a data point to view details').should('be.visible');
  });

  it('auto-selects first framework when none specified in route', () => {
    interceptSpecificationServiceCalls();
    void router.push('/frameworks');

    mountPage(
      // @ts-ignore
      FrameworksPage,
      {}
    );

    cy.wait('@getFrameworks');

    // Should redirect to the first framework
    cy.url().should('include', '/frameworks/mock-fw-1');
  });

  it('selecting a different framework updates the tree', () => {
    interceptSpecificationServiceCalls();
    void router.push('/frameworks/mock-fw-1');

    mountPage(
      // @ts-ignore
      FrameworksPage,
      {}
    );

    cy.wait('@getFrameworks');
    cy.wait('@getFrameworkDetail1');

    // Verify first framework's tree is shown
    cy.contains('Environmental').should('be.visible');

    // Click second framework in sidebar
    cy.contains('Mock Framework Two').click();

    cy.wait('@getFrameworkDetail2');

    // Second framework's tree should now be shown
    cy.contains('Governance').should('be.visible');
    // First framework's categories should be gone
    cy.contains('Environmental').should('not.exist');
  });

  it('clicking a data point shows its details in the panel', () => {
    interceptSpecificationServiceCalls();
    void router.push('/frameworks/mock-fw-1');

    mountPage(
      // @ts-ignore
      FrameworksPage,
      {}
    );

    // Wait for the tree to render
    cy.contains('Environmental').should('be.visible');

    // Expand all nodes to reveal leaves
    cy.get('.framework-tree__toolbar-btn').first().click();

    // Click a leaf data point
    cy.contains('Scope 1 GHG Emissions').click();

    // Detail panel should show the data point info
    cy.get('.detail-panel__title').should('contain.text', 'Scope 1 GHG Emissions');
    cy.contains('Total scope 1 greenhouse gas emissions in tonnes.').should('be.visible');

    // URL should reflect the selection
    cy.url().should('include', '/frameworks/mock-fw-1/dp-scope1');
  });
});
