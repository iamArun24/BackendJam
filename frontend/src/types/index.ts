export interface User {
  _id: string;
  username: string;
  email: string;
  avatar?: string;
  bio?: string;
}

export interface Question {
  _id: string;
  title: string;
  content: string;
  author: User;
  topics: string[];
  // answers can be either array of Answer objects or array of answer IDs depending on API
  answers: Answer[] | string[];
  createdAt: string;
  updatedAt: string;
}

export interface Answer {
  _id: string;
  content: string;
  author: User;
  question: string;
  upvotes: string[];
  downvotes: string[];
  createdAt: string;
  updatedAt: string;
}