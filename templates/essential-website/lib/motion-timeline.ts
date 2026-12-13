// The reveal timeline every section's copy runs on: lines fade in one stagger apart, and
// the buttons follow once the last line has landed.
export const LINE_FADE_SECONDS = 0.28;
const LINE_STAGGER_SECONDS = 0.1;
export const BUTTON_STAGGER_SECONDS = 0.12;

export function getLineDelay(lineIndex: number): number {
  return Math.max(Math.floor(lineIndex), 0) * LINE_STAGGER_SECONDS;
}

export function getLineExitDelay(lineIndex: number, lineCount: number): number {
  const lastIndex = Math.max(Math.floor(lineCount) - 1, 0);
  const boundedIndex = Math.min(Math.max(Math.floor(lineIndex), 0), lastIndex);
  return getLineDelay(lastIndex - boundedIndex);
}

function getCopyRevealDuration(lineCount: number): number {
  const boundedLineCount = Math.max(Math.floor(lineCount), 1);
  return getLineDelay(boundedLineCount - 1) + LINE_FADE_SECONDS;
}

/** A button's delay: after the copy's last line lands, one stagger per button. */
export function getButtonDelay(buttonIndex: number, lineCount: number): number {
  return getCopyRevealDuration(lineCount) + Math.max(buttonIndex, 0) * BUTTON_STAGGER_SECONDS;
}
