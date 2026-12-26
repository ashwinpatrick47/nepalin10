// Desktop/iOS Safari only — Chrome, Edge and Firefox on iOS all include
// "Safari" in their UA too, so they're excluded by their own tokens.
export function isSafari() {
  if (typeof navigator === "undefined") return false;
  return /^((?!chrome|chromium|android|crios|fxios|edgios|edg\/).)*safari/i.test(
    navigator.userAgent,
  );
}
