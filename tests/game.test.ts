import { expect, test } from 'vitest';
import {
  createBoardModel,
  generateMinesModel,
  countNeighborMinesModel,
  checkWinModel,
  isValidGameState,
  openCellModel,
  toggleFlagModel,
} from '../src/game-logic';

const TEST_WIDTH = 9;
const TEST_HEIGHT = 9;
const TEST_MINES = 10;

test('тест 1: создание поля заданного размера', () => {
  const testBoard = createBoardModel(TEST_WIDTH, TEST_HEIGHT);
  expect(testBoard.length).toBe(TEST_HEIGHT);
  expect(testBoard[0].length).toBe(TEST_WIDTH);
  expect(testBoard[0][0].isMine).toBe(false);
  expect(testBoard[0][0].isOpened).toBe(false);
});

test('тест 2: генерация мин в соответствии с переданным количеством', () => {
  const testBoard = createBoardModel(TEST_WIDTH, TEST_HEIGHT);
  generateMinesModel(testBoard, 0, 0, TEST_MINES);

  let minesCount = 0;
  for (let r = 0; r < TEST_HEIGHT; r++) {
    for (let c = 0; c < TEST_WIDTH; c++) {
      if (testBoard[r][c].isMine === true) minesCount++;
    }
  }
  expect(minesCount).toBe(TEST_MINES);
});

test('тест 3: проверка сейв-зоны (3х3) вокруг первого клика', () => {
  const testBoard = createBoardModel(TEST_WIDTH, TEST_HEIGHT);
  generateMinesModel(testBoard, 4, 4, TEST_MINES);

  for (let r = 3; r <= 5; r++) {
    for (let c = 3; c <= 5; c++) {
      expect(testBoard[r][c].isMine).toBe(false);
    }
  }
});

test('тест 4: подсчёт количества мин вокруг клетки', () => {
  const testBoard = createBoardModel(TEST_WIDTH, TEST_HEIGHT);
  testBoard[0][0].isMine = true;
  testBoard[0][1].isMine = true;

  countNeighborMinesModel(testBoard);

  expect(testBoard[1][1].neighborMines).toBe(2);
  expect(testBoard[5][5].neighborMines).toBe(0);
});

test('тест 5: проверка условия победы', () => {
  const testBoard = createBoardModel(TEST_WIDTH, TEST_HEIGHT);
  testBoard[0][0].isMine = true;

  expect(checkWinModel(testBoard)).toBe(false);

  for (let r = 0; r < TEST_HEIGHT; r++) {
    for (let c = 0; c < TEST_WIDTH; c++) {
      if (!testBoard[r][c].isMine) testBoard[r][c].isOpened = true;
    }
  }
  expect(checkWinModel(testBoard)).toBe(true);
});

test('тест 6: проверка данных сохранения (валидация)', () => {
  const validBoard = createBoardModel(TEST_WIDTH, TEST_HEIGHT);
  const validState = {
    board: validBoard,
    width: TEST_WIDTH,
    height: TEST_HEIGHT,
    mines: TEST_MINES,
    firstClick: false,
    status: 'playing',
  };
  expect(isValidGameState(validState)).toBe(true);

  expect(isValidGameState(null)).toBe(false);
  expect(isValidGameState({})).toBe(false);

  const conflictBoard = createBoardModel(TEST_WIDTH, TEST_HEIGHT);
  conflictBoard[0][0].isOpened = true;
  conflictBoard[0][0].isFlagged = true;
  expect(
    isValidGameState({
      ...validState,
      board: conflictBoard,
    }),
  ).toBe(false);

  expect(
    isValidGameState({
      ...validState,
      status: 'lost',
    }),
  ).toBe(false);

  expect(
    isValidGameState({
      ...validState,
      width: 10,
    }),
  ).toBe(false);
});

test('тест 7: рекурсивное открытие пустых клеток', () => {
  const testBoard = createBoardModel(TEST_WIDTH, TEST_HEIGHT);
  testBoard[0][0].isMine = true;
  countNeighborMinesModel(testBoard);

  openCellModel(testBoard, 8, 8);

  expect(testBoard[8][8].isOpened).toBe(true);
  expect(testBoard[5][5].isOpened).toBe(true);
  expect(testBoard[0][0].isOpened).toBe(false);
});

test('тест 8: установка и снятие флага', () => {
  const testBoard = createBoardModel(TEST_WIDTH, TEST_HEIGHT);
  const maxFlags = TEST_MINES;

  expect(toggleFlagModel(testBoard, 0, 0, maxFlags)).toBe(true);
  expect(testBoard[0][0].isFlagged).toBe(true);

  openCellModel(testBoard, 0, 0);
  expect(testBoard[0][0].isOpened).toBe(false);

  expect(toggleFlagModel(testBoard, 0, 0, maxFlags)).toBe(true);
  expect(testBoard[0][0].isFlagged).toBe(false);
});

test('тест 9: нельзя поставить кол-во флагов больше лимита', () => {
  const testBoard = createBoardModel(TEST_WIDTH, TEST_HEIGHT);
  const maxFlags = 2;

  expect(toggleFlagModel(testBoard, 0, 0, maxFlags)).toBe(true);
  expect(toggleFlagModel(testBoard, 0, 1, maxFlags)).toBe(true);

  expect(toggleFlagModel(testBoard, 0, 2, maxFlags)).toBe(false);
});

test('тест 10: валидатор отсекает дробные числа и Inf', () => {
  const validBoard = createBoardModel(TEST_WIDTH, TEST_HEIGHT);
  const baseState = {
    board: validBoard,
    width: TEST_WIDTH,
    height: TEST_HEIGHT,
    mines: TEST_MINES,
    firstClick: false,
    status: 'playing',
  };

  expect(isValidGameState({ ...baseState, width: 9.5 })).toBe(false);
  expect(isValidGameState({ ...baseState, height: Infinity })).toBe(false);
  expect(isValidGameState({ ...baseState, mines: NaN })).toBe(false);
});
