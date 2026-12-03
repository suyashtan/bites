const flat = (text) => text.replace(/\s+/g, ' ').trim();

// Evidence sentences that are not in the article. It cannot judge whether the hook stretches them.
export function missingEvidence(card, articleText) {
  if (!card.evidence?.length) return ['(no evidence given)'];
  const article = flat(articleText);
  return card.evidence.filter((sentence) => !article.includes(flat(sentence)));
}
