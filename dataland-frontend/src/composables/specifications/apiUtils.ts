import { inject } from 'vue';
import type Keycloak from 'keycloak-js';
import axios, { type AxiosInstance } from 'axios';
import { updateTokenAndItsExpiryTimestampAndStoreBoth } from '@/utils/SessionTimeoutUtils';

/**
 * Creates an authenticated Axios instance using the injected Keycloak promise.
 * Intended for use within Vue composables that have access to inject().
 */
export async function createAuthenticatedAxios(keycloakPromise: Promise<Keycloak>): Promise<AxiosInstance> {
  const keycloak = await keycloakPromise;
  if (keycloak.authenticated) {
    await updateTokenAndItsExpiryTimestampAndStoreBoth(keycloak);
    return axios.create({
      headers: { Authorization: `Bearer ${keycloak.token}` },
    });
  }
  return axios.create();
}

/**
 * Injects the Keycloak promise getter from the Vue app context.
 * Must be called within a setup() or composable context.
 */
export function useKeycloakPromise(): () => Promise<Keycloak> {
  const getKeycloakPromise = inject<() => Promise<Keycloak>>('getKeycloakPromise');
  if (!getKeycloakPromise) {
    throw new Error('getKeycloakPromise not provided. Ensure this is called within an authenticated context.');
  }
  return getKeycloakPromise;
}
