import { useState } from 'react';
import { ThumbsUp } from 'lucide-react';
import { Answer } from '../types';

interface AnswerCardProps {
  answer: Answer;
  onUpvote: (answerId: string, hasUpvoted: boolean) => void;
  currentUserId?: string;
}

export default function AnswerCard({ answer, onUpvote, currentUserId }: AnswerCardProps) {
  const hasUpvoted = currentUserId
    ? (answer.upvotes || []).includes(currentUserId)
    : false;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
            {answer.author.username.charAt(0).toUpperCase()}
          </div>
        </div>

        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <span className="font-semibold text-gray-900">{answer.author.username}</span>
            <span className="text-gray-400 text-sm">·</span>
            <span className="text-gray-500 text-sm">{formatDate(answer.createdAt)}</span>
          </div>

          <p className="text-gray-800 mb-4 whitespace-pre-wrap">{answer.content}</p>

          <div className="flex items-center space-x-6">
            <button
              onClick={() => onUpvote(answer._id, hasUpvoted)}
              className={`flex items-center space-x-2 transition-colors ${
                hasUpvoted ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'
              }`}
            >
              <ThumbsUp className={`w-5 h-5 ${hasUpvoted ? 'fill-current' : ''}`} />
              <span className="font-medium">{(answer.upvotes || []).length}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
