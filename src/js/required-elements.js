/** Guard feature startup when page markup and feature code drift apart. */
export function hasRequiredElements(
  documentRef,
  featureName,
  elementIds,
  logger = console,
) {
  const missing = elementIds.filter((id) => !documentRef.getElementById(id));
  if (missing.length) {
    logger.error(
      `[${featureName}] initialization skipped; missing required element(s): ${missing.map((id) => `#${id}`).join(", ")}`,
    );
    return false;
  }
  return true;
}
