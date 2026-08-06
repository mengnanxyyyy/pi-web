import assert from "node:assert/strict";
import test from "node:test";

async function loadSubject() {
  return import("./file-types.ts");
}

test("detects image, audio, and document preview paths", async () => {
  const {
    getAudioMime,
    getDocumentMime,
    getImageMime,
    isAudioPath,
    isDocumentPreviewPath,
    isImagePath,
  } = await loadSubject();

  assert.equal(getImageMime("/tmp/screenshot.PNG"), "image/png");
  assert.equal(getAudioMime("C:\\Users\\me\\voice.OPUS"), "audio/ogg");
  assert.equal(getDocumentMime("/tmp/report.docx"), "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  assert.equal(isImagePath("/tmp/screenshot.PNG"), true);
  assert.equal(isAudioPath("C:\\Users\\me\\voice.OPUS"), true);
  assert.equal(isDocumentPreviewPath("/tmp/report.pdf"), true);
  assert.equal(isDocumentPreviewPath("/tmp/report.txt"), false);
});

test("extracts extensions from mixed path styles", async () => {
  const { documentPreviewKind, getFileExt } = await loadSubject();

  assert.equal(getFileExt("/tmp/archive.tar.gz"), "gz");
  assert.equal(getFileExt("C:\\Users\\me\\photo.AVIF"), "avif");
  assert.equal(documentPreviewKind("/tmp/manual.PDF"), "pdf");
  assert.equal(documentPreviewKind("/tmp/manual.md"), null);
});

test("flags known binary extensions", async () => {
  const { isBinaryExtension } = await loadSubject();

  for (const ext of ["zip", "gz", "tar", "exe", "dll", "so", "wasm", "pyc", "sqlite", "xlsx", "ttf", "mp4", "deb"]) {
    assert.equal(isBinaryExtension(ext), true, `expected ${ext} to be binary`);
  }
});

test("does not flag text/code extensions", async () => {
  const { isBinaryExtension } = await loadSubject();

  for (const ext of ["ts", "tsx", "js", "json", "md", "py", "txt", "yml", "sh", "html", "css"]) {
    assert.equal(isBinaryExtension(ext), false, `expected ${ext} to be text`);
  }
});

test("detects binary content via NUL bytes", async () => {
  const { isBinaryBuffer } = await loadSubject();

  assert.equal(isBinaryBuffer(new Uint8Array([0x61, 0x62, 0x63])), false);
  assert.equal(isBinaryBuffer(new Uint8Array([0x61, 0x00, 0x62])), true);
  assert.equal(isBinaryBuffer(new Uint8Array([0x1f, 0x8b, 0x08, 0x00])), true);
  assert.equal(isBinaryBuffer(new Uint8Array([])), false);
});

test("lowercases extensions from mixed path styles", async () => {
  const { getFileExt } = await loadSubject();

  assert.equal(getFileExt("a.TXT"), "txt");
  assert.equal(getFileExt("archive.Tar.Gz"), "gz");
  assert.equal(getFileExt(".gitignore"), "gitignore");
  assert.equal(getFileExt("noext"), "noext");
});
