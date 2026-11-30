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
