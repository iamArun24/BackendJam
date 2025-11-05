import { useState, useEffect } from 'react';
import { Edit2, Check, X } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function UserProfile() {
  const { user, token } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<any[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ full_name: '', bio: '' });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'questions' | 'answers'>('questions');

  useEffect(() => {
    if (user) {
      loadProfile();
      loadUserContent();
    }
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;

    try {
      const { data, error } = await api.getUserProfile(user.id);
      if (error) throw new Error(error);

      setProfile(data);
      setEditForm({ full_name: data.username, bio: data.bio || '' });
      setLoading(false);
    } catch (error) {
      console.error('Error loading profile:', error);
      setLoading(false);
    }
  };

  const loadUserContent = async () => {
    if (!user) return;

    try {
      // Get all questions and filter by author
      const res = await api.getAllQuestions();
      const allQuestions = res.data || [];
      const userQuestions = allQuestions.filter((q: any) => {
        const authorId = q.author?._id || q.author?.id;
        return authorId === user.id;
      });
      setQuestions(userQuestions);

      // Collect answers authored by the user (if answers are populated)
      const userAnswers = (allQuestions || []).flatMap((q: any) => (
        (q.answers || [])
          .filter((a: any) => {
            const authorId = a.author?._id || a.author?.id;
            return authorId === user.id;
          })
          .map((a: any) => ({ ...a, questions: { id: q._id || q.id, title: q.title } }))
      ));
      setAnswers(userAnswers);
    } catch (error) {
      console.error('Error loading user content:', error);
    }
  };

  const handleUpdateProfile = async () => {
    if (!user || !token) return;

    try {
      // updateProfile may or may not be implemented on backend; attempt call
      // If backend isn't available this will surface an error to console
      // We still update local state optimistically
      const payload = {
        username: editForm.full_name,
        bio: editForm.bio,
      };

      if (api.updateProfile) {
        const res = await api.updateProfile(payload, token);
        if (res && res.error) throw new Error(res.error);
        if (res && res.data) setProfile(res.data);
      } else {
        // optimistic local update
        setProfile((prev: any) => ({ ...prev, username: payload.username, bio: payload.bio }));
      }

      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">Profile not found</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-start space-x-4">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
              {profile.username.charAt(0).toUpperCase()}
            </div>

            <div>
              {isEditing ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={editForm.full_name}
                    onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                    className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Full Name"
                  />
                </div>
              ) : (
                <>
                  <h1 className="text-2xl font-bold text-gray-900">{profile.full_name || profile.username}</h1>
                  <p className="text-gray-600">@{profile.username}</p>
                </>
              )}
            </div>
          </div>

          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Edit2 className="w-4 h-4" />
              <span>Edit Profile</span>
            </button>
          ) : (
            <div className="flex space-x-2">
              <button
                onClick={handleUpdateProfile}
                className="flex items-center space-x-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Check className="w-4 h-4" />
                <span>Save</span>
              </button>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setEditForm({ full_name: profile.full_name, bio: profile.bio });
                }}
                className="flex items-center space-x-1 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
            </div>
          )}
        </div>

        {isEditing ? (
          <textarea
            value={editForm.bio}
            onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
            rows={3}
            placeholder="Tell us about yourself..."
          />
        ) : (
          profile.bio && <p className="text-gray-700 mb-4">{profile.bio}</p>
        )}

          <div className="flex items-center space-x-6 text-sm text-gray-600 mt-4 pt-4 border-t">
          <div>
            <span className="font-semibold text-gray-900">{questions.length}</span> Questions
          </div>
          <div>
            <span className="font-semibold text-gray-900">{answers.length}</span> Answers
          </div>
          <div>Joined {formatDate(profile.createdAt || profile.created_at)}</div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <div className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('questions')}
              className={`py-4 border-b-2 font-medium transition-colors ${
                activeTab === 'questions'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Questions ({questions.length})
            </button>
            <button
              onClick={() => setActiveTab('answers')}
              className={`py-4 border-b-2 font-medium transition-colors ${
                activeTab === 'answers'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Answers ({answers.length})
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'questions' ? (
            <div className="space-y-4">
              {questions.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No questions yet</p>
              ) : (
                questions.map((question: any) => (
                  <div key={question._id || question.id} className="border-b border-gray-200 pb-4 last:border-0">
                    <h3 className="font-semibold text-gray-900 mb-2">{question.title}</h3>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {(question.topics || []).map((topic: string, index: number) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                    <p className="text-sm text-gray-500">{formatDate(question.createdAt || question.created_at)}</p>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {answers.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No answers yet</p>
              ) : (
                (answers as any[]).map((answer: any) => (
                  <div key={answer._id || answer.id} className="border-b border-gray-200 pb-4 last:border-0">
                    <p className="text-sm text-gray-600 mb-2">
                      Answered: <span className="font-medium text-gray-900">{answer.questions?.title || answer.questionTitle}</span>
                    </p>
                    <p className="text-gray-700 mb-2 line-clamp-2">{answer.content}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>{(answer.upvotes || []).length} upvotes</span>
                      <span>·</span>
                      <span>{formatDate(answer.createdAt || answer.created_at)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
