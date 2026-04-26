import { useState } from 'react'

const PHASE_COLORS = {
  discovery: 'bg-pink-100 text-pink-700',
  generative: 'bg-amber-100 text-amber-700',
  evaluative: 'bg-indigo-100 text-indigo-700',
}

const CATEGORY_COLORS = {
  qualitative: 'bg-violet-100 text-violet-700',
  quantitative: 'bg-blue-100 text-blue-700',
  mixed: 'bg-cyan-100 text-cyan-700',
}

const TYPE_COLORS = {
  attitudinal: 'bg-orange-100 text-orange-700',
  behavioral: 'bg-emerald-100 text-emerald-700',
}

export default function MethodDetail({ method, onClose }) {
  const [expandedStep, setExpandedStep] = useState(null)

  if (!method) return null

  return (
    <div className="fixed inset-0 z-40 flex" aria-modal="true">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative ml-auto w-full max-w-2xl bg-white h-full overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-start justify-between gap-4 z-10">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">{method.name}</h2>
            <p className="text-slate-500 text-sm mt-0.5">{method.tagline}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors flex-shrink-0"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="px-6 py-6 flex flex-col gap-8">
          {/* Meta */}
          <div className="flex flex-wrap gap-2 items-center">
            {method.phase.map(p => (
              <span key={p} className={`badge ${PHASE_COLORS[p]}`}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </span>
            ))}
            <span className={`badge ${CATEGORY_COLORS[method.category]}`}>
              {method.category.charAt(0).toUpperCase() + method.category.slice(1)}
            </span>
            <span className={`badge ${TYPE_COLORS[method.type]}`}>
              {method.type.charAt(0).toUpperCase() + method.type.slice(1)}
            </span>
            <span className="ml-auto text-sm text-slate-500">
              <span className="font-medium text-slate-700">{method.participants}</span> &middot; {method.duration}
            </span>
          </div>

          {/* When to use */}
          <section>
            <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide mb-3">
              When to use
            </h3>
            <ul className="space-y-2">
              {method.whenToUse.map((item, i) => (
                <li key={i} className="flex gap-2 text-sm text-slate-700">
                  <span className="text-indigo-400 mt-0.5 flex-shrink-0">→</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* How to run */}
          <section>
            <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide mb-3">
              How to run it
            </h3>
            <div className="space-y-2">
              {method.howToRun.map((item, i) => (
                <div key={i} className="rounded-lg border border-slate-200 overflow-hidden">
                  <button
                    className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-slate-50 transition-colors"
                    onClick={() => setExpandedStep(expandedStep === i ? null : i)}
                  >
                    <span className="flex-shrink-0 w-6 h-6 bg-indigo-100 text-indigo-700 rounded-full text-xs font-semibold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <span className="text-sm font-medium text-slate-800 flex-1">{item.step}</span>
                    <svg
                      className={`w-4 h-4 text-slate-400 transition-transform ${expandedStep === i ? 'rotate-180' : ''}`}
                      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {expandedStep === i && (
                    <div className="px-4 pb-3 pt-1 text-sm text-slate-600 border-t border-slate-100 bg-slate-50">
                      {item.detail}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Tips */}
          <section>
            <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide mb-3">
              Tips
            </h3>
            <ul className="space-y-2">
              {method.tips.map((tip, i) => (
                <li key={i} className="flex gap-2 text-sm">
                  <span className="text-emerald-500 flex-shrink-0 mt-0.5">✓</span>
                  <span className="text-slate-700">{tip}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Pitfalls */}
          <section>
            <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide mb-3">
              Common pitfalls
            </h3>
            <ul className="space-y-2">
              {method.pitfalls.map((pitfall, i) => (
                <li key={i} className="flex gap-2 text-sm">
                  <span className="text-red-400 flex-shrink-0 mt-0.5">✗</span>
                  <span className="text-slate-700">{pitfall}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}
