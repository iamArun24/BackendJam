import { useState, useEffect } from 'react';
import { api } from '../services/api';
import QuestionCard from './QuestionCard';
import { Question } from '../types';

interface FeedProps {
  searchQuery: string;
  onQuestionClick: (questionId: string) => void;
}

export default function Feed({ searchQuery, onQuestionClick }: FeedProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'recent' | 'popular'>('recent');

  useEffect(() => {
    loadQuestions();
  }, [searchQuery, sortBy]);

  const loadQuestions = async () => {
    setLoading(true);

    try {
      const { data, error } = await api.getAllQuestions();
      
      if (error) {
        console.error(error);
        // show empty state if backend is down
        setQuestions([]);
        setLoading(false);
        return;
      }

      if (data) {
        let filteredQuestions = data;
        
        // Apply search filter
        if (searchQuery) {
          const searchRegex = new RegExp(searchQuery, 'i');
          filteredQuestions = data.filter((q: any) => 
            searchRegex.test(q.title) || searchRegex.test(q.content)
          );
        }

        // Apply sorting
        filteredQuestions.sort((a: any, b: any) => {
          if (sortBy === 'recent') {
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          } else {
            return (b.answers?.length || 0) - (a.answers?.length || 0);
          }
        });

        // normalize _id -> id if needed
        const normalized = filteredQuestions.map((q: any) => ({
          ...q,
          _id: q._id || q.id,
          id: q.id || q._id,
        }));

        setQuestions(normalized as Question[]);
      }
    } catch (error) {
      console.error('Error loading questions:', error);
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">Loading questions...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            {searchQuery ? `Results for "${searchQuery}"` : 'All Questions'}
          </h2>
          <div className="flex space-x-2">
            <button
              onClick={() => setSortBy('recent')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                sortBy === 'recent'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Recent
            </button>
            <button
              onClick={() => setSortBy('popular')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                sortBy === 'popular'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Popular
            </button>
          </div>
        </div>
      </div>

      {questions.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <p className="text-gray-500">
            {searchQuery ? 'No questions found matching your search.' : 'No questions yet. Be the first to ask!'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((question) => (
            <QuestionCard
              key={question._id || (question as any).id}
              question={question}
              onClick={() => onQuestionClick((question as any)._id || (question as any).id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
