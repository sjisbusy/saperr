export function isLevelPlayable(
  width: number,
  height: number,
  mines: number,
): boolean {
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    !Number.isInteger(mines)
  ) {
    return false;
  }

  if (width < 5 || width > 50 || height < 5 || height > 50) {
    return false;
  }

  if (mines <= 0) {
    return false;
  }

  const maxMines = width * height - 9;
  if (mines > maxMines) {
    return false;
  }

  return true;
}
