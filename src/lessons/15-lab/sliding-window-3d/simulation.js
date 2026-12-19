export const ARRAY_VALUES = [4, 2, 7, 1, 8, 3, 6];
export const WINDOW_SIZE = 3;
export const MAX_WINDOW_START = ARRAY_VALUES.length - WINDOW_SIZE;

export const WINDOW_STEPS = (() => {
  const steps = [];
  let maxSum = -Infinity;
  let maxRange = [0, WINDOW_SIZE - 1];

  for (let start = 0; start <= MAX_WINDOW_START; start++) {
    const end = start + WINDOW_SIZE - 1;
    const elements = ARRAY_VALUES.slice(start, end + 1);
    const sum = elements.reduce((acc, v) => acc + v, 0);
    const previousSum = start === 0 ? null : steps[start - 1].sum;
    const outgoingIndex = start === 0 ? null : start - 1;
    const outgoingValue = outgoingIndex === null ? null : ARRAY_VALUES[outgoingIndex];
    const incomingIndex = start === 0 ? null : end;
    const incomingValue = incomingIndex === null ? null : ARRAY_VALUES[incomingIndex];
    const retainedIndices = start === 0 ? [0, 1, 2] : [start, start + 1];

    const isNewMax = sum > maxSum;
    if (isNewMax) {
      maxSum = sum;
      maxRange = [start, end];
    }

    steps.push({
      step: start,
      startIndex: start,
      endIndex: end,
      elements: [...elements],
      sum,
      previousSum,
      outgoingIndex,
      outgoingValue,
      incomingIndex,
      incomingValue,
      retainedIndices,
      maxSumSoFar: maxSum,
      maxRangeSoFar: [maxRange[0], maxRange[1]],
      isNewMax,
    });
  }

  return steps;
})();

export function getElementRole(index, stepData) {
  if (!stepData) return 'neutral';
  if (stepData.outgoingIndex === index) return 'outgoing';
  if (stepData.incomingIndex === index) return 'incoming';
  if (index >= stepData.startIndex && index <= stepData.endIndex) return 'retained';
  return 'neutral';
}
