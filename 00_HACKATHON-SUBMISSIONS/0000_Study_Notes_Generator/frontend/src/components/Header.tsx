import { Link } from 'react-router-dom'
import { BookOpen } from 'lucide-react'

export function Header() {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2 text-xl font-bold text-gray-900 hover:text-primary-600 transition-colors">
            <BookOpen className="h-8 w-8 text-primary-600" />
            <span>Study Notes Generator</span>
          </Link>
          <nav className="flex items-center space-x-6">
            <Link to="/" className="text-gray-600 hover:text-gray-900 transition-colors">
              Upload
            </Link>
            <Link to="/notes" className="text-gray-600 hover:text-gray-900 transition-colors">
              Notes
            </Link>
          </nav>
        </div>
      </div>
    </header>
  )
}
