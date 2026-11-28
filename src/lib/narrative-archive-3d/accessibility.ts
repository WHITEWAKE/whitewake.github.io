export interface Archive3DCapabilitySnapshot {
  hasWebGL: boolean;
  prefersReducedMotion: boolean;
  saveDataEnabled: boolean;
  deviceMemoryGb: number | null;
  assetAvailable: boolean;
}

export interface Archive3DAccessibilityPolicy {
  requireExplicitUserOptIn: true;
  alwaysKeep2DAvailable: true;
  allowAutoplayAudio: false;
  escapeKeyExitsTo2D: true;
  keyboardNavigationRequired: true;
  disposeGpuOnExit: true;
  skipTransitionsUnderReducedMotion: true;
}

export const ARCHIVE_3D_ACCESSIBILITY_POLICY: Archive3DAccessibilityPolicy = {
  requireExplicitUserOptIn: true,
  alwaysKeep2DAvailable: true,
  allowAutoplayAudio: false,
  escapeKeyExitsTo2D: true,
  keyboardNavigationRequired: true,
  disposeGpuOnExit: true,
  skipTransitionsUnderReducedMotion: true,
} as const;

export interface Archive3DEligibilityResult {
  canOffer3DMode: boolean;
  defaultMode: '2d';
  preferStaticCameraTransitions: boolean;
  blockReason:
    | null
    | 'asset-not-published'
    | 'webgl-unavailable'
    | 'save-data-active'
    | 'low-device-memory';
}

/**
 * Evaluates whether the browser session may safely load the optional on-demand
 * 3D library layer without ever blocking immediate 2D HTML reading.
 */
export function evaluateArchive3DEligibility(
  snapshot: Archive3DCapabilitySnapshot
): Archive3DEligibilityResult {
  if (!snapshot.assetAvailable) {
    return {
      canOffer3DMode: false,
      defaultMode: '2d',
      preferStaticCameraTransitions: snapshot.prefersReducedMotion,
      blockReason: 'asset-not-published',
    };
  }

  if (!snapshot.hasWebGL) {
    return {
      canOffer3DMode: false,
      defaultMode: '2d',
      preferStaticCameraTransitions: true,
      blockReason: 'webgl-unavailable',
    };
  }

  if (snapshot.saveDataEnabled) {
    return {
      canOffer3DMode: false,
      defaultMode: '2d',
      preferStaticCameraTransitions: true,
      blockReason: 'save-data-active',
    };
  }

  if (snapshot.deviceMemoryGb !== null && snapshot.deviceMemoryGb < 2) {
    return {
      canOffer3DMode: false,
      defaultMode: '2d',
      preferStaticCameraTransitions: true,
      blockReason: 'low-device-memory',
    };
  }

  return {
    canOffer3DMode: true,
    defaultMode: '2d',
    preferStaticCameraTransitions: snapshot.prefersReducedMotion,
    blockReason: null,
  };
}

