export type Identity = { name: string; token: string };
export type Message = { id: string; content: string };

async function post(path: string, body: object, token = '') {
  const response = await fetch(`/api${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Pseudonym-Token': token,
    },
    body: JSON.stringify(body),
  }).catch(() => null);

  const data = await response?.json().catch(() => null);
  if (response?.ok) return data;

  if (response?.status === 401) {
    throw new Error(
      "Votre pseudonyme n'est plus reconnu. Choisissez-en un nouveau.",
    );
  }
  if (response?.status === 400 || response?.status === 409) {
    throw new Error([data?.message].flat().join(' '));
  }
  throw new Error('Le service est indisponible. Réessayez dans un instant.');
}

export function createPseudonym(name: string): Promise<Identity> {
  return post('/pseudonyms', { name });
}

export function sendMessage(content: string, token: string): Promise<Message> {
  return post('/messages', { content }, token);
}
