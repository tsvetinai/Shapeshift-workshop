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

const EFFORT_COLORS = {
  low: 'text-emerald-600',
  medium: 'text-amber-600',
  high: 'text-red-500',
}

const EFFORT_DOTS = {
  low: 1,
  medium: 2,
  high: 3,
}

export default function MethodCard({ method, onClick }) {
  return (
    <button
      onClick={() => onClick(method)}
      className="card w-full text-left p-5 flex flex-col gap-3 cursor-pointer group"
    >
      <div>
        <h3 className="font-semibold text-slate-900 text-base group-hover:text-indigo-600 transition-colors">
          {method.name}
        </h3>
        <p className="text-slate-500 text-sm mt-1 line-clamp-2">{method.tagline}</p>
      </div>

      <div className="flex flex-wrap gap-1.5">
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
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
        <span>{method.participants}</span>
        <span className={`flex items-center gap-1 font-medium ${EFFORT_COLORS[method.effort]}`}>
          {[1, 2, 3].map(i => (
            <span
              key={i}
              className={`w-1.5 h-1.5 rounded-full ${
                i <= EFFORT_DOTS[method.effort] ? 'bg-current' : 'bg-slate-200'
              }`}
            />
          ))}
          <span className="ml-0.5 capitalize">{method.effort} effort</span>
        </span>
      </div>
    </button>
  )
}
