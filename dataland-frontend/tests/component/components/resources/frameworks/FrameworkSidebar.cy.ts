import FrameworkSidebar from '@/components/resources/frameworks/FrameworkSidebar.vue';
import { minimalKeycloakMock } from '@ct/testUtils/Keycloak';
import { getMountingFunction } from '@ct/testUtils/Mount';
import { mockFrameworkList } from '@ct/testUtils/FrameworkTestData';

describe('FrameworkSidebar', () => {
  const keycloak = minimalKeycloakMock({ authenticated: true });
  const mountSidebar = getMountingFunction({ keycloak });

  it('renders all framework names from the provided list', () => {
    mountSidebar(
      // @ts-ignore
      FrameworkSidebar,
      {
        props: {
          frameworks: mockFrameworkList,
          isLoading: false,
          selectedFrameworkId: undefined,
          isCollapsed: false,
        },
      }
    );

    cy.contains('Mock Framework One').should('be.visible');
    cy.contains('Mock Framework Two').should('be.visible');
  });

  it('highlights the selected framework with active class', () => {
    mountSidebar(
      // @ts-ignore
      FrameworkSidebar,
      {
        props: {
          frameworks: mockFrameworkList,
          isLoading: false,
          selectedFrameworkId: 'mock-fw-1',
          isCollapsed: false,
        },
      }
    );

    cy.get('.framework-sidebar__item--active').should('have.length', 1);
    cy.get('.framework-sidebar__item--active').should('contain.text', 'Mock Framework One');
  });

  it('shows skeleton loaders when isLoading is true', () => {
    mountSidebar(
      // @ts-ignore
      FrameworkSidebar,
      {
        props: {
          frameworks: [],
          isLoading: true,
          selectedFrameworkId: undefined,
          isCollapsed: false,
        },
      }
    );

    cy.get('.framework-sidebar__skeleton-item').should('have.length.greaterThan', 0);
    cy.contains('Mock Framework One').should('not.exist');
  });

  it('shows first letters and dot indicators when collapsed', () => {
    mountSidebar(
      // @ts-ignore
      FrameworkSidebar,
      {
        props: {
          frameworks: mockFrameworkList,
          isLoading: false,
          selectedFrameworkId: 'mock-fw-1',
          isCollapsed: true,
        },
      }
    );

    cy.get('.framework-sidebar__rail-letter').should('have.length', 2);
    cy.get('.framework-sidebar__rail-letter').first().should('have.text', 'M');
    cy.get('.framework-sidebar__rail-indicator').should('have.length', 2);
    cy.contains('Mock Framework One').should('not.exist');
  });

  it('highlights the active item in collapsed state', () => {
    mountSidebar(
      // @ts-ignore
      FrameworkSidebar,
      {
        props: {
          frameworks: mockFrameworkList,
          isLoading: false,
          selectedFrameworkId: 'mock-fw-1',
          isCollapsed: true,
        },
      }
    );

    cy.get('.framework-sidebar__rail-item--active').should('have.length', 1);
  });

  it('displays the Frameworks title in expanded state', () => {
    mountSidebar(
      // @ts-ignore
      FrameworkSidebar,
      {
        props: {
          frameworks: mockFrameworkList,
          isLoading: false,
          selectedFrameworkId: undefined,
          isCollapsed: false,
        },
      }
    );

    cy.get('.framework-sidebar__title').should('contain.text', 'Frameworks');
  });
});
