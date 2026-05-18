import { useQueries } from '@tanstack/vue-query';
import { type Ref, computed } from 'vue';
import { createAuthenticatedAxios, useKeycloakPromise } from './apiUtils';
import type { DataPointTypeSpecification } from './useDataPointType';

export function useFrameworkDataPoints(dataPointTypeIds: Ref<string[]>) {
  const getKeycloakPromise = useKeycloakPromise();

  const queries = useQueries({
    queries: computed(() =>
      dataPointTypeIds.value.map((id) => ({
        queryKey: ['specifications', 'data-point-types', id] as const,
        queryFn: async () => {
          const http = await createAuthenticatedAxios(getKeycloakPromise());
          const { data } = await http.get<DataPointTypeSpecification>(
            `/specifications/data-point-types/${id}`
          );
          return data;
        },
        staleTime: 10 * 60 * 1000,
      }))
    ),
  });

  const dataPointTypesMap = computed(() => {
    const map = new Map<string, DataPointTypeSpecification>();
    for (const query of queries.value) {
      if (query.data) {
        map.set(query.data.dataPointType.id, query.data);
      }
    }
    return map;
  });

  const isLoading = computed(() => queries.value.some((q) => q.isLoading));

  return { dataPointTypesMap, isLoading };
}
