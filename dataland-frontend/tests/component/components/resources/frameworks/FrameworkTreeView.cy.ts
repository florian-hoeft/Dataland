import FrameworkTreeView from '@/components/resources/frameworks/FrameworkTreeView.vue';
import { minimalKeycloakMock } from '@ct/testUtils/Keycloak';
import { getMountingFunction } from '@ct/testUtils/Mount';
import { mockFrameworkDetail, buildMockDataPointTypesMap } from '@ct/testUtils/FrameworkTestData';

describe('FrameworkTreeView', () => {
  const keycloak = minimalKeycloakMock({ authenticated: true });
  const mountTree = getMountingFunction({ keycloak });
  const dataPointTypesMap = buildMockDataPointTypesMap();

  it('renders tree nodes from a framework schema', () => {
    mountTree(
      // @ts-ignore
      FrameworkTreeView,
      {
        props: {
          frameworkDetail: mockFrameworkDetail,
          dataPointTypesMap,
          isLoading: false,
          selectedDataPointId: undefined,
        },
      }
    );

    cy.contains('Environmental').should('be.visible');
    cy.contains('Social').should('be.visible');
  });

  it('shows skeleton loader when isLoading is true', () => {
    mountTree(
      // @ts-ignore
      FrameworkTreeView,
      {
        props: {
          frameworkDetail: undefined,
          dataPointTypesMap: new Map(),
          isLoading: true,
          selectedDataPointId: undefined,
        },
      }
    );

    cy.get('.framework-tree__skeleton-item').should('have.length.greaterThan', 0);
  });

  it('shows empty state when no frameworkDetail is provided', () => {
    mountTree(
      // @ts-ignore
      FrameworkTreeView,
      {
        props: {
          frameworkDetail: undefined,
          dataPointTypesMap: new Map(),
          isLoading: false,
          selectedDataPointId: undefined,
        },
      }
    );

    cy.contains('Select a framework to explore its structure').should('be.visible');
  });

  it('displays data point names from the resolved map', () => {
    mountTree(
      // @ts-ignore
      FrameworkTreeView,
      {
        props: {
          frameworkDetail: mockFrameworkDetail,
          dataPointTypesMap,
          isLoading: false,
          selectedDataPointId: undefined,
        },
      }
    );

    // Expand all nodes to reveal leaves
    cy.get('.framework-tree__toolbar-btn').first().click();
    cy.contains('Scope 1 GHG Emissions').should('be.visible');
    cy.contains('Scope 2 GHG Emissions').should('be.visible');
    cy.contains('Number of Employees').should('be.visible');
  });

  it('expand all button expands all category nodes', () => {
    mountTree(
      // @ts-ignore
      FrameworkTreeView,
      {
        props: {
          frameworkDetail: mockFrameworkDetail,
          dataPointTypesMap,
          isLoading: false,
          selectedDataPointId: undefined,
        },
      }
    );

    // Click expand all
    cy.get('.framework-tree__toolbar-btn').first().click();

    // All leaves should now be visible
    cy.contains('Scope 1 GHG Emissions').should('be.visible');
    cy.contains('Scope 2 GHG Emissions').should('be.visible');
    cy.contains('Number of Employees').should('be.visible');
  });

  it('collapse all button collapses all nodes', () => {
    mountTree(
      // @ts-ignore
      FrameworkTreeView,
      {
        props: {
          frameworkDetail: mockFrameworkDetail,
          dataPointTypesMap,
          isLoading: false,
          selectedDataPointId: undefined,
        },
      }
    );

    // Expand all first
    cy.get('.framework-tree__toolbar-btn').first().click();
    cy.contains('Scope 1 GHG Emissions').should('be.visible');

    // Then collapse all
    cy.get('.framework-tree__toolbar-btn').last().click();
    cy.contains('Scope 1 GHG Emissions').should('not.exist');
  });

  it('search filters tree nodes', () => {
    mountTree(
      // @ts-ignore
      FrameworkTreeView,
      {
        props: {
          frameworkDetail: mockFrameworkDetail,
          dataPointTypesMap,
          isLoading: false,
          selectedDataPointId: undefined,
        },
      }
    );

    // Expand all first so nodes are visible
    cy.get('.framework-tree__toolbar-btn').first().click();

    // Type in search
    cy.get('.framework-tree-search__input').type('Employees');

    // Wait for debounce
    cy.wait(400);

    // Only the matching branch should remain
    cy.contains('Number of Employees').should('be.visible');
    cy.contains('Scope 1 GHG Emissions').should('not.exist');
  });
});
