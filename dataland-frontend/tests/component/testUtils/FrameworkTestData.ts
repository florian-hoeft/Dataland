import type { SimpleFrameworkSpecification } from '@/composables/specifications/useFrameworkList';
import type { FrameworkSpecification } from '@/composables/specifications/useFrameworkDetail';
import type { DataPointTypeSpecification } from '@/composables/specifications/useDataPointType';
import type { DataPointBaseTypeSpecification } from '@/composables/specifications/useDataPointBaseType';

export const mockSchema = {
  environmental: {
    ghgEmissions: {
      scope1: { id: 'dp-scope1', ref: '/specifications/data-point-types/dp-scope1' },
      scope2: { id: 'dp-scope2', ref: '/specifications/data-point-types/dp-scope2' },
    },
  },
  social: {
    employees: { id: 'dp-employees', ref: '/specifications/data-point-types/dp-employees' },
  },
};

export const mockFrameworkList: SimpleFrameworkSpecification[] = [
  { framework: { id: 'mock-fw-1', ref: '/specifications/frameworks/mock-fw-1' }, name: 'Mock Framework One' },
  { framework: { id: 'mock-fw-2', ref: '/specifications/frameworks/mock-fw-2' }, name: 'Mock Framework Two' },
];

export const mockFrameworkDetail: FrameworkSpecification = {
  framework: { id: 'mock-fw-1', ref: '/specifications/frameworks/mock-fw-1' },
  name: 'Mock Framework One',
  businessDefinition: 'A mock framework for testing purposes.',
  schema: JSON.stringify(mockSchema),
  referencedReportJsonPath: null,
};

export const mockFrameworkDetailTwo: FrameworkSpecification = {
  framework: { id: 'mock-fw-2', ref: '/specifications/frameworks/mock-fw-2' },
  name: 'Mock Framework Two',
  businessDefinition: 'A second mock framework.',
  schema: JSON.stringify({
    governance: {
      board: { id: 'dp-board', ref: '/specifications/data-point-types/dp-board' },
    },
  }),
  referencedReportJsonPath: null,
};

export const mockDataPointScope1: DataPointTypeSpecification = {
  dataPointType: { id: 'dp-scope1', ref: '/specifications/data-point-types/dp-scope1' },
  name: 'Scope 1 GHG Emissions',
  businessDefinition: 'Total scope 1 greenhouse gas emissions in tonnes.',
  dataPointBaseType: { id: 'base-decimal', ref: '/specifications/data-point-base-types/base-decimal' },
  usedBy: [
    { id: 'mock-fw-1', ref: '/specifications/frameworks/mock-fw-1' },
    { id: 'mock-fw-2', ref: '/specifications/frameworks/mock-fw-2' },
  ],
  constraints: ['Must be non-negative', 'Value in tonnes CO2e'],
};

export const mockDataPointScope2: DataPointTypeSpecification = {
  dataPointType: { id: 'dp-scope2', ref: '/specifications/data-point-types/dp-scope2' },
  name: 'Scope 2 GHG Emissions',
  businessDefinition: 'Total scope 2 greenhouse gas emissions in tonnes.',
  dataPointBaseType: { id: 'base-decimal', ref: '/specifications/data-point-base-types/base-decimal' },
  usedBy: [{ id: 'mock-fw-1', ref: '/specifications/frameworks/mock-fw-1' }],
  constraints: null,
};

export const mockDataPointEmployees: DataPointTypeSpecification = {
  dataPointType: { id: 'dp-employees', ref: '/specifications/data-point-types/dp-employees' },
  name: 'Number of Employees',
  businessDefinition: 'Total number of employees.',
  dataPointBaseType: { id: 'base-integer', ref: '/specifications/data-point-base-types/base-integer' },
  usedBy: [{ id: 'mock-fw-1', ref: '/specifications/frameworks/mock-fw-1' }],
  constraints: null,
};

export const mockDataPointBoard: DataPointTypeSpecification = {
  dataPointType: { id: 'dp-board', ref: '/specifications/data-point-types/dp-board' },
  name: 'Board Composition',
  businessDefinition: 'Composition of the board of directors.',
  dataPointBaseType: { id: 'base-string', ref: '/specifications/data-point-base-types/base-string' },
  usedBy: [{ id: 'mock-fw-2', ref: '/specifications/frameworks/mock-fw-2' }],
  constraints: null,
};

export const mockDataPointBaseTypeDecimal: DataPointBaseTypeSpecification = {
  dataPointBaseType: { id: 'base-decimal', ref: '/specifications/data-point-base-types/base-decimal' },
  name: 'Extended Decimal',
  businessDefinition: 'A decimal number with optional quality indicators.',
  validatedBy: 'org.dataland.ExtendedDecimalValidator',
  example: { value: 1234.56, quality: 'Reported' },
  usedBy: [
    { id: 'dp-scope1', ref: '/specifications/data-point-types/dp-scope1' },
    { id: 'dp-scope2', ref: '/specifications/data-point-types/dp-scope2' },
  ],
};

export const allMockDataPointTypes = [mockDataPointScope1, mockDataPointScope2, mockDataPointEmployees, mockDataPointBoard];

/**
 * Builds a Map of mock data point type specifications keyed by ID.
 */
export function buildMockDataPointTypesMap(): Map<string, DataPointTypeSpecification> {
  const map = new Map<string, DataPointTypeSpecification>();
  for (const dp of allMockDataPointTypes) {
    map.set(dp.dataPointType.id, dp);
  }
  return map;
}

/**
 * Sets up cy.intercept calls for all specification service endpoints using mock data.
 */
export function interceptSpecificationServiceCalls(): void {
  cy.intercept('GET', '**/specifications/frameworks', { statusCode: 200, body: mockFrameworkList }).as('getFrameworks');
  cy.intercept('GET', '**/specifications/frameworks/mock-fw-1', { statusCode: 200, body: mockFrameworkDetail }).as(
    'getFrameworkDetail1'
  );
  cy.intercept('GET', '**/specifications/frameworks/mock-fw-2', { statusCode: 200, body: mockFrameworkDetailTwo }).as(
    'getFrameworkDetail2'
  );

  for (const dp of allMockDataPointTypes) {
    cy.intercept('GET', `**/specifications/data-point-types/${dp.dataPointType.id}`, {
      statusCode: 200,
      body: dp,
    });
  }

  cy.intercept('GET', '**/specifications/data-point-base-types/base-decimal', {
    statusCode: 200,
    body: mockDataPointBaseTypeDecimal,
  }).as('getBaseType');
}
