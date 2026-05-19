<template>
  <aside class="framework-sidebar" :class="{ 'framework-sidebar--collapsed': isCollapsed }">
    <div v-if="!isCollapsed" class="framework-sidebar__content">
      <h3 class="framework-sidebar__title">Frameworks</h3>
      <div v-if="isLoading" class="framework-sidebar__skeleton">
        <Skeleton v-for="i in 5" :key="i" height="2rem" class="framework-sidebar__skeleton-item" />
      </div>
      <ul v-else class="framework-sidebar__list">
        <li
          v-for="fw in frameworks"
          :key="fw.framework.id"
          class="framework-sidebar__item"
          :class="{ 'framework-sidebar__item--active': fw.framework.id === selectedFrameworkId }"
          v-tooltip.right="getTooltip(fw)"
          @click="$emit('select', fw.framework.id)"
        >
          <span class="framework-sidebar__item-indicator"></span>
          <span class="framework-sidebar__item-name">{{ fw.name }}</span>
        </li>
      </ul>
    </div>
    <div v-else class="framework-sidebar__rail">
      <div class="framework-sidebar__rail-spacer"></div>
      <div
        v-for="fw in frameworks"
        :key="fw.framework.id"
        class="framework-sidebar__rail-item"
        :class="{ 'framework-sidebar__rail-item--active': fw.framework.id === selectedFrameworkId }"
        v-tooltip.right="fw.name"
        @click="$emit('select', fw.framework.id)"
      >
        <span class="framework-sidebar__rail-indicator"></span>
        <span class="framework-sidebar__rail-letter">{{ fw.name.charAt(0).toUpperCase() }}</span>
      </div>
    </div>
    <button class="framework-sidebar__toggle" @click="$emit('toggle-collapse')">
      <i class="material-icons">{{ isCollapsed ? 'chevron_right' : 'chevron_left' }}</i>
    </button>
  </aside>
</template>

<script setup lang="ts">
import Skeleton from 'primevue/skeleton';
import Tooltip from 'primevue/tooltip';
import type { SimpleFrameworkSpecification } from '@/composables/specifications/useFrameworkList';

const vTooltip = Tooltip;

interface Props {
  frameworks: SimpleFrameworkSpecification[];
  isLoading: boolean;
  selectedFrameworkId?: string;
  isCollapsed: boolean;
}

defineProps<Props>();
defineEmits<{
  select: [id: string];
  'toggle-collapse': [];
}>();

/**
 * Returns the tooltip text for a framework item.
 */
function getTooltip(fw: SimpleFrameworkSpecification): string {
  return fw.name;
}
</script>

<style lang="scss" scoped>
.framework-sidebar {
  position: relative;
  width: 240px;
  background: var(--surface-ground, #fafafa);
  border-right: 1px solid var(--p-gray-200);
  transition: width 0.25s ease;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  &--collapsed {
    width: 48px;
  }
}

.framework-sidebar__content {
  padding: var(--spacing-lg) var(--spacing-md);
  flex: 1;
  overflow-y: auto;
}

.framework-sidebar__title {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--p-gray-500);
  margin: 0 0 var(--spacing-md) 0;
}

.framework-sidebar__skeleton {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.framework-sidebar__skeleton-item {
  border-radius: 6px;
}

.framework-sidebar__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xxs);
}

.framework-sidebar__item {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s ease;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--p-gray-700);

  &:hover {
    background: var(--p-gray-100);
    color: var(--p-primary-color);
  }

  &--active {
    background: var(--p-primary-100, #e8f4f8);
    color: var(--p-primary-color);
    font-weight: var(--font-weight-semibold);

    .framework-sidebar__item-indicator {
      background: var(--p-primary-color);
      transform: scale(1);
    }
  }
}

.framework-sidebar__item-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--p-gray-300);
  transition: all 0.15s ease;
  transform: scale(0.7);
  flex-shrink: 0;
}

.framework-sidebar__item-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.framework-sidebar__rail {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--spacing-lg) 0;
  gap: var(--spacing-xxs);
  flex: 1;
}

.framework-sidebar__rail-spacer {
  // Matches the height of the title block in expanded state (title line-height + margin-bottom)
  height: calc(var(--font-size-sm) * 1.4 + var(--spacing-md));
  flex-shrink: 0;
}

.framework-sidebar__rail-item {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-xxs);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--p-gray-600);
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background: var(--p-gray-100);
    color: var(--p-primary-color);
  }

  &--active {
    background: var(--p-primary-100, #e8f4f8);
    color: var(--p-primary-color);

    .framework-sidebar__rail-indicator {
      background: var(--p-primary-color);
      transform: scale(1);
    }
  }
}

.framework-sidebar__rail-indicator {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--p-gray-300);
  transition: all 0.15s ease;
  transform: scale(0.7);
  flex-shrink: 0;
}

.framework-sidebar__rail-letter {
  line-height: 1;
}

.framework-sidebar__toggle {
  position: absolute;
  top: var(--spacing-md);
  right: var(--spacing-xs);
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid var(--p-gray-200);
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);

  &:hover {
    background: var(--p-gray-50);
    border-color: var(--p-gray-300);
  }

  i {
    font-size: 18px;
    color: var(--p-gray-500);
  }
}
</style>
