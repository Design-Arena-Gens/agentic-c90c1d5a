export const timeline = {
  introHold: 1.2,
  sliceOneDuration: 3.6,
  betweenSlices: 0.8,
  sliceTwoDuration: 3.4,
  outroHold: 1.6,
};

export const SLICE_ONE_START = timeline.introHold;
export const SLICE_TWO_START =
  SLICE_ONE_START + timeline.sliceOneDuration + timeline.betweenSlices;

export const TOTAL_DURATION =
  SLICE_TWO_START + timeline.sliceTwoDuration + timeline.outroHold;

export function sliceProgress(elapsed: number, sliceIndex: 1 | 2) {
  const { sliceOneDuration, sliceTwoDuration } = timeline;
  if (sliceIndex === 1) {
    if (elapsed <= SLICE_ONE_START) return 0;
    if (elapsed >= SLICE_ONE_START + sliceOneDuration) return 1;
    return (elapsed - SLICE_ONE_START) / sliceOneDuration;
  }
  if (elapsed <= SLICE_TWO_START) return 0;
  if (elapsed >= SLICE_TWO_START + sliceTwoDuration) return 1;
  return (elapsed - SLICE_TWO_START) / sliceTwoDuration;
}

export function eased(value: number) {
  return value <= 0
    ? 0
    : value >= 1
    ? 1
    : 1 - Math.pow(1 - value, 3);
}

export function loopedTime(elapsed: number) {
  if (elapsed < TOTAL_DURATION) return elapsed;
  const overshoot = elapsed % TOTAL_DURATION;
  return overshoot;
}
