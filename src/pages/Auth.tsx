import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, AuthMode } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';

export default function AuthPage() {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const currentUser = localStorage.getItem('zen_todo_user');
    if (currentUser) {
      navigate('/todos');
    }
  }, [navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password || (mode === 'signup' && !name)) {
      setError('Please fill in all fields');
      return;
    }

    const users: User[] = JSON.parse(localStorage.getItem('todo_users') || '[]');

    if (mode === 'signup') {
      if (users.find(u => u.email === email)) {
        setError('User already exists');
        return;
      }
      const newUser: User = { id: crypto.randomUUID(), email, name };
      localStorage.setItem('todo_users', JSON.stringify([...users, newUser]));
      localStorage.setItem('zen_todo_user', JSON.stringify(newUser));
      navigate('/todos');
    } else {
      const user = users.find(u => u.email === email);
      if (!user) {
        setError('User not found');
        return;
      }
      // In a real app, we'd check password here. For this demo, we'll just sign in.
      localStorage.setItem('zen_todo_user', JSON.stringify(user));
      navigate('/todos');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#f8f9fa]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-slate-900 text-white mb-4 shadow-lg">
            <CheckCircle2 size={24} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Todofy</h1>
          <p className="text-slate-500 mt-2">Simplify your day, one task at a time.</p>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 cursor-default">
          <div className="flex p-1 bg-slate-100 rounded-xl mb-8">
            <button
              onClick={() => setMode('signin')}
              className={cn(
                "flex-1 py-2 text-sm font-medium rounded-lg transition-all cursor-pointer",
                mode === 'signin' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              Sign In
            </button>
            <button
              onClick={() => setMode('signup')}
              className={cn(
                "flex-1 py-2 text-sm font-medium rounded-lg transition-all cursor-pointer",
                mode === 'signup' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="wait">
              {mode === 'signup' && (
                <motion.div
                  key="signup-name"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <Input
                    label="Full Name"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <Input
              label="Email Address"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {error && (
              <p className="text-sm text-red-500 bg-red-50 p-3 rounded-xl border border-red-100">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full py-3 mt-2 group">
              {mode === 'signin' ? 'Sign In' : 'Create Account'}
              <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </form>
        </div>

        <p className="text-center text-slate-400 text-sm mt-8">
          {mode === 'signin' ? "Don't have an account?" : "Already have an account?"}{' '}
          <button 
            onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
            className="text-slate-900 font-semibold hover:underline cursor-pointer"
          >
            {mode === 'signin' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </motion.div>
    </div>
  );
}


