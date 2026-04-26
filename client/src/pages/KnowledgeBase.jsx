import { useState, useMemo } from 'react'
import { methods } from '../data/methods'
import MethodCard from '../components/MethodCard'
import MethodDetail from '../components/MethodDetail'

const FILTERS = [
  { id: 'all', label: 'All methods' },
  { id: 'discovery', label: 'Discovery' },
  { id: 'generative', label: 'Generative' },
  { id: 'evaluative', label: 'Evaluative' },
  { id: 'qualitative', label: 'Qualitative' },
  { id: 'quantitative', label: 'Quantitative' },
]

export default function KnowledgeBase() {
  const [activeFilter, setActiveFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [selectedMethod, setSelectedMethod] = useState(null)

  const filtered = useMemo(() => {
    return methods.filter(m => {
      const matchesFilter =
        activeFilter === 'all' ||
        m.phase.includes(activeFilter) ||
        m.category === activeFilter

      const q = search.toLowerCase()
      const matchesSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.tagline.toLowerCase().includes(q)

      return matchesFilter && matchesSearch
    })
  }, [activeFilter, search])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Research Methods</h1>
        <p className="text-slate-500 mt-1 text-sm">
          {methods.length} methods — click any card for guidance on when and how to use it.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-7">
        <div className="relative flex-1 max-w-sm">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search methods..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map(f => (
            <button
              key={f.id}
              onClick={() => setActiveFilter(f.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                activeFilter === f.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(m => (
            <MethodCard key={m.id} method={m} onClick={setSelectedMethod} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-slate-400">
          <p className="text-lg font-medium">No methods match your search</p>
          <p className="text-sm mt-1">Try a different filter or search term</p>
        </div>
      )}

      {/* Detail panel */}
      {selectedMethod && (
        <MethodDetail method={selectedMethod} onClose={() => setSelectedMethod(null)} />
      )}
    </div>
  )
}
