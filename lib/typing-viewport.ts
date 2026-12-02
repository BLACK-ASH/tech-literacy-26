export function nextPassageScrollTop(
  caretTopInViewport: number,
  viewportHeight: number,
  currentScrollTop: number,
  anchor = 0.35,
) {
  return Math.max(0, currentScrollTop + caretTopInViewport - viewportHeight * anchor);
}
