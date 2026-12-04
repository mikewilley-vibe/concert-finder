import * as LocalAuthentication from "expo-local-authentication";
import { Platform } from "react-native";

export type BiometricSupport = {
  available: boolean;
  label: "Face ID" | "Touch ID" | "biometrics";
};

export async function readBiometricSupport(): Promise<BiometricSupport> {
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    if (!hasHardware) {
      return { available: false, label: "biometrics" };
    }
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    if (!enrolled) {
      return { available: false, label: "biometrics" };
    }
    const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
    const face = types.includes(
      LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION,
    );
    const finger = types.includes(
      LocalAuthentication.AuthenticationType.FINGERPRINT,
    );
    if (Platform.OS === "ios" && face) {
      return { available: true, label: "Face ID" };
    }
    if (Platform.OS === "ios" && finger) {
      return { available: true, label: "Touch ID" };
    }
    return { available: true, label: "biometrics" };
  } catch {
    return { available: false, label: "biometrics" };
  }
}

export async function promptBiometricUnlock(label: BiometricSupport["label"]) {
  const noun = label === "biometrics" ? "biometrics" : label;
  return LocalAuthentication.authenticateAsync({
    promptMessage: `Unlock ShowSignal with ${noun}`,
    cancelLabel: "Cancel",
    fallbackLabel: "Use passcode",
    disableDeviceFallback: false,
  });
}
