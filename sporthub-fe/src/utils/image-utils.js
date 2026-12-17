export const FALLBACK_FIELD_IMAGE = "/images/fields/pitch-fallback.svg";

export function handleFieldImageError(event) {
  const img = event.currentTarget;
  img.onerror = null;
  if (!img.src.endsWith(FALLBACK_FIELD_IMAGE)) {
    img.src = FALLBACK_FIELD_IMAGE;
  }
}
