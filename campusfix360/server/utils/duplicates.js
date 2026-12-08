const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of',
  'with', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has',
  'had', 'do', 'does', 'did', 'not', 'no', 'from', 'by', 'as', 'it', 'this',
  'that', 'there', 'here', 'very', 'please', 'fix', 'issue', 'problem', 'near',
  'room', 'floor', 'block', 'campus', 'students', 'need', 'broken', 'working',
]);

function tokenize(text = '') {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));
}

export function findSimilarOpenComplaints(openComplaints, { title = '', description = '' }) {
  const inputTokens = new Set(tokenize(`${title} ${description}`));
  if (inputTokens.size === 0) return [];

  const matches = [];
  for (const candidate of openComplaints) {
    const candTokens = new Set(tokenize(`${candidate.title} ${candidate.description}`));
    if (candTokens.size === 0) continue;

    let overlapCount = 0;
    const sharedKeywords = [];
    for (const token of inputTokens) {
      if (candTokens.has(token)) {
        overlapCount += 1;
        sharedKeywords.push(token);
      }
    }

    const unionSize = new Set([...inputTokens, ...candTokens]).size;
    const jaccard = unionSize > 0 ? overlapCount / unionSize : 0;

    if (overlapCount >= 2 || (overlapCount >= 1 && jaccard >= 0.22)) {
      matches.push({
        complaint: candidate,
        score: jaccard,
        sharedKeywords,
      });
    }
  }

  return matches.sort((a, b) => b.score - a.score);
}
