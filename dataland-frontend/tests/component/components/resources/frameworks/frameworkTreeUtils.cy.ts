import { buildTreeNodes, filterTreeNodes, extractDataPointTypeIds } from '@/components/resources/frameworks/frameworkTreeUtils';
import { mockSchema, buildMockDataPointTypesMap } from '@ct/testUtils/FrameworkTestData';

describe('frameworkTreeUtils', () => {
  describe('buildTreeNodes', () => {
    it('creates correct tree structure with categories and leaves', () => {
      const nodes = buildTreeNodes(mockSchema, new Map());

      expect(nodes).to.have.length(2);

      const environmental = nodes[0]!;
      expect(environmental.label).to.equal('Environmental');
      expect(environmental.leaf).to.be.false;
      expect(environmental.children).to.have.length(1);

      const ghgEmissions = environmental.children![0]!;
      expect(ghgEmissions.label).to.equal('Ghg Emissions');
      expect(ghgEmissions.leaf).to.be.false;
      expect(ghgEmissions.children).to.have.length(2);

      const scope1 = ghgEmissions.children![0]!;
      expect(scope1.leaf).to.be.true;
      expect(scope1.key).to.equal('dp-scope1');
      expect(scope1.data.dataPointTypeId).to.equal('dp-scope1');

      const social = nodes[1]!;
      expect(social.label).to.equal('Social');
      expect(social.children).to.have.length(1);
      expect(social.children![0]!.leaf).to.be.true;
    });

    it('uses names from dataPointTypesMap when available', () => {
      const map = buildMockDataPointTypesMap();
      const nodes = buildTreeNodes(mockSchema, map);

      const scope1 = nodes[0]!.children![0]!.children![0]!;
      expect(scope1.label).to.equal('Scope 1 GHG Emissions');

      const employees = nodes[1]!.children![0]!;
      expect(employees.label).to.equal('Number of Employees');
    });

    it('falls back to humanized keys when map is empty', () => {
      const nodes = buildTreeNodes(mockSchema, new Map());

      const scope1 = nodes[0]!.children![0]!.children![0]!;
      expect(scope1.label).to.equal('Scope1');

      const employees = nodes[1]!.children![0]!;
      expect(employees.label).to.equal('Employees');
    });
  });

  describe('extractDataPointTypeIds', () => {
    it('extracts all leaf data point type IDs from nested schema', () => {
      const ids = extractDataPointTypeIds(mockSchema);

      expect(ids).to.have.length(3);
      expect(ids).to.include('dp-scope1');
      expect(ids).to.include('dp-scope2');
      expect(ids).to.include('dp-employees');
    });

    it('returns empty array for empty schema', () => {
      const ids = extractDataPointTypeIds({});
      expect(ids).to.have.length(0);
    });
  });

  describe('filterTreeNodes', () => {
    const map = buildMockDataPointTypesMap();
    const nodes = buildTreeNodes(mockSchema, map);

    it('returns all nodes when query is empty', () => {
      const filtered = filterTreeNodes(nodes, '');
      expect(filtered).to.have.length(2);
    });

    it('filters by leaf label and preserves ancestor path', () => {
      const filtered = filterTreeNodes(nodes, 'Scope 1');

      expect(filtered).to.have.length(1);
      expect(filtered[0]!.label).to.equal('Environmental');
      expect(filtered[0]!.children).to.have.length(1);
      expect(filtered[0]!.children![0]!.label).to.equal('Ghg Emissions');
      expect(filtered[0]!.children![0]!.children).to.have.length(1);
      expect(filtered[0]!.children![0]!.children![0]!.label).to.equal('Scope 1 GHG Emissions');
    });

    it('filters by schema key', () => {
      const filtered = filterTreeNodes(nodes, 'employees');

      expect(filtered).to.have.length(1);
      expect(filtered[0]!.label).to.equal('Social');
      expect(filtered[0]!.children![0]!.label).to.equal('Number of Employees');
    });

    it('returns empty array when nothing matches', () => {
      const filtered = filterTreeNodes(nodes, 'nonexistent query xyz');
      expect(filtered).to.have.length(0);
    });
  });
});
