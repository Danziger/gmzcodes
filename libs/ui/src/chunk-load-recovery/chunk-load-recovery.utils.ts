import {
  CHUNK_LOAD_RECOVERY_ASSET_PATH,
  CHUNK_LOAD_RECOVERY_WINDOW_MS,
} from './chunk-load-recovery.constants';
import type { ChunkLoadRecoveryScriptOptions } from './chunk-load-recovery.types';

/**
 * Inline source for the root document.
 *
 * After a GitHub Pages deploy, HTML can stay cached for about 10 minutes
 * while hashed asset chunks from the previous build are already gone. This
 * reloads the page once when that mismatch shows up as a `ChunkLoadError` or
 * a failed script whose `src` contains `assetPath`. A `sessionStorage` stamp
 * blocks a second reload within 15 seconds.
 */
export function chunkLoadRecoveryScript({
  storageKey,
  assetPath = CHUNK_LOAD_RECOVERY_ASSET_PATH,
}: ChunkLoadRecoveryScriptOptions): string {
  const key = JSON.stringify(storageKey);
  const path = JSON.stringify(assetPath);

  return `(function () {
  var key = ${ key };
  var windowMs = ${ CHUNK_LOAD_RECOVERY_WINDOW_MS };

  function recent() {
    try {
      var raw = sessionStorage.getItem(key);
      if (!raw) return false;
      return Date.now() - Number(raw) < windowMs;
    } catch (e) {
      return false;
    }
  }

  function mark() {
    try {
      sessionStorage.setItem(key, String(Date.now()));
    } catch (e) {}
  }

  function isChunkMessage(msg) {
    if (!msg) return false;
    return /ChunkLoadError|Loading chunk [\\w-]+ failed/i.test(String(msg));
  }

  function recover() {
    if (recent()) return;
    mark();
    window.location.reload();
  }

  window.addEventListener(
    "error",
    function (e) {
      var t = e && e.target;
      if (t && t.tagName === "SCRIPT" && t.src && t.src.indexOf(${ path }) !== -1) {
        recover();
        return;
      }
      if (isChunkMessage(e && e.message)) recover();
    },
    true,
  );

  window.addEventListener("unhandledrejection", function (e) {
    var r = e && e.reason;
    if (!r) return;
    if (r.name === "ChunkLoadError" || isChunkMessage(r.message || r)) recover();
  });
})();`;
}
