import { Search, Edit, User, LogOut, Home, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface NavbarProps {
  onAuthClick: () => void;
  onAskQuestion: () => void;
  onSearchChange: (query: string) => void;
  currentView: string;
  onViewChange: (view: string) => void;
}

export default function Navbar({ onAuthClick, onAskQuestion, onSearchChange, currentView, onViewChange }: NavbarProps) {
  const { user, signOut } = useAuth();

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <button
              onClick={() => onViewChange('feed')}
              className="text-2xl font-bold text-red-600"
            >
              Quora
            </button>

            <div className="hidden md:flex items-center space-x-1">
              <button
                onClick={() => onViewChange('feed')}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  currentView === 'feed' ? 'bg-gray-100 text-gray-900' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Home className="w-5 h-5" />
                <span className="font-medium">Home</span>
              </button>

              <button
                onClick={() => onViewChange('topics')}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  currentView === 'topics' ? 'bg-gray-100 text-gray-900' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Users className="w-5 h-5" />
                <span className="font-medium">Topics</span>
              </button>
            </div>
          </div>

          <div className="flex-1 max-w-xl mx-8 hidden md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search questions, topics, or users..."
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {user ? (
              <>
                <button
                  onClick={onAskQuestion}
                  className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-full hover:bg-red-700 transition-colors font-medium"
                >
                  <Edit className="w-4 h-4" />
                  <span className="hidden sm:inline">Ask</span>
                </button>

                <button
                  onClick={() => onViewChange('profile')}
                  className={`p-2 rounded-full transition-colors ${
                    currentView === 'profile' ? 'bg-gray-200' : 'hover:bg-gray-100'
                  }`}
                >
                  <User className="w-5 h-5 text-gray-600" />
                </button>

                <button
                  onClick={() => signOut()}
                  className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                >
                  <LogOut className="w-5 h-5 text-gray-600" />
                </button>
              </>
            ) : (
              <button
                onClick={onAuthClick}
                className="bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700 transition-colors font-medium"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
