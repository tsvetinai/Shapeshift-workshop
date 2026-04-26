import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import KnowledgeBase from './pages/KnowledgeBase'
import Analyzer from './pages/Analyzer'

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<KnowledgeBase />} />
          <Route path="/analyze" element={<Analyzer />} />
        </Routes>
      </main>
    </div>
  )
}
