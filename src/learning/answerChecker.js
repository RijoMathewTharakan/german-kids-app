const OUTER_PUNCTUATION = /^[\s.,;:!?"'«»„“”‚‘’]+|[\s.,;:!?"'«»„“”‚‘’]+$/gu;

export const cleanAnswer = (value) => String(value ?? '')
  .normalize('NFC')
  .replace(/\s+/gu, ' ')
  .trim()
  .replace(OUTER_PUNCTUATION, '')
  .trim();

const keyboardFallback = (value) => value.toLowerCase()
  .replaceAll('ä', 'ae')
  .replaceAll('ö', 'oe')
  .replaceAll('ü', 'ue')
  .replaceAll('ß', 'ss');

const editDistance = (left, right) => {
  const previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let row = 1; row <= left.length; row += 1) {
    const current = [row];
    for (let column = 1; column <= right.length; column += 1) {
      current[column] = Math.min(
        previous[column] + 1,
        current[column - 1] + 1,
        previous[column - 1] + (left[row - 1] === right[column - 1] ? 0 : 1)
      );
    }
    previous.splice(0, previous.length, ...current);
  }
  return previous[right.length];
};

export const checkGermanAnswer = (given, expected, acceptedAnswers = []) => {
  const answer = cleanAnswer(given);
  const targets = [expected, ...acceptedAnswers].map(cleanAnswer).filter(Boolean);

  if (!answer) return { verdict: 'wrong', expected: cleanAnswer(expected) };
  if (targets.includes(answer)) return { verdict: 'correct', expected: cleanAnswer(expected) };

  for (const target of targets) {
    if (answer.toLowerCase() === target.toLowerCase()) {
      return { verdict: 'almost_capitalization', expected: target };
    }
  }

  if (targets.some((target) => keyboardFallback(answer) === keyboardFallback(target))) {
    return { verdict: 'correct_variant', expected: cleanAnswer(expected) };
  }

  const foldedAnswer = keyboardFallback(answer);
  if (targets.some((target) => {
    const foldedTarget = keyboardFallback(target);
    return foldedTarget.length >= 5 && editDistance(foldedAnswer, foldedTarget) === 1;
  })) {
    return { verdict: 'almost_typo', expected: cleanAnswer(expected) };
  }

  return { verdict: 'wrong', expected: cleanAnswer(expected) };
};

export const isAcceptedVerdict = (verdict) => (
  verdict === 'correct' || verdict === 'correct_variant' || verdict === 'almost_capitalization'
);
