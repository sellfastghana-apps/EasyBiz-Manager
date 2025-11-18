import React from 'react';
import { UserCircleIcon, UserGroupIcon } from './Icons';

interface RoleSelectionScreenProps {
  onSelect: (role: 'director' | 'employee') => void;
}

const RoleSelectionScreen: React.FC<RoleSelectionScreenProps> = ({ onSelect }) => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-xl shadow-lg text-center">
        <div>
          <h1 className="text-3xl font-bold text-primary">Welcome to EasyBiz Manager</h1>
          <p className="mt-2 text-text-secondary">Please select your role to continue.</p>
        </div>
        
        <div className="space-y-4">
          <button
            onClick={() => onSelect('director')}
            className="w-full flex flex-col items-center p-6 bg-green-50 border-2 border-transparent rounded-lg hover:border-primary hover:bg-green-100 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <UserCircleIcon className="w-12 h-12 text-primary mb-2" />
            <h2 className="text-xl font-semibold text-primary">I'm a Director</h2>
            <p className="text-sm text-text-secondary mt-1">Set up a new shop or log in to your existing one.</p>
          </button>
          
          <button
            onClick={() => onSelect('employee')}
            className="w-full flex flex-col items-center p-6 bg-gray-50 border-2 border-transparent rounded-lg hover:border-gray-400 hover:bg-gray-100 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
          >
            <UserGroupIcon className="w-12 h-12 text-gray-600 mb-2" />
            <h2 className="text-xl font-semibold text-gray-700">I'm an Employee</h2>
            <p className="text-sm text-text-secondary mt-1">Log in to a shop you've been invited to.</p>
          </button>
        </div>
        
        <div className="text-center text-xs text-gray-500 pt-4 border-t">
          <p>&copy; {new Date().getFullYear()} EasyBiz Inc. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default RoleSelectionScreen;
