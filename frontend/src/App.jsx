import { useState } from 'react';

export default function App() {
  const [text, setText] = useState('');

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-16 text-slate-900 sm:py-24">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-tight">Traduel<span className="text-indigo-600">.</span></h1>
        <p className="mt-4 text-lg text-slate-600">
          Compară traduceri și alege varianta potrivită pentru tine.
        </p>

        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6">
          <label htmlFor="source-text" className="block font-medium">Text de tradus</label>
          <textarea
            id="source-text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Introdu textul aici…"
            rows={6}
            className="mt-3 block w-full resize-y rounded-lg border border-slate-300 p-4 text-base outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
          />
          <p className="mt-3 text-right text-sm text-slate-500">{text.length} caractere</p>
        </section>
      </div>
    </main>
  );
}
