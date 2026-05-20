<template>
  <div class="framework-tree">
    <FrameworkTreeSearch v-model="searchQuery" />

    <div v-if="isLoading" class="framework-tree__skeleton">
      <Skeleton v-for="i in 8" :key="i" :width="getSkeletonWidth(i)" height="1.5rem" class="framework-tree__skeleton-item" />
    </div>

    <div v-else-if="!frameworkDetail" class="framework-tree__empty">
      <i class="material-icons framework-tree__empty-icon">account_tree</i>
      <p class="framework-tree__empty-text">Select a framework to explore its structure</p>
    </div>

    <div v-else class="framework-tree__container">
      <div class="framework-tree__toolbar">
        <button class="framework-tree__toolbar-btn" @click="expandAll" title="Expand All">
          <i class="material-icons">unfold_more</i>
        </button>
        <button class="framework-tree__toolbar-btn" @click="collapseAll" title="Collapse All">
          <i class="material-icons">unfold_less</i>
        </button>
      </div>
      <Tree
        :value="filteredNodes"
        :selection-keys="selectionKeys"
        :expanded-keys="expandedKeys"
        selection-mode="single"
        class="framework-tree__tree"
        @node-select="onNodeSelect"
        @update:expanded-keys="expandedKeys = $event"
      >
        <template #default="{ node }">
          <div class="framework-tree__node" :class="{ 'framework-tree__node--leaf': node.leaf }">
            <i class="material-icons framework-tree__node-icon">
              {{ node.leaf ? 'radio_button_unchecked' : 'folder_open' }}
            </i>
            <span class="framework-tree__node-label">{{ node.label }}</span>
          </div>
        </template>
      </Tree>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import Tree from 'primevue/tree';
import type { TreeNode } from 'primevue/treenode';
import Skeleton from 'primevue/skeleton';
import FrameworkTreeSearch from '@/components/resources/frameworks/FrameworkTreeSearch.vue';
import { buildTreeNodes, filterTreeNodes } from '@/components/resources/frameworks/frameworkTreeUtils';
import type { FrameworkSpecification } from '@/composables/specifications/useFrameworkDetail';
import type { DataPointTypeSpecification } from '@/composables/specifications/useDataPointType';

interface Props {
  frameworkDetail?: FrameworkSpecification | null;
  dataPointTypesMap: Map<string, DataPointTypeSpecification>;
  isLoading: boolean;
  selectedDataPointId?: string;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'select-data-point': [id: string];
}>();

const searchQuery = ref('');
const expandedKeys = ref<Record<string, boolean>>({});

const treeNodes = computed<TreeNode[]>(() => {
  if (!props.frameworkDetail?.schema) return [];
  try {
    const schema = JSON.parse(props.frameworkDetail.schema);
    return buildTreeNodes(schema, props.dataPointTypesMap);
  } catch {
    return [];
  }
});

const filteredNodes = computed(() => filterTreeNodes(treeNodes.value, searchQuery.value));

// Auto-expand all category nodes whenever a framework finishes loading (FR-005, FR-006).
// { immediate: true } handles the case where cached data is already available on mount,
// meaning treeNodes is non-empty from the first render and no "change" would otherwise fire.
watch(treeNodes, (nodes) => {
  if (nodes.length > 0) {
    expandAll();
  }
}, { immediate: true });

const selectionKeys = computed(() => {
  if (!props.selectedDataPointId) return {};
  return { [props.selectedDataPointId]: true };
});

/**
 * Handles tree node selection.
 */
function onNodeSelect(node: TreeNode): void {
  if (node.leaf && node.data?.dataPointTypeId) {
    emit('select-data-point', node.data.dataPointTypeId);
  }
}

/**
 * Expands all category nodes in the tree.
 */
function expandAll(): void {
  const keys: Record<string, boolean> = {};
  collectCategoryKeys(treeNodes.value, keys);
  expandedKeys.value = keys;
}

/**
 * Collapses all nodes in the tree.
 */
function collapseAll(): void {
  expandedKeys.value = {};
}

/**
 * Recursively collects keys of category nodes for expansion.
 */
function collectCategoryKeys(nodes: TreeNode[], keys: Record<string, boolean>): void {
  for (const node of nodes) {
    if (!node.leaf && node.key !== undefined) {
      keys[node.key] = true;
      if (node.children) {
        collectCategoryKeys(node.children, keys);
      }
    }
  }
}

/**
 * Returns a varying skeleton width for loading state.
 */
function getSkeletonWidth(index: number): string {
  const widths = ['60%', '45%', '70%', '50%', '65%', '40%', '55%', '75%'];
  return widths[(index - 1) % widths.length];
}
</script>

<style lang="scss" scoped>
.framework-tree {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.framework-tree__skeleton {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
  padding: var(--spacing-lg) 0;
}

.framework-tree__skeleton-item {
  border-radius: 4px;
  margin-left: var(--spacing-md);

  &:nth-child(2),
  &:nth-child(4),
  &:nth-child(6) {
    margin-left: var(--spacing-xl);
  }

  &:nth-child(3),
  &:nth-child(5),
  &:nth-child(7) {
    margin-left: var(--spacing-xxl);
  }
}

.framework-tree__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  color: var(--p-gray-400);
  gap: var(--spacing-md);
}

.framework-tree__empty-icon {
  font-size: 48px;
  opacity: 0.5;
}

.framework-tree__empty-text {
  font-size: var(--font-size-sm);
  margin: 0;
}

.framework-tree__container {
  flex: 1;
  overflow-y: auto;
  padding-top: var(--spacing-md);
}

.framework-tree__toolbar {
  display: flex;
  gap: var(--spacing-xxs);
  margin-bottom: var(--spacing-sm);
}

.framework-tree__toolbar-btn {
  width: 32px;
  height: 32px;
  border: 1px solid var(--p-gray-200);
  background: white;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background: var(--p-gray-50);
    border-color: var(--p-gray-300);
  }

  i {
    font-size: 20px;
    color: var(--p-gray-500);
  }
}

.framework-tree__tree {
  :deep(.p-tree) {
    border: none;
    padding: 0;
    background: transparent;
  }

  :deep(.p-tree-node) {
    padding: 0;
  }

  :deep(.p-tree-node-content) {
    padding: var(--spacing-xs) var(--spacing-sm);
    border-radius: 8px;
    transition: all 0.15s ease;

    &:hover {
      background: var(--p-gray-50);
    }

    &.p-tree-node-selected {
      background: var(--p-primary-100, #e8f4f8);
    }
  }

  :deep(.p-tree-node-toggle-button) {
    width: 24px;
    height: 24px;
    margin-right: var(--spacing-xxs);
    color: var(--p-gray-400);
    border-radius: 4px;

    &:hover {
      background: var(--p-gray-100);
      color: var(--p-gray-600);
    }
  }

  :deep(.p-tree-node-children) {
    padding-left: var(--spacing-lg);
  }
}

.framework-tree__node {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);

  &--leaf {
    .framework-tree__node-icon {
      font-size: 14px;
      color: var(--p-primary-color);
    }

    .framework-tree__node-label {
      font-size: var(--font-size-sm);
    }
  }
}

.framework-tree__node-icon {
  font-size: 18px;
  color: var(--p-gray-500);
}

.framework-tree__node-label {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--p-gray-800);
}
</style>
