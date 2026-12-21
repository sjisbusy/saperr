import { Link } from 'react-router';
import { useSettings } from '../context/useSettings';
import { usePageTitle } from '../hooks/usePageTitle';
import { playButtonSound } from '../sound';
import { loadAnySavedGame } from '../storage';

export function SettingsPage() {
  usePageTitle('Настройки');
  const { settings, updateSettings } = useSettings();
  const saved = loadAnySavedGame();

  const handleToggleSound = () => {
    const next = !settings.soundEnabled;
    updateSettings({ soundEnabled: next });
    if (next) playButtonSound();
  };

  return (
    <div className="page settings-page">
      <h1 tabIndex={-1}>Настройки</h1>

      <div className="settings-row">
        <span>Тема оформления</span>
        <button
          onClick={() =>
            updateSettings({
              theme: settings.theme === 'light' ? 'dark' : 'light',
            })
          }
        >
          {settings.theme === 'light' ? 'Светлая 🌙' : 'Тёмная ☀️'}
        </button>
      </div>

      <div className="settings-row">
        <span>Звук</span>
        <button onClick={handleToggleSound}>
          {settings.soundEnabled ? 'Включён 🔊' : 'Выключен 🔇'}
        </button>
      </div>

      <div className="settings-row">
        <span>Имя игрока</span>
        <input
          type="text"
          maxLength={15}
          placeholder="Имя игрока"
          value={settings.playerName}
          onChange={(e) =>
            updateSettings({ playerName: e.target.value.substring(0, 15) })
          }
          aria-label="Имя игрока"
        />
      </div>

      <p className="settings-note">
        Настройки сохраняются на этом устройстве и не передаются по ссылке.
      </p>

      <div className="settings-links">
        {saved && (
          <Link to={`/game/${saved.levelId}`} className="back-link">
            ← К игре
          </Link>
        )}
        <Link to="/" className="back-link">
          ← В каталог уровней
        </Link>
      </div>
    </div>
  );
}
