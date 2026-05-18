import { useQuery } from '@tanstack/vue-query';
import { createAuthenticatedAxios, useKeycloakPromise } from './apiUtils';

export interface SimpleFrameworkSpecification {
  framework: { id: string; ref: string };
  name: string;
}

export function useFrameworkList() {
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
