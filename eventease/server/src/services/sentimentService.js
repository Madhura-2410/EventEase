const positiveWords = ['great', 'amazing', 'excellent', 'love', 'wonderful', 'fantastic', 'awesome', 'best', 'good', 'enjoyed'];
const negativeWords = ['bad', 'terrible', 'awful', 'hate', 'worst', 'poor', 'disappointing', 'boring', 'waste', 'horrible'];

export const analyzeSentiment = (text) => {
  const lower = text.toLowerCase();
  let score = 0;
  positiveWords.forEach((w) => { if (lower.includes(w)) score += 1; });
  negativeWords.forEach((w) => { if (lower.includes(w)) score -= 1; });
  if (score > 0) return 'positive';
  if (score < 0) return 'negative';
  return 'neutral';
};
