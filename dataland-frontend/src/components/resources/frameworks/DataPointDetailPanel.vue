<template>
  <aside class="detail-panel">
    <div v-if="!dataPointTypeId" class="detail-panel__placeholder">
      <i class="material-icons detail-panel__placeholder-icon">info_outline</i>
      <p class="detail-panel__placeholder-text">Select a data point to view details</p>
    </div>

    <div v-else-if="isLoading" class="detail-panel__loading">
      <Skeleton height="1.5rem" width="60%" class="detail-panel__skeleton-item" />
      <Skeleton height="0.875rem" width="40%" class="detail-panel__skeleton-item" />
      <Skeleton height="4rem" width="100%" class="detail-panel__skeleton-item" />
      <Skeleton height="0.875rem" width="50%" class="detail-panel__skeleton-item" />
      <Skeleton height="3rem" width="100%" class="detail-panel__skeleton-item" />
    </div>

    <div v-else-if="dataPointType" class="detail-panel__content">
      <div class="detail-panel__header">
        <h3 class="detail-panel__title">{{ dataPointType.name }}</h3>
        <button class="detail-panel__close" @click="$emit('close')">
          <i class="material-icons">close</i>
        </button>
      </div>

      <div class="detail-panel__section">
        <span class="detail-panel__label">Schema Key</span>
        <code class="detail-panel__code">{{ schemaKey }}</code>
      </div>

      <div v-if="dataPointType.businessDefinition" class="detail-panel__section">
        <span class="detail-panel__label">Definition</span>
        <p class="detail-panel__text">{{ dataPointType.businessDefinition }}</p>
      </div>

      <div v-if="dataPointType.constraints && dataPointType.constraints.length > 0" class="detail-panel__section">
        <span class="detail-panel__label">Constraints</span>
        <ul class="detail-panel__constraints">
          <li v-for="(constraint, i) in dataPointType.constraints" :key="i" class="detail-panel__constraint">
            {{ constraint }}
          </li>
        </ul>
      </div>

      <div v-if="baseType" class="detail-panel__section">
        <span class="detail-panel__label">Base Type</span>
        <div class="detail-panel__base-type">
          <span class="detail-panel__base-type-name">{{ baseType.name }}</span>
          <p v-if="baseType.businessDefinition" class="detail-panel__text">
            {{ baseType.businessDefinition }}
          </p>
          <div v-if="baseType.example" class="detail-panel__example">
            <span class="detail-panel__sublabel">Example</span>
            <pre class="detail-panel__pre">{{ formatExample(baseType.example) }}</pre>
          </div>
        </div>
      </div>

      <div v-if="dataPointType.usedBy && dataPointType.usedBy.length > 0" class="detail-panel__section">
        <span class="detail-panel__label">Used By</span>
        <div class="detail-panel__used-by">
          <span
            v-for="fw in dataPointType.usedBy"
            :key="fw.id"
            class="detail-panel__tag"
            @click="navigateToFramework(fw.id)"
          >
            {{ fw.id }}
          </span>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import Skeleton from 'primevue/skeleton';
import { useDataPointBaseType } from '@/composables/specifications/useDataPointBaseType';
import type { DataPointTypeSpecification } from '@/composables/specifications/useDataPointType';

interface Props {
  dataPointTypeId?: string;
  dataPointTypesMap: Map<string, DataPointTypeSpecification>;
  // eslint-disable-next-line vue/no-unused-properties
  frameworkId?: string;
}

const props = defineProps<Props>();
defineEmits<{
  close: [];
}>();

const router = useRouter();

const dataPointType = computed(() => {
  if (!props.dataPointTypeId) return undefined;
  return props.dataPointTypesMap.get(props.dataPointTypeId);
});

const schemaKey = computed(() => {
  // Schema key is stored in the data point type id itself (the original key in the schema)
  return props.dataPointTypeId ?? '';
});

const baseTypeId = computed(() => dataPointType.value?.dataPointBaseType?.id);
const { data: baseType, isLoading: isBaseTypeLoading } = useDataPointBaseType(baseTypeId);

