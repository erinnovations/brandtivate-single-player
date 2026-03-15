/**
 * QR code URL generation for BYOD and single-control modes.
 * Generates the URLs that should be encoded into QR codes.
 */

/**
 * Generate the URL for the BYOD join page.
 */
export function getJoinUrl(baseUrl: string, projectId: string): string {
  return `${baseUrl}/play/${projectId}/join`;
}

/**
 * Generate the URL for the control page.
 */
export function getControlUrl(baseUrl: string, projectId: string): string {
  return `${baseUrl}/play/${projectId}/control`;
}

/**
 * Generate the URL for the screen (big display) page.
 */
export function getScreenUrl(baseUrl: string, projectId: string): string {
  return `${baseUrl}/play/${projectId}/screen`;
}

/**
 * Generate the play URL (kiosk and on-demand modes).
 */
export function getPlayUrl(baseUrl: string, projectId: string): string {
  return `${baseUrl}/play/${projectId}`;
}
