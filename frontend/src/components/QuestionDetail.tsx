import { useState, useEffect } from 'react';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import AnswerCard from './AnswerCard';

interface QuestionDetailProps {
  questionId: string;
  onBack: () => void;
}

export default function QuestionDetail({ questionId, onBack }: QuestionDetailProps) {
  const { user, token } = useAuth();
  const [question, setQuestion] = useState<any>(null);
  const [answers, setAnswers] = useState<any[]>([]);
  const [newAnswer, setNewAnswer] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadQuestion();
  }, [questionId]);

  const loadQuestion = async () => {
    setLoading(true);
    const { data, error } = await api.getQuestionById(questionId);

    if (error) {
      console.error('Error loading question:', error);
    } else if (data) {
      setQuestion(data);
      setAnswers(data.answers || []);
    }
    setLoading(false);
  };

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newAnswer.trim() || !token) return;

    setSubmitting(true);
    try {
      const res = await api.createAnswer(questionId, newAnswer, token);
      if (res.error) throw new Error(res.error);

      setNewAnswer('');
      await loadQuestion(); // Reload the entire question to get updated answers
    } catch (error) {
      console.error('Error posting answer:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpvote = async (answerId: string, hasUpvoted: boolean) => {
    if (!user || !token) return;

    try {
      const res = hasUpvoted
        ? await api.downvoteAnswer(answerId, token)
        : await api.upvoteAnswer(answerId, token);

      if (res.error) throw new Error(res.error);
      await loadQuestion();
    } catch (err) {
      console.error('Error voting answer:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">Question not found</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={onBack}
        className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back to feed</span>
      </button>

      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">{question.title}</h1>

        {question.content && (
          <p className="text-gray-700 mb-4 whitespace-pre-wrap">{question.content}</p>
        )}

        <div className="flex flex-wrap gap-2 mb-4">
          {question.topics.map((topic: string, index: number) => (
            <span
              key={index}
              className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full"
            >
              {topic}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <MessageCircle className="w-4 h-4" />
              <span>{answers.length} answers</span>
            </div>
          </div>
          <span className="font-medium text-gray-700">Asked by {question.author?.username || 'Unknown'}</span>
        </div>
      </div>

      {user && (
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">Your Answer</h3>
          <form onSubmit={handleSubmitAnswer}>
            <textarea
              value={newAnswer}
              onChange={(e) => setNewAnswer(e.target.value)}
              placeholder="Write your answer..."
              rows={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none mb-4"
              required
            />
            <button
              type="submit"
              disabled={submitting || !newAnswer.trim()}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Posting...' : 'Post Answer'}
            </button>
          </form>
        </div>
      )}

      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-gray-900">
          {answers.length} {answers.length === 1 ? 'Answer' : 'Answers'}
        </h3>
        {answers.map((answer) => (
          <AnswerCard
            key={answer._id || answer.id}
            answer={answer}
            onUpvote={handleUpvote}
            currentUserId={(user as any)?.id || (user as any)?._id}
          />
        ))}
      </div>
    </div>
  );
}
