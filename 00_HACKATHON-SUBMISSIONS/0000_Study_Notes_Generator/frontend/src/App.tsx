import { Routes, Route } from 'react-router-dom'
import { Upload } from './pages/Upload'
import { NotesViewer } from './pages/NotesViewer'
import { Header } from './components/Header'

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<Upload />} />
          <Route path="/notes/:id" element={<NotesViewer />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
