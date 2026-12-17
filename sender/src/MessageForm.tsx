import { type FormEvent, useState } from 'react';
import { type Identity, sendMessage } from './api';

type Props = { identity: Identity; onChangePseudonym: () => void };

export function MessageForm({ identity, onChangePseudonym }: Props) {
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setSent(false);
    setLoading(true);
    try {
      await sendMessage(content, identity.token);
      setContent('');
      setSent(true);
    } catch (error) {
      setError((error as Error).message);
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="content">
        Votre message, <strong>{identity.name}</strong>
      </label>
      <textarea
        id="content"
        value={content}
        onChange={(event) => setContent(event.target.value)}
        maxLength={500}
        rows={5}
        readOnly={loading}
        required
      />
      <p className="hint">{content.length} / 500</p>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {sent && (
        <p className="success" role="status">
          Message envoyé.
        </p>
      )}
      <button disabled={loading}>Envoyer</button>
      <button type="button" className="secondary" onClick={onChangePseudonym}>
        Changer de pseudonyme
      </button>
      <p className="hint">
        Attention : vous ne pourrez plus reprendre le pseudonyme actuel.
      </p>
    </form>
  );
}
