export function getCountryName(countryCode: string | null | undefined): string | null {
  if (!countryCode) return null;
  try {
    const displayNames = new Intl.DisplayNames(['en'], { type: 'region' });
    return displayNames.of(countryCode) || countryCode;
  } catch (error) {
    // Fallback if Intl is not supported or throws an error for the specific code
    return countryCode;
  }
}
