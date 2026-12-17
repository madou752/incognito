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

function formatDate(date: string) {
  return new Date(date).toLocaleString('fr-FR', {
    dateStyle: 'long',
    timeStyle: 'short',
  });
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
      <h1>Incognito</h1>
      {failed && (
        <p className="error" role="alert">
          Impossible de charger les messages. Nouvel essai dans quelques
          secondes.
        </p>
      )}
      {!data && !failed && <p>Chargement des messages...</p>}
      {data?.total === 0 && <p>Aucun message pour le moment.</p>}
      <ul>
        {data?.items.map((message) => (
          <li key={message.id}>
            <header>
              <strong>{message.pseudonym}</strong>
              <time dateTime={message.createdAt}>
                {formatDate(message.createdAt)}
              </time>
            </header>
            <p>{message.content}</p>
          </li>
        ))}
      </ul>
      {pageCount > 1 && (
        <nav aria-label="Pagination">
          <button disabled={page === 0} onClick={() => setPage(page - 1)}>
            Précédent
          </button>
          <span>
            Page {page + 1} sur {pageCount}
          </span>
          <button
            disabled={page + 1 >= pageCount}
            onClick={() => setPage(page + 1)}
          >
            Suivant
          </button>
        </nav>
      )}
    </main>
  );
}
