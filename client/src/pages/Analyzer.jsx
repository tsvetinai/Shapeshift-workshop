import { useState, useRef } from 'react'
import ReactMarkdown from 'react-markdown'

const TASKS = [
  {
    id: 'themes',
    label: 'Find Themes',
    description: 'Identify recurring patterns and group related observations into named themes.',
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
      </svg>
    ),
  },
  {
    id: 'affinity',
    label: 'Build Affinity Map',
    description: 'Cluster observations into groups and sub-groups for a workshop-ready affinity diagram.',
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
    ),
  },
  {
    id: 'insights',
    label: 'Draft Insights',
    description: 'Transform raw observations into structured insights with design implications.',
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
  },
]

export default function Analyzer() {
  const [text, setText] = useState('')
  const [output, setOutput] = useState('')
  const [activeTask, setActiveTask] = useState(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')
  const abortRef = useRef(null)

  async function runAnalysis(taskId) {
    if (!text.trim()) {
      setError('Please paste some research notes first.')
      return
    }

    if (abortRef.current) {
      abortRef.current.abort()
    }

    const controller = new AbortController()
    abortRef.current = controller

    setActiveTask(taskId)
    setOutput('')
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, task: taskId }),
        signal: controller.signal,
      })

      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.error || 'Something went wrong.')
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        for (const line of chunk.split('\n')) {
          if (!line.startsWith('data: ')) continue
          const data = line.slice(6)
          if (data === '[DONE]') break
          try {
            const parsed = JSON.parse(data)
            if (parsed.error) throw new Error(parsed.error)
            if (parsed.text) setOutput(prev => prev + parsed.text)
          } catch {}
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'An error occurred. Check that the server is running.')
      }
    } finally {
      setLoading(false)
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleClear() {
    if (abortRef.current) abortRef.current.abort()
    setText('')
    setOutput('')
    setActiveTask(null)
    setError('')
  }

  const currentTask = TASKS.find(t => t.id === activeTask)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Findings Analyzer</h1>
        <p className="text-slate-500 mt-1 text-sm">
          Paste raw notes from interviews, usability tests, or any research session. Choose an analysis type — Claude will help you make sense of it.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input panel */}
        <div className="flex flex-col gap-4">
          <div className="card p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-700">Research notes</label>
              {text && (
                <button
                  onClick={handleClear}
                  className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
                >
                  Clear all
                </button>
              )}
            </div>
            <textarea
              value={text}
              onChange={e => { setText(e.target.value); setError('') }}
              placeholder={`Paste your raw research notes here — interview transcripts, usability test observations, survey responses, sticky note exports...

Example:
- P1: "I always have to search for the export button, it's not where I expect it"
- P2: "I wish I could see all my past orders in one place"
- P3: Spent 3 minutes looking for settings, eventually gave up
...`}
              className="w-full h-72 text-sm text-slate-700 border border-slate-200 rounded-lg p-3 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder:text-slate-300"
            />
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>{text.length} characters</span>
              {text.length < 100 && text.length > 0 && (
                <span className="text-amber-500">Add more notes for better results</span>
              )}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          {/* Task buttons */}
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">What would you like to do?</p>
            {TASKS.map(task => (
              <button
                key={task.id}
                onClick={() => runAnalysis(task.id)}
                disabled={loading}
                className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all ${
                  activeTask === task.id && loading
                    ? 'border-indigo-300 bg-indigo-50'
                    : activeTask === task.id && output
                    ? 'border-indigo-200 bg-indigo-50/50'
                    : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/30'
                } disabled:cursor-not-allowed`}
              >
                <span className={`mt-0.5 p-1.5 rounded-lg ${
                  activeTask === task.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                }`}>
                  {task.icon}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-800">{task.label}</span>
                    {activeTask === task.id && loading && (
                      <span className="flex gap-1">
                        {[0, 1, 2].map(i => (
                          <span
                            key={i}
                            className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce"
                            style={{ animationDelay: `${i * 0.15}s` }}
                          />
                        ))}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{task.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Output panel */}
        <div className="card flex flex-col">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div>
              {currentTask ? (
                <>
                  <p className="text-sm font-semibold text-slate-800">{currentTask.label}</p>
                  {loading && (
                    <p className="text-xs text-indigo-500 mt-0.5">Analyzing your notes...</p>
                  )}
                </>
              ) : (
                <p className="text-sm font-medium text-slate-400">Results will appear here</p>
              )}
            </div>
            {output && (
              <button onClick={handleCopy} className="btn-secondary text-xs py-1.5">
                {copied ? (
                  <>
                    <svg className="w-3.5 h-3.5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    Copied
                  </>
                ) : (
                  <>
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Copy
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-5 min-h-96">
            {output ? (
              <div className="prose prose-sm prose-slate max-w-none">
                <ReactMarkdown>{output}</ReactMarkdown>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-300 gap-3">
                <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-slate-400">No analysis yet</p>
                  <p className="text-xs text-slate-300 mt-1">Paste your notes and choose an analysis type</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
