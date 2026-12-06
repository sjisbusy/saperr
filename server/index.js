import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const ALL_LEVELS = [
  { id: 'easy', name: 'Новичок', width: 9, height: 9, mines: 10 },
  { id: 'medium', name: 'Любитель', width: 12, height: 12, mines: 20 },
  { id: 'hard', name: 'Профи', width: 16, height: 16, mines: 40 },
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

app.get('/api/levels/:id', (req, res) => {
  const { id } = req.params;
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
