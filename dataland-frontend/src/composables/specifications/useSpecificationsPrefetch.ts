import { useQueryClient } from '@tanstack/vue-query';
import { createAuthenticatedAxios, useKeycloakPromise } from './apiUtils';

/**
 * Prefetches all specification data (frameworks, their schemas, and data point types)
 * into the TanStack Query cache so the FRAMEWORKS tab loads instantly.
 * Call once in a component that mounts for authenticated users.
 */
export function useSpecificationsPrefetch(): void {
  const getKeycloakPromise = useKeycloakPromise();
  const queryClient = useQueryClient();

  /**
   * Prefetches all frameworks, details, and data point types.
   */
  async function prefetch(): Promise<void> {
    try {
      const http = await createAuthenticatedAxios(getKeycloakPromise());

      const frameworks = await queryClient.fetchQuery({
        queryKey: ['specifications', 'frameworks'],
        queryFn: () => http.get('/specifications/frameworks').then((r) => r.data),
        staleTime: 5 * 60 * 1000,
      });

      for (const fw of frameworks) {
        const detail = await queryClient.fetchQuery({
          queryKey: ['specifications', 'frameworks', fw.framework.id],
          queryFn: () => http.get(`/specifications/frameworks/${fw.framework.id}`).then((r) => r.data),
          staleTime: 5 * 60 * 1000,
        });

        if (detail?.schema) {
          try {
            const ids = extractIds(JSON.parse(detail.schema));
            await Promise.all(
              ids.map((id) =>
                queryClient.prefetchQuery({
                  queryKey: ['specifications', 'data-point-types', id],
                  queryFn: () => http.get(`/specifications/data-point-types/${id}`).then((r) => r.data),
                  staleTime: 10 * 60 * 1000,
                })
              )
            );
          } catch {
            // Schema parse error — skip this framework
          }
        }
      }
    } catch {
      // Prefetch is best-effort; fail silently
    }
  }

  void prefetch();
}

/**
 * Extracts all data point type IDs from a framework schema.
 */
function extractIds(schema: Record<string, unknown>): string[] {
  const ids: string[] = [];
  for (const value of Object.values(schema)) {
    if (typeof value === 'object' && value !== null && 'id' in value && 'ref' in value) {
      ids.push((value as { id: string }).id);
    } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      ids.push(...extractIds(value as Record<string, unknown>));
    }
  }
  return ids;
}
