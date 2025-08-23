import * as LocalAuthentication from 'expo-local-authentication';

export async function checkBiometricSupport() {
  const compatible = await LocalAuthentication.hasHardwareAsync();
  if (!compatible) return false;
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  return enrolled;
}

export async function requestBiometricAuth() {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Accede con tu huella o FaceID',
      fallbackLabel: 'Usar contraseña',
      disableDeviceFallback: false,
    });
    return result.success;
  } catch {
    return false;
  }
}
