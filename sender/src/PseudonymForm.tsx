import { type FormEvent, useState } from 'react';
import { createPseudonym, type Identity } from './api';

type Props = { onCreated: (identity: Identity) => void };

export function PseudonymForm({ onCreated }: Props) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      onCreated(await createPseudonym(name));
    } catch (error) {
      setError((error as Error).message);
      setLoading(false);
    }
  }

  return (
    <form className="welcome" onSubmit={handleSubmit}>
      <label htmlFor="name">Choisissez un pseudonyme</label>
      <input
        id="name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        maxLength={20}
        autoComplete="off"
        required
      />
      <p className="hint">
        3 à 20 caractères : lettres sans accent, chiffres, tiret ou underscore.
      </p>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button disabled={loading}>Continuer</button>
    </form>
  );
}
