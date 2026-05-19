import { useQuery } from '@tanstack/vue-query';
import { createAuthenticatedAxios, useKeycloakPromise } from './apiUtils';

export interface SimpleFrameworkSpecification {
  framework: { id: string; ref: string };
  name: string;
}

/**
 * Fetches the list of available framework specifications.
 */
export function useFrameworkList(): ReturnType<typeof useQuery<SimpleFrameworkSpecification[]>> {
  const getKeycloakPromise = useKeycloakPromise();

  return useQuery<SimpleFrameworkSpecification[]>({
    queryKey: ['specifications', 'frameworks'],
    queryFn: async () => {
      const http = await createAuthenticatedAxios(getKeycloakPromise());
      const { data } = await http.get<SimpleFrameworkSpecification[]>('/specifications/frameworks');
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });
}
