import { Link } from 'react-router';
import { usePageTitle } from '../hooks/usePageTitle';

export function NotFoundPage() {
  usePageTitle('Страница не найдена');

  return (
    <div className="page not-found-page">
      <h1 tabIndex={-1}>Такой страницы нет</h1>
      <p>Проверьте адрес или вернитесь в каталог уровней.</p>
      <Link to="/" className="back-link">
        ← В каталог уровней
      </Link>
    </div>
  );
}
