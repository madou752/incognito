import { useState } from 'react';
import type { Identity } from './api';
import { MessageForm } from './MessageForm';
import { PseudonymForm } from './PseudonymForm';

function loadIdentity(): Identity | null {
  const name = localStorage.getItem('name');
  const token = localStorage.getItem('token');
  return name && token ? { name, token } : null;
}

export function App() {
  const [identity, setIdentity] = useState(loadIdentity);

  function saveIdentity({ name, token }: Identity) {
    localStorage.setItem('name', name);
    localStorage.setItem('token', token);
    setIdentity({ name, token });
  }

  function clearIdentity() {
    localStorage.removeItem('name');
    localStorage.removeItem('token');
    setIdentity(null);
  }

  return (
    <main>
      <header>
        <h1>Incognito</h1>
        <a href="http://localhost">Voir les messages</a>
      </header>
      {identity ? (
        <MessageForm identity={identity} onChangePseudonym={clearIdentity} />
      ) : (
        <PseudonymForm onCreated={saveIdentity} />
      )}
    </main>
  );
}
