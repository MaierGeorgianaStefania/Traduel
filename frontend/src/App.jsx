import { useEffect, useState } from 'react';
import { getLanguages, translateText, saveFinalTranslation } from './api.js';
import TranslationHistory from './TranslationHistory.jsx';

export default function App() {
  const [text, setText] = useState('');
  const [languages, setLanguages] = useState([]);
  const [sourceLanguage, setSourceLanguage] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('');
  const [loadingLanguages, setLoadingLanguages] = useState(true);
  const [languageError, setLanguageError] = useState('');
  const [languageRetry, setLanguageRetry] = useState(0);
  const [translating, setTranslating] = useState(false);
  const [results, setResults] = useState([]);
  const [failedProviders, setFailedProviders] = useState([]);
  const [error, setError] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('');
  const [finalText, setFinalText] = useState('');
  const [copyMessage, setCopyMessage] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [historyRefresh, setHistoryRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoadingLanguages(true);
    setLanguageError('');

    async function loadLanguages() {
      try {
        const data = await getLanguages(controller.signal);
        if (data.length < 2) {
          throw new Error('Nu sunt disponibile suficiente limbi pentru traducere.');
        }
        setLanguages(data);
        setSourceLanguage(data[0].value);
        setTargetLanguage(data[1].value);
      } catch (err) {
        if (!controller.signal.aborted) {
          setLanguageError(err.message || 'Nu am putut încărca limbile.');
        }
      } finally {
        if (!controller.signal.aborted) setLoadingLanguages(false);
      }
    }

    loadLanguages();
    return () => controller.abort();
  }, [languageRetry]);

  function resetSaveStatus() {
    setSaved(false);
    setSaveMessage('');
  }

  async function saveTranslation() {
    if (saving || saved || !sessionId || !finalText.trim()) return;
    setSaving(true);
    setSaveMessage('');
    try {
      await saveFinalTranslation(sessionId, selectedProvider, finalText);
      setSaved(true);
      setSaveMessage('Varianta finală a fost salvată.');
      setHistoryRefresh((value) => value + 1);
    } catch (err) {
      setSaveMessage(err.message || 'Salvarea nu a reușit.');
    } finally {
      setSaving(false);
    }
  }

  function clearResults() {
    setSessionId(null);
    resetSaveStatus();
    setResults([]);
    setFailedProviders([]);
    setError('');
    setSelectedProvider('');
    setFinalText('');
    setCopyMessage('');
  }

  function chooseTranslation(result) {
    resetSaveStatus();
    setSelectedProvider(result.provider);
    setFinalText(result.translatedText);
    setCopyMessage('');
  }

  async function copyTranslation() {
    try {
      await navigator.clipboard.writeText(finalText);
      setCopyMessage('Textul a fost copiat.');
    } catch {
      setCopyMessage('Copierea nu a reușit. Poți selecta și copia manual textul.');
    }
  }

  async function handleTranslate(event) {
    event.preventDefault();
    if (translating || saving) return;
    clearResults();
    if (!text.trim() || !sourceLanguage || !targetLanguage || sourceLanguage === targetLanguage) {
      setError('Introdu un text și alege două limbi diferite.');
      return;
    }

    setTranslating(true);
    try {
      const data = await translateText({ text, sourceLanguage, targetLanguage });
      setSessionId(data.sessionId);
      setResults(data.results);
      setFailedProviders(data.failedProviders);
      if (data.results.length === 0) {
        setError('Niciun serviciu nu a returnat o traducere. Încearcă din nou.');
      }
    } catch (err) {
      setError(err.message || 'Nu am putut contacta backendul.');
    } finally {
      setTranslating(false);
    }
  }

  const selectClass = 'mt-2 w-full appearance-none rounded-lg border border-slate-300 bg-white p-3 pr-10 focus:outline-2 focus:outline-indigo-600';

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-16 text-slate-900 sm:py-24">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-tight">Traduel<span className="text-indigo-600">.</span></h1>
        <p className="mt-4 text-lg text-slate-600">
          Compară traduceri și alege varianta potrivită pentru tine.
        </p>

        <form onSubmit={handleTranslate} className="mt-10 rounded-2xl border border-slate-200 bg-white p-6">
          {loadingLanguages && <p role="status">Se încarcă limbile…</p>}
          {languageError && (
            <div role="alert" className="text-red-700">
              <p>{languageError}</p>
              <button type="button" onClick={() => setLanguageRetry((value) => value + 1)} className="mt-2 underline">
                Încearcă din nou
              </button>
            </div>
          )}

          <fieldset disabled={loadingLanguages || Boolean(languageError) || translating || saving} className="disabled:opacity-60">
            <div className="mb-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="source-language" className="font-medium">Limba sursă</label>
                <div className="relative">
                  <select id="source-language" value={sourceLanguage} className={selectClass} onChange={(event) => {
                    setSourceLanguage(event.target.value);
                    clearResults();
                  }}>
                    {languages.map((language) => (
                      <option key={language.value} value={language.value} disabled={language.value === targetLanguage}>
                        {language.displayName}
                      </option>
                    ))}
                  </select>
                  <span aria-hidden="true" className="pointer-events-none absolute right-4 top-5">⌄</span>
                </div>
              </div>
              <div>
                <label htmlFor="target-language" className="font-medium">Limba țintă</label>
                <div className="relative">
                  <select id="target-language" value={targetLanguage} className={selectClass} onChange={(event) => {
                    setTargetLanguage(event.target.value);
                    clearResults();
                  }}>
                    {languages.map((language) => (
                      <option key={language.value} value={language.value} disabled={language.value === sourceLanguage}>
                        {language.displayName}
                      </option>
                    ))}
                  </select>
                  <span aria-hidden="true" className="pointer-events-none absolute right-4 top-5">⌄</span>
                </div>
              </div>
            </div>

            <label htmlFor="source-text" className="block font-medium">Text de tradus</label>
            <textarea
              id="source-text"
              value={text}
              onChange={(event) => { setText(event.target.value); clearResults(); }}
              placeholder="Introdu textul aici…"
              rows={6}
              required
              className="mt-3 block w-full resize-y rounded-lg border border-slate-300 p-4 text-base outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
            />
            <p className="mt-3 text-right text-sm text-slate-500">{text.length} caractere</p>
            <button type="submit" disabled={!text.trim()} className="mt-4 rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50">
              {translating ? 'Se traduce…' : 'Tradu'}
            </button>
          </fieldset>
        </form>

        <div aria-live="polite" aria-busy={translating} className="mt-6 space-y-4">
          {translating && <p role="status">Se așteaptă răspunsurile serviciilor de traducere…</p>}
          {error && <p role="alert" className="text-red-700">{error}</p>}
          {failedProviders.length > 0 && (
            <p className="text-amber-800">Servicii indisponibile: {failedProviders.join(', ')}.</p>
          )}
          {results.map((result) => (
            <article key={result.provider} className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="font-semibold">{result.provider}</h2>
              <p className="mt-3 whitespace-pre-wrap break-words">{result.translatedText}</p>
              <button
                type="button"
                disabled={saving}
                aria-pressed={selectedProvider === result.provider}
                onClick={() => chooseTranslation(result)}
                className="mt-4 rounded-lg border border-indigo-600 px-4 py-2 font-medium text-indigo-700 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                {selectedProvider === result.provider ? 'Aleasă' : 'Alege'}
              </button>
            </article>
          ))}
        </div>

        {selectedProvider && (
          <section aria-labelledby="final-heading" className="mt-6 rounded-xl border border-indigo-200 bg-white p-6">
            <h2 id="final-heading" className="text-xl font-semibold">Varianta finală</h2>
            <p className="mt-2 text-sm text-slate-600">Traducere aleasă: {selectedProvider}</p>
            <label htmlFor="final-text" className="mt-4 block font-medium">Editează traducerea</label>
            <textarea
              id="final-text"
              value={finalText}
              onChange={(event) => { setFinalText(event.target.value); setCopyMessage(''); resetSaveStatus(); }}
              disabled={saving}
              rows={6}
              className="mt-3 block w-full resize-y rounded-lg border border-slate-300 p-4 text-base outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
            />
            <button
              type="button"
              onClick={copyTranslation}
              disabled={!finalText.trim()}
              className="mt-4 rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Copiază
            </button>
            <button
              type="button"
              onClick={saveTranslation}
              disabled={saving || saved || !sessionId || !finalText.trim()}
              className="ml-3 mt-4 rounded-lg border border-indigo-600 px-6 py-3 font-medium text-indigo-700 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? 'Se salvează…' : saved ? 'Salvată' : 'Salvează'}
            </button>
            <p role="status" className="mt-3 text-sm text-slate-600">{copyMessage}</p>
            <p role="status" className="mt-3 text-sm text-slate-600">{saveMessage}</p>
          </section>
        )}
        <TranslationHistory refreshKey={historyRefresh} languages={languages} />
      </div>
    </main>
  );
}
