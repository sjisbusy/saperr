import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const ALL_LEVELS = [
  { id: 'tiny', name: 'Блиц (5x5)', width: 5, height: 5, mines: 3 },
  { id: 'easy', name: 'Классический (9x9)', width: 9, height: 9, mines: 10 },
  { id: 'medium', name: 'Средний (12x12)', width: 12, height: 12, mines: 20 },
  { id: 'hard', name: 'Большой (16x16)', width: 16, height: 16, mines: 40 },
  { id: 'wide', name: 'Растянутый (20x10)', width: 20, height: 10, mines: 30 },
  { id: 'huge', name: 'Экстрим (25x25)', width: 25, height: 25, mines: 100 },
];

const MOCK_DELAY = Number(process.env.MOCK_DELAY || 0);
const MOCK_ERROR = process.env.MOCK_ERROR === 'true';
const MOCK_REMOVE = (process.env.MOCK_REMOVE || '').split(',').filter(Boolean);

app.get('/api/levels', async (req, res) => {
  if (MOCK_DELAY > 0) {
    await new Promise((r) => setTimeout(r, MOCK_DELAY));
  }

  if (MOCK_ERROR) {
    return res.status(500).json({ error: 'Партнёр временно недоступен' });
  }

  const search = (req.query.search || '').toString().toLowerCase();

  const levels = ALL_LEVELS.filter((l) => !MOCK_REMOVE.includes(l.id)).filter(
    (l) => l.name.toLowerCase().includes(search),
  );

  res.json(levels);
});

app.get('/api/levels/:id', async (req, res) => {
  if (MOCK_DELAY > 0) {
    await new Promise((r) => setTimeout(r, MOCK_DELAY));
  }

  if (MOCK_ERROR) {
    return res.status(500).json({ error: 'Партнёр временно недоступен' });
  }

  const { id } = req.params;

  if (MOCK_REMOVE.includes(id)) {
    return res.status(404).json({ error: 'Уровень не найден' });
  }

  const level = ALL_LEVELS.find((l) => l.id === id);
  if (!level) {
    return res.status(404).json({ error: 'Уровень не найден' });
  }
  res.json(level);
});

app.listen(PORT, () => {
  console.log(`Mock server on http://localhost:${PORT}`);
  if (MOCK_DELAY) console.log(`  ⏱️  MOCK_DELAY = ${MOCK_DELAY}ms`);
  if (MOCK_ERROR) console.log(`  ⚠️  MOCK_ERROR = true`);
  if (MOCK_REMOVE.length)
    console.log(`  🗑️  MOCK_REMOVE = ${MOCK_REMOVE.join(',')}`);
});
