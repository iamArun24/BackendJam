import { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Feed from './components/Feed';
import Topics from './components/Topics';
import UserProfile from './components/UserProfile';
import QuestionDetail from './components/QuestionDetail';
import AuthModal from './components/AuthModal';
import AskQuestionModal from './components/AskQuestionModal';

function App() {
  const { user, loading } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showAskQuestion, setShowAskQuestion] = useState(false);
  const [currentView, setCurrentView] = useState<'feed' | 'topics' | 'profile' | 'question'>('feed');
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const handleQuestionClick = (questionId: string) => {
    setSelectedQuestionId(questionId);
    setCurrentView('question');
  };

  const handleBackToFeed = () => {
    setSelectedQuestionId(null);
    setCurrentView('feed');
  };

  const handleQuestionSuccess = () => {
    setCurrentView('feed');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar
        onAuthClick={() => setShowAuthModal(true)}
        onAskQuestion={() => setShowAskQuestion(true)}
        onSearchChange={setSearchQuery}
        currentView={currentView}
        onViewChange={setCurrentView}
      />

      <main className="max-w-7xl mx-auto px-4 py-8">
        {!user ? (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Welcome to Quora Clone
            </h2>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              A place to share knowledge and better understand the world.
              Ask questions, get answers, and engage with a community of curious minds.
            </p>
            <button
              onClick={() => setShowAuthModal(true)}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Get Started
            </button>
          </div>
        ) : (
          <>
            {currentView === 'feed' && (
              <Feed searchQuery={searchQuery} onQuestionClick={handleQuestionClick} />
            )}
            {currentView === 'topics' && <Topics />}
            {currentView === 'profile' && <UserProfile />}
            {currentView === 'question' && selectedQuestionId && (
              <QuestionDetail questionId={selectedQuestionId} onBack={handleBackToFeed} />
            )}
          </>
        )}
      </main>

      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
      {showAskQuestion && user && (
        <AskQuestionModal
          onClose={() => setShowAskQuestion(false)}
          onSuccess={handleQuestionSuccess}
        />
      )}
    </div>
  );
}

export default App;
