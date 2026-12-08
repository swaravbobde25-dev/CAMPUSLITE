// Smart Priority Engine: evaluates urgency from category, keywords, and student support count.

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

  // Boost based on how many students reported/supported this issue
  if (supportCount >= 12) {
    score += 22;
  } else if (supportCount >= 6) {
    score += 14;
  } else if (supportCount >= 3) {
    score += 7;
  }

  let priority = 'Low';
  if (score >= 72) {
    priority = 'Critical';
  } else if (score >= 48) {
    priority = 'High';
  } else if (score >= 28) {
    priority = 'Medium';
  }

  const isUrgent = priority === 'Critical' || priority === 'High';

  // Generate a concise one-line explanation
  let reason = `Standard ${category} priority`;
  if (matchedCritical.length > 0) {
    reason = `Safety/utility hazard detected ("${matchedCritical[0]}") in ${category}`;
  } else if (matchedHigh.length > 0) {
    reason = `High-impact keyword "${matchedHigh[0]}" detected in ${category}`;
  } else if (supportCount >= 6) {
    reason = `Escalated by ${supportCount} affected students`;
  } else if (category === 'Electrical' || category === 'Water') {
    reason = `Essential campus utility (${category}) prioritized`;
  } else if (matchedMedium.length > 0) {
    reason = `Moderate disruption ("${matchedMedium[0]}")`;
  }

  return {
    priority,
    score: Math.min(100, score),
    isUrgent,
    reason,
  };
}

export const PRIORITY_ORDER = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};
