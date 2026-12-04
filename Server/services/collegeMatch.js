const CONNECTOR_WORDS = new Set(['of', 'the', 'and', 'for', 'in', 'at', 'to']);

const NON_DISTINCTIVE = new Set([
  ...CONNECTOR_WORDS,
  // Generic academic terms
  'college', 'university', 'institute', 'institution', 'school',
  'technology', 'engineering', 'science', 'arts', 'commerce', 'management',
  'academy', 'campus', 'centre', 'center',
  // Generic prefixes
  'iit', 'nit', 'iiit', 'bits',
  // City / region names
  'mumbai', 'bombay', 'delhi', 'pune', 'thane', 'navi', 'chennai',
  'bangalore', 'bengaluru', 'hyderabad', 'kolkata', 'ahmedabad',
  'jaipur', 'lucknow', 'kanpur', 'nagpur', 'indore', 'surat', 'india',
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
    .filter((w) => !CONNECTOR_WORDS.has(w))
    .map((w) => w[0])
    .join('');
}

function hasSameCoreTokenSet(tokensA, tokensB) {
  const coreA = tokensA.filter((w) => !CONNECTOR_WORDS.has(w));
  const coreB = tokensB.filter((w) => !CONNECTOR_WORDS.has(w));
  if (coreA.length < 2 || coreB.length < 2) return false;
  const setA = new Set(coreA);
  const setB = new Set(coreB);
  if (setA.size !== setB.size) return false;
  return [...setA].every((w) => setB.has(w));
}

function matchesPrefixAcronym(shortTokens, longTokens) {
  if (shortTokens.length < 2 || longTokens.length < 3) return false;
  const acronymWord = shortTokens[0];
  if (acronymWord.length < 3) return false;

  const longNonConnector = longTokens.filter((w) => !CONNECTOR_WORDS.has(w));
  if (longNonConnector.length <= acronymWord.length) return false;

  const prefixAcronym = longNonConnector
    .slice(0, acronymWord.length)
    .map((w) => w[0])
    .join('');
  if (prefixAcronym !== acronymWord) return false;

  const longSet = new Set(longNonConnector.slice(acronymWord.length));
  const remainingShort = shortTokens.slice(1).filter((w) => !CONNECTOR_WORDS.has(w));
  return remainingShort.length > 0 && remainingShort.every((w) => longSet.has(w));
}

/**
 * Check whether the institution detected by OCR plausibly matches the claimed college.
 * When in doubt, returns false so the submission routes to manual review.
 */
export function doesCollegeMatch(claimedCollege, detectedInstitution) {
  if (!claimedCollege || !detectedInstitution) return false;

  const claimedNorm = claimedCollege.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const detectedNorm = detectedInstitution.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

  if (!claimedNorm || !detectedNorm) return false;
  if (claimedNorm.includes(detectedNorm) || detectedNorm.includes(claimedNorm)) return true;

  const claimedTokens = normalizeTokens(claimedCollege);
  const detectedTokens = normalizeTokens(detectedInstitution);

  // Same words in different order (e.g. "University of Mumbai" vs "Mumbai University")
  if (hasSameCoreTokenSet(claimedTokens, detectedTokens)) return true;

  // Full acronym match (3+ characters)
  const claimedAcronym = getAcronym(claimedTokens);
  const detectedAcronym = getAcronym(detectedTokens);
  if (
    (claimedNorm.replace(/\s+/g, '') === detectedAcronym && detectedAcronym.length >= 3) ||
    (detectedNorm.replace(/\s+/g, '') === claimedAcronym && claimedAcronym.length >= 3)
  ) {
    return true;
  }

  // Acronym prefix + matching location/suffix (e.g. "IIT Bombay" vs "Indian Institute of Technology Bombay")
  if (matchesPrefixAcronym(claimedTokens, detectedTokens) || matchesPrefixAcronym(detectedTokens, claimedTokens)) {
    return true;
  }

  // Distinctive token overlap: require >= half of claimed distinctive tokens (min 1)
  const claimedDistinctive = claimedTokens.filter((w) => w.length >= 3 && !NON_DISTINCTIVE.has(w));
  if (claimedDistinctive.length === 0) return false;

  const detectedDistinctiveSet = new Set(
    detectedTokens.filter((w) => w.length >= 3 && !NON_DISTINCTIVE.has(w))
  );

  const matchCount = claimedDistinctive.filter((w) => detectedDistinctiveSet.has(w)).length;
  const requiredMatches = Math.max(1, Math.ceil(claimedDistinctive.length / 2));

  return matchCount >= requiredMatches;
}
