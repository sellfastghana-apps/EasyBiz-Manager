import React, { useState, useRef } from 'react';
import { Employee, Role, ShopDetails } from '../types';
import { PhotoIcon } from './Icons';

interface SetupWizardProps {
  onSetupComplete: (director: Employee, shopDetails: ShopDetails) => void;
  onBack: () => void;
}

// NOTE: Moved InputField outside the main component to prevent re-creation on every render,
// which was causing the single-character input bug.
const InputField: React.FC<{ id: string; label: string; type: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; required?: boolean; }> = 
  ({ id, label, type, value, onChange, required }) => (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">{label}</label>
      <input 
        id={id} 
        name={id}
        type={type} 
        value={value} 
        onChange={onChange} 
        required={required}
        className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary"
      />
    </div>
);

const SetupWizard: React.FC<SetupWizardProps> = ({ onSetupComplete, onBack }) => {
  const [step, setStep] = useState<'director' | 'shop'>('director');
  
  // Director state
  const [directorName, setDirectorName] = useState('');
  const [directorUsername, setDirectorUsername] = useState('');
  const [directorPassword, setDirectorPassword] = useState('');
  const [directorContact, setDirectorContact] = useState('');
  
  // Shop state
  const [shopName, setShopName] = useState('');
  const [location, setLocation] = useState('');
  const [shopContact, setShopContact] = useState('');
  const [logo, setLogo] = useState<string | null>(null);
  
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDirectorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!directorName || !directorUsername || !directorPassword || !directorContact) {
      setError('All fields are required.');
      return;
    }
    setStep('shop');
  };

  const handleShopSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!shopName || !location || !shopContact) {
      setError('All shop details are required.');
      return;
    }
    
    const director: Employee = {
      id: `emp_${Date.now()}`,
      name: directorName,
      username: directorUsername.toLowerCase(),
      password: directorPassword,
      contact: directorContact,
      role: Role.DIRECTOR
    };

    const shopDetails: ShopDetails = {
      shopName,
      location,
      contact: shopContact,
      logo: logo || undefined,
    };

    onSetupComplete(director, shopDetails);
  };
  
  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const renderDirectorForm = () => (
    <form onSubmit={handleDirectorSubmit} className="space-y-4">
        <InputField id="directorName" label="Full Name" type="text" value={directorName} onChange={e => setDirectorName(e.target.value)} required />
        <InputField id="directorUsername" label="Username" type="text" value={directorUsername} onChange={e => setDirectorUsername(e.target.value)} required />
        <InputField id="directorPassword" label="Password" type="password" value={directorPassword} onChange={e => setDirectorPassword(e.target.value)} required />
        <InputField id="directorContact" label="Contact (Phone or Email)" type="text" value={directorContact} onChange={e => setDirectorContact(e.target.value)} required />
        {error && <p className="text-sm text-center text-red-600">{error}</p>}
        <div className="space-y-3 pt-4">
            <button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-primary bg-accent hover:bg-yellow-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition-colors">
                Next: Register Shop
            </button>
             <button
                type="button"
                onClick={onBack}
                className="w-full flex justify-center py-3 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
              >
               &larr; Go Back
            </button>
        </div>
    </form>
  );

  const renderShopForm = () => (
     <form onSubmit={handleShopSubmit} className="space-y-4">
        <InputField id="shopName" label="Shop/Business Name" type="text" value={shopName} onChange={e => setShopName(e.target.value)} required />
        <InputField id="location" label="Location" type="text" value={location} onChange={e => setLocation(e.target.value)} required />
        <InputField id="shopContact" label="Shop Contact (Phone or Email)" type="text" value={shopContact} onChange={e => setShopContact(e.target.value)} required />
       
        <div>
            <label className="block text-sm font-medium text-gray-700">Business Logo (Optional)</label>
            <div className="mt-2 flex items-center space-x-4">
                {logo ? 
                    <img src={logo} alt="Logo Preview" className="w-16 h-16 rounded-lg object-cover shadow-sm"/> : 
                    <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                        <PhotoIcon className="w-8 h-8"/>
                    </div>
                }
                <button type="button" onClick={() => fileInputRef.current?.click()} className="bg-white py-2 px-3 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">
                    Upload Logo
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
            </div>
        </div>
        {error && <p className="text-sm text-center text-red-600">{error}</p>}
        <div className="space-y-3 pt-4">
            <button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-primary bg-accent hover:bg-yellow-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition-colors">
                Complete Setup
            </button>
             <button
                type="button"
                onClick={() => setStep('director')}
                className="w-full flex justify-center py-3 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
              >
               &larr; Go Back
            </button>
        </div>
    </form>
  );

  const FormHeader: React.FC<{title: string; subtitle: string}> = ({title, subtitle}) => (
    <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-primary">Welcome to EasyBiz!</h1>
        <h2 className="text-xl font-semibold text-gray-800 mt-6">{title}</h2>
        <p className="text-sm text-gray-500">{subtitle}</p>
        <hr className="mt-4"/>
    </div>
  );

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
      <div className="w-full max-w-md p-8 space-y-4 bg-white rounded-xl shadow-lg border-2 border-blue-500">
        {step === 'director' ? (
          <>
            <FormHeader title="Step 1: Create Director Account" subtitle="You are the first user. Set up your admin account." />
            {renderDirectorForm()}
          </>
        ) : (
          <>
            <FormHeader title="Step 2: Register Your Shop" subtitle="Tell us about your business." />
            {renderShopForm()}
          </>
        )}
      </div>
    </div>
  );
};

export default SetupWizard;