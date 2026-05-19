import { useQuery } from '@tanstack/vue-query';
import { type Ref, computed } from 'vue';
import { createAuthenticatedAxios, useKeycloakPromise } from './apiUtils';

export interface DataPointTypeSpecification {
  dataPointType: { id: string; ref: string };
  name: string;
  businessDefinition: string;
  dataPointBaseType: { id: string; ref: string };
  usedBy: Array<{ id: string; ref: string }>;
  constraints: string[] | null;
}

/**
 * Fetches a data point type specification by ID.
 */
export function useDataPointType(dataPointTypeId: Ref<string | undefined>): ReturnType<typeof useQuery<DataPointTypeSpecification>> {
  const getKeycloakPromise = useKeycloakPromise();

  return useQuery<DataPointTypeSpecification>({
    queryKey: computed(() => ['specifications', 'data-point-types', dataPointTypeId.value]),
    queryFn: async () => {
      const http = await createAuthenticatedAxios(getKeycloakPromise());
      const { data } = await http.get<DataPointTypeSpecification>(
        `/specifications/data-point-types/${dataPointTypeId.value}`
      );
      return data;
    },
    enabled: computed(() => !!dataPointTypeId.value),
    staleTime: 10 * 60 * 1000,
  });
}
