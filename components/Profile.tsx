import React, { useState } from 'react';
import { UserCircleIcon, Cog6ToothIcon, QuestionMarkCircleIcon, ChatBubbleLeftRightIcon, BookOpenIcon, DocumentTextIcon, ArrowLeftOnRectangleIcon, ChevronRightIcon, XMarkIcon } from './Icons';
import { Employee } from '../types';

interface ProfileProps {
    currentUser: Employee;
    onLogout: () => void;
}

type InfoView = 'HELP' | 'FAQ' | 'TOS' | 'PRIVACY' | 'TUTORIAL';

const InfoModal: React.FC<{ view: InfoView; onClose: () => void }> = ({ view, onClose }) => {
    const content = {
        HELP: {
            title: 'Help Center',
            text: `Welcome to the EasyBiz Manager Help Center.\n\nIf you have any issues, please contact us via the 'Chat on WhatsApp' button. Our team is available 24/7 to assist you with sales, inventory, or any other app features.`
        },
        FAQ: {
            title: 'Frequently Asked Questions',
            text: `Q: How do I add a new product?\nA: Go to Shop > Inventory and click 'Add New Product'.\n\nQ: Can I use the app offline?\nA: Yes! EasyBiz Manager is designed to work offline. All your data will be saved on your device and will sync automatically when you reconnect to the internet.\n\nQ: How do I track my profits?\nA: Navigate to the 'Reports' tab and select 'Profit Pulse' for a detailed breakdown of your sales, costs, and profits.`
        },
        TOS: {
            title: 'Terms of Service',
            text: `By using the EasyBiz Manager application, you agree to our terms and conditions.\n\nYou are responsible for the accuracy and legality of the data you enter into the application.\n\nWe are not liable for any loss of data or business resulting from the use of this app. We recommend regular backups of your critical information.\n\nAll your data is stored securely on your device and, when synced, on our encrypted servers.\n\nWe reserve the right to suspend or terminate accounts that violate our policies or engage in illegal activities.`
        },
        PRIVACY: {
            title: 'Privacy Policy',
            text: `Your privacy is important to us.\n\nWe collect data such as sales records, inventory levels, and employee information solely to provide and improve the EasyBiz Manager service.\n\nWe do not sell, rent, or share your personal or business data with third parties for marketing purposes.\n\nAll data is encrypted both in transit and at rest to protect it from unauthorized access.`
        },
        TUTORIAL: {
            title: 'App Tour & Tutorials',
            text: `Welcome to your new smart shop assistant!\n\n1. Dashboard: Get a quick overview of your daily, weekly, and monthly sales.\n\n2. Sell: Use this screen to process customer transactions quickly by searching for or scanning products.\n\n3. Shop: Manage your Inventory, add new Team members, and perform Audits to check for discrepancies.\n\n4. Reports: Dive deep into your business performance with Profit Pulse, detailed Sales History, and an Expense Tracker.`
        }
    };

    const currentContent = content[view];

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-20 p-4">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md max-h-[80vh] flex flex-col">
                <div className="flex justify-between items-center mb-4 flex-shrink-0">
                    <h2 className="text-2xl font-bold text-text-primary">{currentContent.title}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800"><XMarkIcon className="w-6 h-6" /></button>
                </div>
                <div className="overflow-y-auto">
                    <p className="text-text-secondary whitespace-pre-wrap">{currentContent.text}</p>
                </div>
            </div>
        </div>
    );
};


