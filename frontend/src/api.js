export async function getLanguages(signal) {
  const response = await fetch('/api/languages', { signal });
  if (!response.ok) {
    throw new Error('Nu am putut încărca limbile. Verifică dacă backendul este pornit.');
  }
  return response.json();
}

export async function translateText(request) {
  const response = await fetch('/api/translations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
  if (!response.ok && response.status !== 502) {
    throw new Error('Cererea de traducere a eșuat. Încearcă din nou.');
  }
  return response.json();
}

export async function saveFinalTranslation(sessionId, provider, finalText) {
  const response = await fetch(`/api/translations/${sessionId}/final`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider, finalText }),
  });
  if (!response.ok) {
    throw new Error(response.status === 404
      ? 'Sesiunea nu mai există. Tradu textul din nou înainte de salvare.'
      : 'Salvarea nu a reușit. Încearcă din nou.');
  }
  return response.json();
}

export async function getHistory(signal) {
  const response = await fetch('/api/history', { signal });
  if (!response.ok) throw new Error('Nu am putut încărca istoricul.');
  return response.json();
}
