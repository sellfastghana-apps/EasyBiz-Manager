import React, { useState } from 'react';
import { Employee } from '../types';

interface LoginProps {
  onLogin: (username: string, password: string) => boolean;
  employees: Employee[];
  shopIsSetup: boolean;
  onBack?: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, employees, shopIsSetup, onBack }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!shopIsSetup) {
      setError('The shop has not been set up yet. Please ask your director to complete the initial registration.');
      return;
    }
    const success = onLogin(username, password);
    if (!success) {
      setError('Invalid username or password.');
    }
  };
  
  const suggestedUser = employees.find(e => e.role === 'Director')?.username || (employees.length > 0 ? employees[0].username : 'director');
  const suggestedPassword = 'password123';

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
      <div className="w-full max-w-sm bg-white rounded-xl shadow-lg overflow-hidden border-t-4 border-b-4 border-blue-500">
        <div className="p-8 space-y-6">
            <div className="text-center">
              <h1 className="text-3xl font-bold text-primary">EasyBiz Manager</h1>
              <p className="text-text-secondary">Welcome Back!</p>
            </div>
            
            { !shopIsSetup && (
                <div className="p-4 text-center bg-yellow-100 border-l-4 border-yellow-500">
                    <p className="text-sm text-yellow-800">
                        The shop has not been set up yet. If you are an employee, please wait for your director to complete the initial registration.
                    </p>
                </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-6">
              <h2 className="text-xl font-semibold text-center text-gray-800">Login</h2>
              <div>
                <label htmlFor="username" className="text-sm font-medium text-gray-700">Username</label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary"
                  placeholder={`e.g. ${suggestedUser}`}
                />
              </div>
              <div>
                <label htmlFor="password" className="text-sm font-medium text-gray-700">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary"
                  placeholder={`e.g. ${suggestedPassword}`}
                />
              </div>
              {error && <p className="text-sm text-center text-red-600 bg-red-50 p-3 rounded-md">{error}</p>}
              <div className="space-y-3">
                <button
                  type="submit"
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-primary bg-accent hover:bg-yellow-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition-colors"
                >
                  Login
                </button>
               {onBack && (
                  <button
                    type="button"
                    onClick={onBack}
                    className="w-full flex justify-center py-3 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
                  >
                   &larr; Go Back
                  </button>
              )}
              </div>
            </form>
        </div>
        
        <div className="text-center text-xs text-gray-500 p-4 bg-gray-50 border-t">
          <p>&copy; {new Date().getFullYear()} EasyBiz Inc. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;