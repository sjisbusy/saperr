import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { useSettings } from '../context/useSettings';
import { playButtonSound } from '../sound';
import { LayoutContext, GameEffect } from './layout-context';

export function Layout() {
  const { settings, updateSettings } = useSettings();
  const location = useLocation();
  const [gameEffect, setGameEffect] = useState<GameEffect>(null);

  useEffect(() => {
    document.querySelector('h1')?.focus();
  }, [location.pathname]);

  let appClass = `app-container theme-${settings.theme}`;
  if (gameEffect === 'lost') appClass += ' game-over-effect';
  if (gameEffect === 'won') appClass += ' game-win-effect';

  const handleToggleSound = () => {
    const next = !settings.soundEnabled;
    updateSettings({ soundEnabled: next });
    if (next) playButtonSound();
  };

  const handleToggleTheme = () => {
    updateSettings({
      theme: settings.theme === 'light' ? 'dark' : 'light',
    });
  };

  const isCatalogActive =
    location.pathname === '/' || location.pathname.startsWith('/game');

  return (
    <LayoutContext.Provider value={{ setGameEffect }}>
      <div className={appClass}>
        <nav className="app-nav" aria-label="Основная навигация">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive || isCatalogActive ? 'nav-link active' : 'nav-link'
            }
          >
            Каталог
          </NavLink>
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              isActive ? 'nav-link active' : 'nav-link'
            }
          >
            Настройки
          </NavLink>
          <div className="nav-quick-controls">
            <button
              className="nav-quick-btn"
              onClick={handleToggleSound}
              title="Включить/выключить звук"
              aria-label="Включить/выключить звук"
            >
              {settings.soundEnabled ? '🔊' : '🔇'}
            </button>
            <button
              className="nav-quick-btn"
              onClick={handleToggleTheme}
              title="Сменить тему"
              aria-label="Сменить тему"
            >
              {settings.theme === 'light' ? '🌙' : '☀️'}
            </button>
          </div>
        </nav>

        <Outlet />
      </div>
    </LayoutContext.Provider>
  );
}
