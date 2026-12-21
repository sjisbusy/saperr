import { Routes, Route } from 'react-router';
import { Layout } from './pages/Layout';
import { LevelsPage } from './pages/LevelsPage';
import { GamePage } from './pages/GamePage';
import { SettingsPage } from './pages/SettingsPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<LevelsPage />} />
        <Route path="game/:levelId" element={<GamePage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
