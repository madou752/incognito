import { type FormEvent, type KeyboardEvent, useState } from 'react';
import { type Identity, type Message, sendMessage } from './api';

type Props = { identity: Identity; onChangePseudonym: () => void };

export function MessageForm({ identity, onChangePseudonym }: Props) {
  const [content, setContent] = useState('');
  const [sent, setSent] = useState<Message[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      const message = await sendMessage(content, identity.token);
      setSent([message, ...sent]);
      setContent('');
    } catch (error) {
      setError((error as Error).message);
    }
    setLoading(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <>
      <div className="identity">
        <div>
          <strong>{identity.name}</strong>
          <p className="hint">
            Si vous changez, vous ne pourrez plus reprendre ce pseudonyme.
          </p>
        </div>
        <button className="secondary" onClick={onChangePseudonym}>
          Changer de pseudonyme
        </button>
      </div>
      <ul aria-label="Messages envoyés" aria-live="polite">
        {sent.map((message) => (
          <li key={message.id} className="bubble">
            <p>{message.content}</p>
          </li>
        ))}
      </ul>
      {error && (
        <p className="error chat-error" role="alert">
          {error}
        </p>
      )}
      <form className="composer" onSubmit={handleSubmit}>
        <textarea
          aria-label="Votre message"
          placeholder="Votre message"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={500}
          rows={2}
          readOnly={loading}
          required
        />
        <button disabled={loading}>Envoyer</button>
      </form>
      <p className="hint composer-hint">
        {content.length} / 500 - Entrée pour envoyer, Maj + Entrée pour aller à
        la ligne
      </p>
    </>
  );
}