const AccountSettingsModal: React.FC<{ currentUser: Employee, onClose: () => void }> = ({ currentUser, onClose }) => {
    const [name, setName] = useState(currentUser.name);
    const [username, setUsername] = useState(currentUser.username);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        // In a real app, you would add validation and update the user data source.
        alert("Account settings updated!");
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-20 p-4">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-text-primary">Account Settings</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800"><XMarkIcon className="w-6 h-6" /></button>
                </div>
                <form onSubmit={handleSave} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
                        <input type="text" name="name" id="name" value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"/>
                    </div>
                    <div>
                        <label htmlFor="username" className="block text-sm font-medium text-gray-700">Username</label>
                        <input type="text" name="username" id="username" value={username} onChange={(e) => setUsername(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"/>
                    </div>
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700">New Password (Optional)</label>
                        <input type="password" name="password" id="password" placeholder="Leave blank to keep current password" className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"/>
                    </div>
                    <div className="flex justify-end space-x-3 pt-4 border-t mt-6">
                        <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 font-bold py-2 px-6 rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
                        <button type="submit" className="bg-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-green-800 transition-colors">Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const Profile: React.FC<ProfileProps> = ({ currentUser, onLogout }) => {
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [infoView, setInfoView] = useState<InfoView | null>(null);

  const ProfileItem: React.FC<{ icon: React.ReactNode; label: string; onClick?: () => void }> = ({ icon, label, onClick }) => (
    <button onClick={onClick} className="w-full flex items-center justify-between text-left p-4 bg-white hover:bg-gray-50 transition-colors rounded-lg shadow-sm">
      <div className="flex items-center space-x-4">
        <div className="text-primary">{icon}</div>
        <span className="font-medium text-text-primary">{label}</span>
      </div>
      <ChevronRightIcon className="w-5 h-5 text-gray-400" />
    </button>
  );

  return (
    <div className="space-y-6">
      {/* User Info Header */}
      <div className="flex flex-col items-center space-y-2 bg-white p-6 rounded-lg shadow-md">
        <UserCircleIcon className="w-20 h-20 text-accent" />
        <h2 className="text-2xl font-bold text-text-primary">{currentUser.name}</h2>
        <p className="text-text-secondary">@{currentUser.username} | {currentUser.role}</p>
      </div>

      {/* Settings */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-gray-500 px-2 uppercase">Account</h3>
        <ProfileItem icon={<Cog6ToothIcon className="w-6 h-6" />} label="Account Settings" onClick={() => setIsSettingsModalOpen(true)} />
      </div>

      {/* Support */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-gray-500 px-2 uppercase">Support</h3>
        <ProfileItem icon={<QuestionMarkCircleIcon className="w-6 h-6" />} label="Help Center" onClick={() => setInfoView('HELP')} />
        <ProfileItem icon={<ChatBubbleLeftRightIcon className="w-6 h-6" />} label="Chat on WhatsApp" onClick={() => window.open('https://wa.me/233000000000', '_blank')} />
        <ProfileItem icon={<BookOpenIcon className="w-6 h-6" />} label="Tutorials & App Tour" onClick={() => setInfoView('TUTORIAL')} />
      </div>
      
      {/* App Info */}
      <div className="space-y-2">
         <h3 className="text-sm font-semibold text-gray-500 px-2 uppercase">Information</h3>
         <ProfileItem icon={<QuestionMarkCircleIcon className="w-6 h-6" />} label="FAQs" onClick={() => setInfoView('FAQ')} />
         <ProfileItem icon={<DocumentTextIcon className="w-6 h-6" />} label="Terms of Service" onClick={() => setInfoView('TOS')} />
         <ProfileItem icon={<DocumentTextIcon className="w-6 h-6" />} label="Privacy Policy" onClick={() => setInfoView('PRIVACY')} />
      </div>

      {/* Logout */}
      <div className="pt-4">
        <button onClick={onLogout} className="w-full flex items-center justify-center space-x-2 text-left p-4 bg-secondary bg-opacity-10 text-secondary hover:bg-opacity-20 transition-colors rounded-lg">
          <ArrowLeftOnRectangleIcon className="w-6 h-6" />
          <span className="font-bold">Logout</span>
        </button>
      </div>

      {isSettingsModalOpen && <AccountSettingsModal currentUser={currentUser} onClose={() => setIsSettingsModalOpen(false)} />}
      {infoView && <InfoModal view={infoView} onClose={() => setInfoView(null)} />}
    </div>
  );
};

export default Profile;