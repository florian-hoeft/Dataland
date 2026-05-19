<template>
  <div class="framework-tree-search">
    <span class="framework-tree-search__wrapper">
      <i class="material-icons framework-tree-search__icon">search</i>
      <InputText
        :model-value="modelValue"
        placeholder="Search data points..."
        class="framework-tree-search__input"
        @update:model-value="onInput"
      />
      <button
        v-if="modelValue"
        class="framework-tree-search__clear"
        @click="$emit('update:modelValue', '')"
      >
        <i class="material-icons">close</i>
      </button>
    </span>
  </div>
</template>

<script setup lang="ts">
import InputText from 'primevue/inputtext';

defineProps<{
  modelValue: string;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

let debounceTimer: ReturnType<typeof setTimeout> | undefined;

/**
 * Handles debounced input for the search field.
 */
function onInput(value: string | undefined): void {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    emit('update:modelValue', value ?? '');
  }, 300);
}
</script>

<style lang="scss" scoped>
.framework-tree-search {
  position: sticky;
  top: 0;
  z-index: 1;
  background: inherit;
  padding-bottom: var(--spacing-sm);
}

.framework-tree-search__wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.framework-tree-search__icon {
  position: absolute;
  left: var(--spacing-sm);
  font-size: 20px;
  color: var(--p-gray-400);
  pointer-events: none;
}

.framework-tree-search__input {
  width: 100%;
  padding-left: 2.5rem;
  padding-right: 2.5rem;
  border-radius: 8px;
  border: 1px solid var(--p-gray-200);
  font-size: var(--font-size-sm);
  height: 40px;
  transition: border-color 0.15s ease;

  &:focus {
    border-color: var(--p-primary-color);
    box-shadow: 0 0 0 2px var(--p-primary-100, rgba(0, 128, 128, 0.1));
  }
}

.framework-tree-search__clear {
  position: absolute;
  right: var(--spacing-xs);
  width: 24px;
  height: 24px;
  border: none;
  background: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--p-gray-400);
  transition: all 0.15s ease;

  &:hover {
    background: var(--p-gray-100);
    color: var(--p-gray-600);
  }

  i {
    font-size: 18px;
  }
}
</style>
