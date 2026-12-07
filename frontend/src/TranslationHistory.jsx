import { useEffect, useState } from 'react';
import { getHistory } from './api.js';

export default function TranslationHistory({ refreshKey, languages }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    getHistory(controller.signal)
      .then(setEntries)
      .catch(() => {
        if (!controller.signal.aborted) setError('Nu am putut încărca istoricul.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [refreshKey, retry]);

  function languageName(value) {
    return languages.find((language) => language.value === value)?.displayName || value;
  }

  return (
    <section aria-labelledby="history-heading" className="mt-10 border-t border-slate-200 pt-6">
      <h2 id="history-heading" className="text-xl font-semibold">Istoric</h2>
      <p className="mt-2 text-sm text-slate-600">Traducerile salvate sunt disponibile până la repornirea backendului.</p>
      <button type="button" onClick={() => setRetry((value) => value + 1)} disabled={loading} className="mt-3 underline disabled:opacity-50">
        Reîncarcă istoricul
      </button>
      {loading && <p role="status" className="mt-3">Se încarcă istoricul…</p>}
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
      {!loading && !error && entries.length === 0 && <p className="mt-3">Nu ai încă traduceri salvate.</p>}
      {!loading && !error && entries.map((entry) => (
        <article key={entry.sessionId} className="mt-4 rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-semibold">{languageName(entry.sourceLanguage)} → {languageName(entry.targetLanguage)} · {entry.provider}</h3>
          <p className="mt-3 text-sm text-slate-600">Text original</p>
          <p className="whitespace-pre-wrap break-words">{entry.originalText}</p>
          <p className="mt-3 text-sm text-slate-600">Varianta finală</p>
          <p className="whitespace-pre-wrap break-words">{entry.finalText}</p>
        </article>
      ))}
    </section>
  );
}
