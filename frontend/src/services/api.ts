const API_URL = import.meta.env.VITE_API_URL;

interface ApiResponse<T> {
  data: T;
  error: string | null;
}

export const api = {
  // Questions
  getAllQuestions: async () => {
    try {
      const response = await fetch(`${API_URL}/questions`);
      const data = await response.json();
      return { data, error: null };
    } catch (error) {
      return { data: null, error: 'Failed to fetch questions' };
    }
  },

  getQuestionById: async (id: string) => {
    try {
      const response = await fetch(`${API_URL}/questions/${id}`);
      const data = await response.json();
      return { data, error: null };
    } catch (error) {
      return { data: null, error: 'Failed to fetch question' };
    }
  },

  createQuestion: async (question: { title: string; content: string; topics: string[] }, token: string) => {
    try {
      const response = await fetch(`${API_URL}/questions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(question),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      return { data, error: null };
    } catch (error) {
      return { data: null, error: 'Failed to create question' };
    }
  },

  // Answers
  createAnswer: async (questionId: string, content: string, token: string) => {
    try {
      const response = await fetch(`${API_URL}/answers/${questionId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      return { data, error: null };
    } catch (error) {
      return { data: null, error: 'Failed to create answer' };
    }
  },

  upvoteAnswer: async (answerId: string, token: string) => {
    try {
      const response = await fetch(`${API_URL}/answers/${answerId}/upvote`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      return { data, error: null };
    } catch (error) {
      return { data: null, error: 'Failed to upvote answer' };
    }
  },

  downvoteAnswer: async (answerId: string, token: string) => {
    try {
      const response = await fetch(`${API_URL}/answers/${answerId}/downvote`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      return { data, error: null };
    } catch (error) {
      return { data: null, error: 'Failed to downvote answer' };
    }
  },

  // User Profile
  getUserProfile: async (userId: string) => {
    try {
      const response = await fetch(`${API_URL}/auth/profile/${userId}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      return { data, error: null };
    } catch (error) {
      return { data: null, error: 'Failed to fetch user profile' };
    }
  },

  updateProfile: async (payload: { username?: string; bio?: string }, token: string) => {
    try {
      const response = await fetch(`${API_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      return { data, error: null };
    } catch (error) {
      return { data: null, error: 'Failed to update profile' };
    }
  },
};