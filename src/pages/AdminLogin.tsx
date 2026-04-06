import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, Home, ArrowLeft, AlertCircle } from 'lucide-react';
import { authAPI } from '../lib/supabase';

const AdminLogin: React.FC = () => {
  const [credentials, setCredentials] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [showSetupInstructions, setShowSetupInstructions] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCredentials(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setLoading(true);
    setError('');
    setShowSetupInstructions(false);

    try {
      console.log('Attempting login with:', credentials.email);
      await authAPI.signIn(credentials.email, credentials.password);
      console.log('Login successful, redirecting...');
      navigate('/admin/dashboard');
    } catch (err: any) {
      console.error('Login error:', err);
      
      let errorMessage = err?.message || 'An unexpected error occurred. Please try again.';
      
      if (errorMessage === 'Email not confirmed') {
        setShowSetupInstructions(true);
        setError('Email not confirmed. Please follow the setup instructions below.');
      } else {
        // Handle specific error cases
        if (errorMessage.includes('Email not confirmed') || errorMessage.includes('email_not_confirmed')) {
          errorMessage = 'Email not confirmed. Please contact support or check the Supabase dashboard to confirm the admin user email.';
          setShowSetupInstructions(true);
        } else if (errorMessage.includes('Invalid login credentials') || errorMessage.includes('invalid_credentials')) {
          errorMessage = 'Invalid login credentials. Please ensure the admin user exists in the Supabase Auth dashboard.';
        } else if (errorMessage.includes('User not found') || errorMessage.includes('user_not_found')) {
          errorMessage = 'Admin user not found. Please create the admin user in the Supabase Auth dashboard.';
        }
        
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-purple-50 flex items-center justify-center py-6 sm:py-8 lg:py-12 px-4 sm:px-6 lg:px-8 mobile-scroll">
      <div className="max-w-md w-full space-y-8">
        {/* Back to Homepage Link */}
        <div className="text-center">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center text-teal-600 hover:text-teal-700 font-medium transition-colors text-base px-4 py-2 rounded-lg hover:bg-teal-50 touch-target"
          >
            <ArrowLeft className="h-5 w-5 mr-3" />
            Back to Homepage
          </button>
        </div>
        
        <div className="text-center">
          <div className="mx-auto h-12 w-12 sm:h-16 sm:w-16 bg-gradient-to-r from-teal-500 to-purple-500 rounded-full flex items-center justify-center">
            <Lock className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
          </div>
          <h2 className="mt-4 sm:mt-6 text-2xl sm:text-3xl font-bold text-gray-900">Admin Portal</h2>
          <p className="mt-2 text-sm sm:text-base text-gray-600">
            Sign in to manage your store
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {showSetupInstructions && (
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
              <div className="flex">
                <AlertCircle className="h-5 w-5 text-yellow-400 mt-0.5" />
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-yellow-800">
                    Supabase Setup Required
                  </h3>
                  <div className="mt-2 text-sm text-yellow-700">
                    <p className="mb-2">To resolve this authentication issue, choose one of these options:</p>
                    <div className="space-y-2">
                      <div>
                        <strong>Option 1 (Recommended for development):</strong>
                        <ol className="list-decimal list-inside ml-2 mt-1 space-y-1">
                          <li>Go to your Supabase Dashboard</li>
                          <li>Navigate to Authentication → Settings → Email Auth</li>
                          <li>Set "Enable email confirmations" to OFF</li>
                        </ol>
                      </div>
                      <div>
                        <strong>Option 2:</strong>
                        <ol className="list-decimal list-inside ml-2 mt-1 space-y-1">
                          <li>Go to your Supabase Dashboard</li>
                          <li>Navigate to Authentication → Users</li>
                          <li>Find your admin user and click "Confirm email"</li>
                        </ol>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-lg shadow-lg p-6 sm:p-8">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}
            
            <div className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm sm:text-base font-medium text-gray-700 mb-2">
                  Email
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={credentials.email}
                    onChange={handleInputChange}
                    className="pl-10 w-full px-4 py-4 border-2 border-gray-300 rounded-lg focus:ring-teal-500 focus:border-teal-500 text-base touch-target"
                    placeholder="Enter email"
                    disabled={loading}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm sm:text-base font-medium text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    value={credentials.password}
                    onChange={handleInputChange}
                    className="pl-10 w-full px-4 py-4 border-2 border-gray-300 rounded-lg focus:ring-teal-500 focus:border-teal-500 text-base touch-target"
                    placeholder="Enter password"
                    disabled={loading}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-6 bg-gradient-to-r from-teal-500 to-purple-500 text-white py-4 px-6 rounded-lg font-semibold hover:from-teal-600 hover:to-purple-600 transition-all duration-200 text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center touch-target shadow-lg"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Signing In...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </div>
        </form>
        
        <div className="text-center">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center text-gray-600 hover:text-gray-800 transition-colors text-base px-4 py-2 rounded-lg hover:bg-gray-100 touch-target"
          >
            <Home className="h-5 w-5 mr-3" />
            Return to Store
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;