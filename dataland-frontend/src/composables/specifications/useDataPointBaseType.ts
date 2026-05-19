import { useQuery } from '@tanstack/vue-query';
import { type Ref, computed } from 'vue';
import { createAuthenticatedAxios, useKeycloakPromise } from './apiUtils';

export interface DataPointBaseTypeSpecification {
  dataPointBaseType: { id: string; ref: string };
  name: string;
  businessDefinition: string;
  validatedBy: string;
  example: unknown;
  usedBy: Array<{ id: string; ref: string }>;
}

/**
 * Fetches a data point base type specification by ID.
 */
export function useDataPointBaseType(baseTypeId: Ref<string | undefined>): ReturnType<typeof useQuery<DataPointBaseTypeSpecification>> {
  const getKeycloakPromise = useKeycloakPromise();

  return useQuery<DataPointBaseTypeSpecification>({
    queryKey: computed(() => ['specifications', 'data-point-base-types', baseTypeId.value]),
    queryFn: async () => {
      const http = await createAuthenticatedAxios(getKeycloakPromise());
      const { data } = await http.get<DataPointBaseTypeSpecification>(
        `/specifications/data-point-base-types/${baseTypeId.value}`
      );
      return data;
    },
    enabled: computed(() => !!baseTypeId.value),
    staleTime: 10 * 60 * 1000,
  });
}
