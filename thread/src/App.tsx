import { useEffect, useState } from 'react';

type Message = {
  id: string;
  pseudonym: string;
  content: string;
  createdAt: string;
};
type MessagePage = { items: Message[]; total: number };

const PAGE_SIZE = 20;
const REFRESH_DELAY = 5000;
const AVATAR_COLORS = 6;

function formatDate(date: string) {
  return new Date(date).toLocaleString('fr-FR', {
    dateStyle: 'long',
    timeStyle: 'short',
  });
}

function avatarColor(name: string) {
  const sum = [...name].reduce((total, char) => total + char.charCodeAt(0), 0);
  return sum % AVATAR_COLORS;
}

export function App() {
  const [page, setPage] = useState(0);
  const [data, setData] = useState<MessagePage | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(
          `/api/messages?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}`,
          { signal: controller.signal },
        );
        if (!response.ok) throw new Error();
        setData(await response.json());
        setFailed(false);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }

    load();
    const timer = setInterval(load, REFRESH_DELAY);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [page]);

  const pageCount = Math.ceil((data?.total ?? 0) / PAGE_SIZE);

  return (
    <main>
      <header>
        <h1>Incognito</h1>
        <a href="http://localhost:8080">Écrire un message</a>
      </header>
      {pageCount > 1 && (
        <nav aria-label="Pagination">
          <button
            disabled={page + 1 >= pageCount}
            onClick={() => setPage(page + 1)}
          >
            Plus anciens
          </button>
          <span>
            Page {page + 1} sur {pageCount}
          </span>
          <button disabled={page === 0} onClick={() => setPage(page - 1)}>
            Plus récents
          </button>
        </nav>
      )}
      {failed && (
        <p className="error" role="alert">
          Impossible de charger les messages. Nouvel essai dans quelques
          secondes.
        </p>
      )}
      {!data && !failed && <p className="notice">Chargement des messages...</p>}
      {data?.total === 0 && (
        <p className="notice">Aucun message pour le moment.</p>
      )}
      <ul key={page}>
        {data?.items.map((message) => (
          <li key={message.id}>
            <span
              className={`avatar color-${avatarColor(message.pseudonym)}`}
              aria-hidden="true"
            >
              {message.pseudonym[0].toUpperCase()}
            </span>
            <div className="bubble">
              <strong>{message.pseudonym}</strong>
              <p>{message.content}</p>
              <time dateTime={message.createdAt}>
                {formatDate(message.createdAt)}
              </time>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
