<template>
  <div class="frameworks-page">
    <FrameworkSidebar
      :frameworks="frameworkList ?? []"
      :is-loading="isFrameworkListLoading"
      :selected-framework-id="frameworkId"
      :is-collapsed="sidebarCollapsed"
      @select="onFrameworkSelect"
      @toggle-collapse="sidebarCollapsed = !sidebarCollapsed"
    />
    <div class="frameworks-page__content">
      <FrameworkTreeView
        :framework-detail="frameworkDetail"
        :data-point-types-map="dataPointTypesMap"
        :is-loading="isTreeLoading"
        :selected-data-point-id="dataPointTypeId"
        @select-data-point="onDataPointSelect"
      />
    </div>
    <DataPointDetailPanel
      :data-point-type-id="dataPointTypeId"
      :data-point-types-map="dataPointTypesMap"
      :framework-id="frameworkId"
      @close="onDetailClose"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import FrameworkSidebar from '@/components/resources/frameworks/FrameworkSidebar.vue';
import FrameworkTreeView from '@/components/resources/frameworks/FrameworkTreeView.vue';
import DataPointDetailPanel from '@/components/resources/frameworks/DataPointDetailPanel.vue';
import { useFrameworkList } from '@/composables/specifications/useFrameworkList';
import { useFrameworkDetail } from '@/composables/specifications/useFrameworkDetail';
import { useFrameworkDataPoints } from '@/composables/specifications/useFrameworkDataPoints';
import { extractDataPointTypeIds } from '@/components/resources/frameworks/frameworkTreeUtils';

const route = useRoute();
const router = useRouter();

const sidebarCollapsed = ref(false);

const frameworkId = computed(() => (route.params.frameworkId as string) || undefined);
const dataPointTypeId = computed(() => (route.params.dataPointTypeId as string) || undefined);

const { data: frameworkList, isLoading: isFrameworkListLoading } = useFrameworkList();

// Auto-select first framework if none selected
watch(
  [frameworkList, frameworkId],
  ([list, currentId]) => {
    if (list && list.length > 0 && !currentId) {
      void router.replace(`/frameworks/${list[0]!.framework.id}`);
    }
  },
  { immediate: true }
);

const frameworkIdRef = computed(() => frameworkId.value);
const { data: frameworkDetail, isLoading: isFrameworkDetailLoading } = useFrameworkDetail(frameworkIdRef);

const dataPointTypeIds = computed(() => {
  if (!frameworkDetail.value?.schema) return [];
  try {
    const schema = JSON.parse(frameworkDetail.value.schema);
    return extractDataPointTypeIds(schema);
  } catch {
    return [];
  }
});

const { dataPointTypesMap, isLoading: isDataPointsLoading } = useFrameworkDataPoints(dataPointTypeIds);

const isTreeLoading = computed(() => isFrameworkDetailLoading.value || isDataPointsLoading.value);

/**
 * Handles framework selection from the sidebar.
 */
function onFrameworkSelect(id: string): void {
  void router.push(`/frameworks/${id}`);
}

/**
 * Handles data point selection from the tree view.
 */
function onDataPointSelect(dpId: string): void {
  void router.push(`/frameworks/${frameworkId.value}/${dpId}`);
}

/**
 * Handles closing the detail panel.
 */
function onDetailClose(): void {
  void router.push(`/frameworks/${frameworkId.value}`);
}
</script>

<style lang="scss" scoped>
.frameworks-page {
  display: grid;
  grid-template-columns: auto 1fr minmax(0, 30%);
  height: calc(100vh - 140px);
  overflow: hidden;
}

.frameworks-page__content {
  overflow-y: auto;
  padding: var(--spacing-lg);
  border-left: 1px solid var(--p-gray-200);
  border-right: 1px solid var(--p-gray-200);
}
</style>
