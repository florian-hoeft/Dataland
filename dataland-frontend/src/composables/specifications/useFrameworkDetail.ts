import { useQuery } from '@tanstack/vue-query';
import { type Ref, computed } from 'vue';
import { createAuthenticatedAxios, useKeycloakPromise } from './apiUtils';

export interface FrameworkSpecification {
  framework: { id: string; ref: string };
  name: string;
  businessDefinition: string;
  schema: string;
  referencedReportJsonPath: string | null;
}

/**
 * Fetches a framework specification by ID.
 */
export function useFrameworkDetail(frameworkId: Ref<string | undefined>): ReturnType<typeof useQuery<FrameworkSpecification>> {
  const getKeycloakPromise = useKeycloakPromise();

  return useQuery<FrameworkSpecification>({
    queryKey: computed(() => ['specifications', 'frameworks', frameworkId.value]),
    queryFn: async () => {
      const http = await createAuthenticatedAxios(getKeycloakPromise());
      const { data } = await http.get<FrameworkSpecification>(
        `/specifications/frameworks/${frameworkId.value}`
      );
      return data;
    },
    enabled: computed(() => !!frameworkId.value),
    staleTime: 5 * 60 * 1000,
  });
}
