const STOPWORDS = new Set([
  'of', 'the', 'and', 'for', 'in', 'at', 'to',
  'college', 'university', 'institute', 'institution', 'school',
  'technology', 'engineering', 'science', 'arts', 'commerce', 'management',
]);

function normalizeTokens(text) {
  if (!text || typeof text !== 'string') return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 0);
}

function getAcronym(tokens) {
  return tokens
    .filter((w) => !['of', 'the', 'and', 'for', 'in', 'at', 'to'].includes(w))
    .map((w) => w[0])
    .join('');
}

/**
 * Check whether the institution detected by OCR plausibly matches the claimed college.
 */
export function doesCollegeMatch(claimedCollege, detectedInstitution) {
  if (!claimedCollege || !detectedInstitution) return false;

  const claimedNorm = claimedCollege.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const detectedNorm = detectedInstitution.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

  if (!claimedNorm || !detectedNorm) return false;
  if (claimedNorm.includes(detectedNorm) || detectedNorm.includes(claimedNorm)) return true;

  const claimedTokens = normalizeTokens(claimedCollege);
  const detectedTokens = normalizeTokens(detectedInstitution);

  const claimedAcronym = getAcronym(claimedTokens);
  const detectedAcronym = getAcronym(detectedTokens);
  if (
    (claimedNorm.replace(/\s+/g, '') === detectedAcronym && detectedAcronym.length >= 2) ||
    (detectedNorm.replace(/\s+/g, '') === claimedAcronym && claimedAcronym.length >= 2)
  ) {
    return true;
  }

  const claimedSignificant = claimedTokens.filter((w) => w.length >= 3 && !STOPWORDS.has(w));
  const detectedSet = new Set(detectedTokens.filter((w) => w.length >= 3 && !STOPWORDS.has(w)));

  return claimedSignificant.some((w) => detectedSet.has(w));
}
