
import React, { useState } from 'react';
import { PencilRuler, User, KeyRound, Loader2 } from 'lucide-react';

interface LoginPageProps {
  onLogin: (username: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Simulate network delay
    setTimeout(() => {
      if (username.trim() !== '' && password === '123') {
        onLogin(username.trim());
      } else {
        setError('Invalid username or password. Please try again.');
        setIsLoading(false);
      }
    }, 500);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-2xl shadow-xl">
        <div className="text-center">
          <div className="flex justify-center items-center mb-4">
            <PencilRuler size={40} className="text-primary"/>
            <h1 className="text-4xl font-bold text-on-surface ml-2">ReportMate</h1>
          </div>
          <p className="text-muted">Sign in to continue to your workspace</p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={20} />
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full py-3 pl-10 pr-3 bg-gray-900 text-white border border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none placeholder-gray-400"
              placeholder="Username"
            />
          </div>
          <div className="relative">
            <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={20} />
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full py-3 pl-10 pr-3 bg-gray-900 text-white border border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none placeholder-gray-400"
              placeholder="Password (123)"
            />
          </div>

          {error && (
            <div className="text-center text-red-500 bg-red-100 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? <div className="flex items-center gap-2"><Loader2 className="animate-spin" size={20}/> Signing in...</div> : 'Sign In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};