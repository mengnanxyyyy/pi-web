/**
 * Upload size limits shared between the client (fast pre-check before any
 * bytes hit the wire) and the server (authoritative enforcement).
 * Kept free of node built-ins so client components can import it.
 */
export const MAX_UPLOAD_FILE_BYTES = 25 * 1024 * 1024;
export const MAX_UPLOAD_TOTAL_BYTES = 100 * 1024 * 1024;
