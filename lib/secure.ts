import * as SecureStore from 'expo-secure-store';

export const SECURE_KEYS = {
  SESSION: 'secure:session',        // JSON { access_token, refresh_token, expires_at? }
  USER_ID: 'secure:user_id',        // string
  GYM_ID: 'secure:gym_id',          // string
} as const;

export async function secureSet(key: string, value: string) {
  await SecureStore.setItemAsync(key, value, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function secureGet(key: string) {
  return SecureStore.getItemAsync(key);
}

export async function secureDelete(key: string) {
  return SecureStore.deleteItemAsync(key);
}
