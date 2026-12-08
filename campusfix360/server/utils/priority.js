const CRITICAL_KEYWORDS = [
  'sparking',
  'short circuit',
  'fire',
  'smoke',
  'shock',
  'electrocution',
  'water supply failure',
  'no electricity',
  'power outage',
  'flooding',
  'burst pipe',
  'gas leak',
  'sewage overflow',
  'exposed wire',
  'burning smell',
];

const HIGH_KEYWORDS = [
  'leak',
  'leaking',
  'no water',
  'water outage',
  'broken glass',
  'blackout',
  'router down',
  'no wifi',
  'wifi down',
  'network down',
  'stuck',
  'clogged',
  'overflow',
  'urgent',
  'emergency',
  'hazard',
  'unsafe',
  'slippery',
];

const MEDIUM_KEYWORDS = [
  'flickering',
  'slow',
  'broken',
  'damaged',
  'dirty',
  'smell',
  'odor',
  'ac not working',
  'fan not working',
  'projector',
  'chair',
  'bench',
  'door',
];

const CATEGORY_BASE_SCORE = {
  Electrical: 28,
  Water: 26,
  'Wi-Fi': 18,
  Cleanliness: 15,
  Furniture: 12,
  Other: 10,
};

export function analyzePriority({
  title = '',
  description = '',
  category = 'Other',
  supportCount = 1,
}) {
  const text = `${title} ${description}`.toLowerCase();
  let score = CATEGORY_BASE_SCORE[category] ?? 10;
  const matchedCritical = CRITICAL_KEYWORDS.filter((kw) => text.includes(kw));
  const matchedHigh = HIGH_KEYWORDS.filter((kw) => text.includes(kw));
  const matchedMedium = MEDIUM_KEYWORDS.filter((kw) => text.includes(kw));

  if (matchedCritical.length > 0) {
    score += 55 + (matchedCritical.length - 1) * 8;
  } else if (matchedHigh.length > 0) {
    score += 32 + (matchedHigh.length - 1) * 6;
  } else if (matchedMedium.length > 0) {
    score += 14 + (matchedMedium.length - 1) * 4;
  }

  if (supportCount >= 12) score += 22;
  else if (supportCount >= 6) score += 14;
  else if (supportCount >= 3) score += 7;

  let priority = 'Low';
  if (score >= 72) priority = 'Critical';
  else if (score >= 48) priority = 'High';
  else if (score >= 28) priority = 'Medium';

  let urgentReason = `Standard ${category} priority`;
  if (matchedCritical.length > 0) {
    urgentReason = `Safety/utility hazard detected ("${matchedCritical[0]}") in ${category}`;
  } else if (matchedHigh.length > 0) {
    urgentReason = `High-impact keyword "${matchedHigh[0]}" detected in ${category}`;
  } else if (supportCount >= 6) {
    urgentReason = `Escalated by ${supportCount} affected students`;
  } else if (category === 'Electrical' || category === 'Water') {
    urgentReason = `Essential campus utility (${category}) prioritized`;
  } else if (matchedMedium.length > 0) {
    urgentReason = `Moderate disruption ("${matchedMedium[0]}")`;
  }

  return {
    priority,
    priorityScore: Math.min(100, score),
    urgentReason,
  };
}
