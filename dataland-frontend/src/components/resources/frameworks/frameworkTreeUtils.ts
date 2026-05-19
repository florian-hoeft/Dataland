import type { TreeNode } from 'primevue/treenode';
import type { DataPointTypeSpecification } from '@/composables/specifications/useDataPointType';

interface SchemaLeaf {
  id: string;
  ref: string;
  aliasExport?: string | null;
}

/**
 * Checks whether a value is a schema leaf node with id and ref properties.
 */
function isSchemaLeaf(value: unknown): value is SchemaLeaf {
  return typeof value === 'object' && value !== null && 'id' in value && 'ref' in value;
}

/**
 * Converts a framework schema (nested JSON object) into PrimeVue TreeNode[] structure.
 * Category nodes (objects without id/ref) become expandable parents.
 * Leaf nodes (objects with { id, ref }) become selectable data point leaves.
 */
export function buildTreeNodes(
  schema: Record<string, unknown>,
  dataPointTypesMap: Map<string, DataPointTypeSpecification>
): TreeNode[] {
  return Object.entries(schema).map(([key, value]) => {
    if (isSchemaLeaf(value)) {
      // Leaf node (data point type reference)
      const dataPointTypeId = value.id;
      const dataPointType = dataPointTypesMap.get(dataPointTypeId);
      return {
        key: dataPointTypeId,
        label: dataPointType?.name ?? humanizeKey(key),
        data: {
          type: 'dataPoint',
          schemaKey: key,
          dataPointTypeId,
          dataPointType,
        },
        leaf: true,
      };
    } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      // Category node
      return {
        key,
        label: humanizeKey(key),
        data: { type: 'category', schemaKey: key },
        children: buildTreeNodes(value as Record<string, unknown>, dataPointTypesMap),
        leaf: false,
      };
    } else {
      // Fallback for plain string values (shouldn't happen with current API, but safe)
      const dataPointTypeId = String(value);
      const dataPointType = dataPointTypesMap.get(dataPointTypeId);
      return {
        key: dataPointTypeId,
        label: dataPointType?.name ?? humanizeKey(key),
        data: {
          type: 'dataPoint',
          schemaKey: key,
          dataPointTypeId,
          dataPointType,
        },
        leaf: true,
      };
    }
  });
}

/**
 * Recursively filters tree nodes by a search query.
 * Returns only nodes whose label matches or whose descendants match.
 * Preserves ancestor paths for matching leaves.
 */
export function filterTreeNodes(nodes: TreeNode[], query: string): TreeNode[] {
  if (!query.trim()) return nodes;

  const lowerQuery = query.toLowerCase();
  const result: TreeNode[] = [];

  for (const node of nodes) {
    const labelMatch = node.label?.toLowerCase().includes(lowerQuery);
    const schemaKeyMatch = node.data?.schemaKey?.toLowerCase().includes(lowerQuery);

    if (node.leaf) {
      if (labelMatch || schemaKeyMatch) {
        result.push(node);
      }
    } else {
      const filteredChildren = filterTreeNodes(node.children ?? [], query);
      if (filteredChildren.length > 0 || labelMatch || schemaKeyMatch) {
        result.push({
          ...node,
          children: filteredChildren.length > 0 ? filteredChildren : node.children,
        });
      }
    }
  }

  return result;
}

/**
 * Extracts all leaf data point type IDs from a schema object.
 */
export function extractDataPointTypeIds(schema: Record<string, unknown>): string[] {
  const ids: string[] = [];

  for (const value of Object.values(schema)) {
    if (isSchemaLeaf(value)) {
      ids.push(value.id);
    } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      ids.push(...extractDataPointTypeIds(value as Record<string, unknown>));
    } else if (typeof value === 'string') {
      ids.push(value);
    }
  }

  return ids;
}

/**
 * Converts a camelCase or PascalCase key into a human-readable label.
 */
function humanizeKey(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}