const isLoading = computed(() => !dataPointType.value || isBaseTypeLoading.value);

/**
 * Formats an example value for display.
 */
function formatExample(example: unknown): string {
  if (typeof example === 'string') return example;
  return JSON.stringify(example, null, 2);
}

/**
 * Navigates to a framework detail page.
 */
function navigateToFramework(frameworkId: string): void {
  if (props.dataPointTypeId) {
    void router.push(`/frameworks/${frameworkId}/${props.dataPointTypeId}`);
  } else {
    void router.push(`/frameworks/${frameworkId}`);
  }
}
</script>

<style lang="scss" scoped>
.detail-panel {
  background: var(--surface-ground, #fafafa);
  overflow-y: auto;
  border-left: 1px solid var(--p-gray-200);
  min-width: 0;
}

.detail-panel__placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--p-gray-400);
  gap: var(--spacing-md);
  padding: var(--spacing-xl);
}

.detail-panel__placeholder-icon {
  font-size: 40px;
  opacity: 0.5;
}

.detail-panel__placeholder-text {
  font-size: var(--font-size-sm);
  text-align: left;
  margin: 0;
}

.detail-panel__loading {
  padding: var(--spacing-lg);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.detail-panel__skeleton-item {
  border-radius: 4px;
}

.detail-panel__content {
  padding: var(--spacing-lg);
  text-align: left;
}

.detail-panel__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: var(--spacing-xl);
}

.detail-panel__title {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-bold);
  color: var(--p-gray-900);
  margin: 0;
  line-height: 1.3;
}

.detail-panel__close {
  width: 28px;
  height: 28px;
  border: none;
  background: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--p-gray-400);
  transition: all 0.15s ease;
  flex-shrink: 0;

  &:hover {
    background: var(--p-gray-100);
    color: var(--p-gray-600);
  }

  i {
    font-size: 20px;
  }
}

.detail-panel__section {
  margin-bottom: var(--spacing-xl);
}

.detail-panel__label {
  display: block;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--p-gray-700);
  margin-bottom: var(--spacing-sm);
  padding-left: var(--spacing-sm);
  border-left: 3px solid var(--p-primary-color);
}

.detail-panel__sublabel {
  display: block;
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  color: var(--p-gray-500);
  margin-bottom: var(--spacing-xxs);
}

.detail-panel__code {
  font-family: 'IBM Plex Mono', monospace;
  font-size: var(--font-size-xs);
  background: var(--p-gray-100);
  padding: var(--spacing-xxs) var(--spacing-xs);
  border-radius: 4px;
  color: var(--p-gray-700);
}

.detail-panel__text {
  font-size: var(--font-size-sm);
  line-height: 1.6;
  color: var(--p-gray-700);
  margin: 0;
}

.detail-panel__constraints {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xxs);
}

.detail-panel__constraint {
  font-size: var(--font-size-sm);
  color: var(--p-gray-700);
  padding: var(--spacing-xxs) var(--spacing-xs);
  background: var(--p-gray-50);
  border-radius: 4px;
  border-left: 3px solid var(--p-primary-color);
}

.detail-panel__base-type {
  background: white;
  border: 1px solid var(--p-gray-200);
  border-radius: 8px;
  padding: var(--spacing-sm);
}

.detail-panel__base-type-name {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--p-gray-800);
  display: block;
  margin-bottom: var(--spacing-xs);
}

.detail-panel__example {
  margin-top: var(--spacing-sm);
}

.detail-panel__pre {
  font-family: 'IBM Plex Mono', monospace;
  font-size: var(--font-size-xs);
  background: var(--p-gray-50);
  border: 1px solid var(--p-gray-200);
  border-radius: 4px;
  padding: var(--spacing-sm);
  overflow-x: auto;
  margin: var(--spacing-xxs) 0 0 0;
  max-height: 200px;
}

.detail-panel__used-by {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-xxs);
}

.detail-panel__tag {
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  background: var(--p-primary-100, #e8f4f8);
  color: var(--p-primary-color);
  padding: var(--spacing-xxs) var(--spacing-xs);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background: var(--p-primary-color);
    color: white;
  }
}
</style>
