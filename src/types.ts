export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Todo {
  id: string;
  userId: string;
  text: string;
  completed: boolean;
  createdAt: number;
  priority: 'low' | 'medium' | 'high';
}

export type AuthMode = 'signin' | 'signup';
