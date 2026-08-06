export const TEXT_PREVIEW_MAX_BYTES = 256 * 1024;
export const IMAGE_PREVIEW_MAX_BYTES = 10 * 1024 * 1024;
export const DOCX_PREVIEW_MAX_BYTES = 10 * 1024 * 1024;

export type DocumentPreviewKind = "pdf" | "docx";

export const IMAGE_EXT_TO_MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  bmp: "image/bmp",
  ico: "image/x-icon",
  avif: "image/avif",
};

export const AUDIO_EXT_TO_MIME: Record<string, string> = {
  mp3: "audio/mpeg",
  wav: "audio/wav",
  ogg: "audio/ogg",
  oga: "audio/ogg",
  opus: "audio/ogg",
  m4a: "audio/mp4",
  aac: "audio/aac",
  flac: "audio/flac",
  weba: "audio/webm",
  webm: "audio/webm",
};

export const DOCUMENT_EXT_TO_MIME: Record<DocumentPreviewKind, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

function getBaseName(filePath: string): string {
  return filePath.replace(/\\/g, "/").split("/").pop() ?? "";
}

export function getFileExt(filePath: string): string {
  return getBaseName(filePath).toLowerCase().split(".").pop() ?? "";
}

export function getImageMime(filePath: string): string | null {
  return IMAGE_EXT_TO_MIME[getFileExt(filePath)] ?? null;
}

export function getAudioMime(filePath: string): string | null {
  return AUDIO_EXT_TO_MIME[getFileExt(filePath)] ?? null;
}

export function getDocumentMime(filePath: string): string | null {
  return DOCUMENT_EXT_TO_MIME[getFileExt(filePath) as DocumentPreviewKind] ?? null;
}

export function documentPreviewKind(filePath: string): DocumentPreviewKind | null {
  const ext = getFileExt(filePath);
  if (ext === "pdf" || ext === "docx") return ext;
  return null;
}

export function isImagePath(filePath: string): boolean {
  return getImageMime(filePath) !== null;
}

export function isAudioPath(filePath: string): boolean {
  return getAudioMime(filePath) !== null;
}

export function isDocumentPreviewPath(filePath: string): boolean {
  return documentPreviewKind(filePath) !== null;
}

/**
 * Extensions always treated as binary (no NUL sniffing needed). Kept
 * conservative — text-capable formats are intentionally absent.
 */
export const BINARY_EXTENSIONS: ReadonlySet<string> = new Set([
  // archives & disk images
  "zip", "tar", "gz", "tgz", "tbz2", "bz2", "xz", "zst", "br", "7z", "rar", "iso", "img",
  // executables, libraries, bytecode
  "exe", "dll", "so", "dylib", "o", "a", "lib", "obj", "class", "jar", "war", "wasm", "pyc", "pyd", "elf",
  // databases & columnar data
  "sqlite", "sqlite3", "db", "parquet", "arrow", "avro", "orc", "h5", "hdf5", "npy", "npz", "mat",
  // fonts
  "woff", "woff2", "ttf", "otf", "eot",
  // office/binary documents & design files
  "xls", "xlsx", "ppt", "pptx", "doc", "psd", "ai", "skp", "fig",
  // video
  "mp4", "mkv", "avi", "mov", "webm", "m4v", "mpg", "mpeg", "wmv", "3gp",
  // installers & packages
  "apk", "ipa", "deb", "rpm", "msi", "dmg", "pkg", "crx",
  // captures, dumps, misc
  "pcap", "pcapng", "dmp", "minidump", "core", "bin", "dat", "out",
]);

export function isBinaryExtension(ext: string): boolean {
  return BINARY_EXTENSIONS.has(ext);
}

/** NUL bytes in the head of a file are a strong binary marker for text formats. */
export function isBinaryBuffer(buffer: Uint8Array): boolean {
  return buffer.includes(0);
}
