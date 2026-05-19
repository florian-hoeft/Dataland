import DataPointDetailPanel from '@/components/resources/frameworks/DataPointDetailPanel.vue';
import { minimalKeycloakMock } from '@ct/testUtils/Keycloak';
import { getMountingFunction } from '@ct/testUtils/Mount';
import {
  buildMockDataPointTypesMap,
  interceptSpecificationServiceCalls,
} from '@ct/testUtils/FrameworkTestData';
import router from '@/router';

describe('DataPointDetailPanel', () => {
  const keycloak = minimalKeycloakMock({ authenticated: true });
  const mountPanel = getMountingFunction({ keycloak, router });
  const dataPointTypesMap = buildMockDataPointTypesMap();

  it('shows placeholder when no data point is selected', () => {
    mountPanel(
      // @ts-ignore
      DataPointDetailPanel,
      {
        props: {
          dataPointTypeId: undefined,
          dataPointTypesMap,
          frameworkId: 'mock-fw-1',
        },
      }
    );

    cy.contains('Select a data point to view details').should('be.visible');
  });

  it('displays data point name and definition', () => {
    interceptSpecificationServiceCalls();

    mountPanel(
      // @ts-ignore
      DataPointDetailPanel,
      {
        props: {
          dataPointTypeId: 'dp-scope1',
          dataPointTypesMap,
          frameworkId: 'mock-fw-1',
        },
      }
    );

    cy.contains('Scope 1 GHG Emissions').should('be.visible');
    cy.contains('Total scope 1 greenhouse gas emissions in tonnes.').should('be.visible');
  });

  it('displays the schema key', () => {
    interceptSpecificationServiceCalls();

    mountPanel(
      // @ts-ignore
      DataPointDetailPanel,
      {
        props: {
          dataPointTypeId: 'dp-scope1',
          dataPointTypesMap,
          frameworkId: 'mock-fw-1',
        },
      }
    );

    cy.get('.detail-panel__code').should('contain.text', 'dp-scope1');
  });

  it('displays constraints when available', () => {
    interceptSpecificationServiceCalls();

    mountPanel(
      // @ts-ignore
      DataPointDetailPanel,
      {
        props: {
          dataPointTypeId: 'dp-scope1',
          dataPointTypesMap,
          frameworkId: 'mock-fw-1',
        },
      }
    );

    cy.contains('Must be non-negative').should('be.visible');
    cy.contains('Value in tonnes CO2e').should('be.visible');
  });

  it('displays base type information after loading', () => {
    interceptSpecificationServiceCalls();

    mountPanel(
      // @ts-ignore
      DataPointDetailPanel,
      {
        props: {
          dataPointTypeId: 'dp-scope1',
          dataPointTypesMap,
          frameworkId: 'mock-fw-1',
        },
      }
    );

    cy.wait('@getBaseType');
    cy.contains('Extended Decimal').should('be.visible');
    cy.contains('A decimal number with optional quality indicators.').should('be.visible');
  });

  it('displays used by framework tags', () => {
    interceptSpecificationServiceCalls();

    mountPanel(
      // @ts-ignore
      DataPointDetailPanel,
      {
        props: {
          dataPointTypeId: 'dp-scope1',
          dataPointTypesMap,
          frameworkId: 'mock-fw-1',
        },
      }
    );

    cy.get('.detail-panel__tag').should('have.length', 2);
    cy.get('.detail-panel__tag').first().should('contain.text', 'mock-fw-1');
    cy.get('.detail-panel__tag').last().should('contain.text', 'mock-fw-2');
  });

  it('navigates to framework with data point preserved when clicking used by tag', () => {
    interceptSpecificationServiceCalls();
    cy.spy(router, 'push').as('routerPush');

    mountPanel(
      // @ts-ignore
      DataPointDetailPanel,
      {
        props: {
          dataPointTypeId: 'dp-scope1',
          dataPointTypesMap,
          frameworkId: 'mock-fw-1',
        },
      }
    );

    cy.get('.detail-panel__tag').contains('mock-fw-2').click();
    cy.get('@routerPush').should('have.been.calledWith', '/frameworks/mock-fw-2/dp-scope1');
  });
});
