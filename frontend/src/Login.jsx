import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { adminApi, userApi } from './services/api';
import useAuth from './hooks/useAuth';

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  rollNumber: ''
};

export default function Login() {
  const navigate = useNavigate();
  const { login: persistSession } = useAuth();

  const [userType, setUserType] = useState('student');
  const [authMode, setAuthMode] = useState('login');
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isAdmin = userType === 'admin';
  const isSignup = authMode === 'signup' && !isAdmin;

  const handleChange = (event) => {
    setFormData((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleUserTypeChange = (type) => {
    setUserType(type);
    setError('');
    if (type === 'admin') {
      setAuthMode('login');
    }
  };

  const toggleMode = () => {
    if (isAdmin) return;
    setAuthMode((prev) => (prev === 'login' ? 'signup' : 'login'));
    setError('');
  };

  const persistAndRedirect = (payload) => {
    persistSession(payload);
    const destination = payload.user.role === 'admin' ? '/admin-dashboard' : '/user-dashboard';
    navigate(destination, { replace: true });
  };

  const validatePasswords = () => {
    if (isSignup && formData.password !== formData.confirmPassword) {
      setError("Passwords don't match");
      return false;
    }
    return true;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!validatePasswords()) {
      return;
    }

    setLoading(true);
    try {
      let response;

      if (isSignup) {
        response = await userApi.register({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          rollNumber: formData.rollNumber?.trim()
        });
        toast.success('Account created! You are now logged in.');
      } else if (isAdmin) {
        response = await adminApi.login({
          email: formData.email.trim(),
          password: formData.password
        });
        toast.success('Welcome back, admin!');
      } else {
        response = await userApi.login({
          email: formData.email.trim(),
          password: formData.password
        });
        toast.success('Welcome back!');
      }

      persistAndRedirect(response.data);
    } catch (err) {
      console.error('Auth error', err);
      const defaultMessage = isSignup ? 'Sign up failed' : 'Login failed';
      const message = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || defaultMessage;
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-emerald-50 p-4">
      <div className="w-full max-w-lg bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl p-8 border border-white/60">
        <div className="text-center mb-6">
          <p className="text-gray-600">{isAdmin ? 'Club Admin Portal' : 'Student Portal'}</p>
          <h1 className="text-3xl font-bold text-gray-800">
            {isAdmin ? 'Admin Login' : isSignup ? 'Create Account' : 'Welcome Back'}
          </h1>
        </div>

        <div className="flex gap-2 mb-8 bg-gray-100 rounded-2xl p-1">
          <button
            type="button"
            onClick={() => handleUserTypeChange('student')}
            className={`flex-1 py-2 rounded-2xl font-semibold transition-all ${
              !isAdmin ? 'bg-white shadow text-emerald-600' : 'text-gray-500'
            }`}
          >
            Student
          </button>
          <button
            type="button"
            onClick={() => handleUserTypeChange('admin')}
            className={`flex-1 py-2 rounded-2xl font-semibold transition-all ${
              isAdmin ? 'bg-white shadow text-emerald-600' : 'text-gray-500'
            }`}
          >
            Admin
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup && (
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Full Name</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full p-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-emerald-400 outline-none"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Email</label>
            <input
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full p-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-emerald-400 outline-none"
              required
            />
          </div>

          {isSignup && (
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Roll Number</label>
              <input
                name="rollNumber"
                value={formData.rollNumber}
                onChange={handleChange}
                className="w-full p-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-emerald-400 outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Password</label>
            <input
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full p-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-emerald-400 outline-none"
              required
            />
          </div>

          {isSignup && (
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Confirm Password</label>
              <input
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full p-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-emerald-400 outline-none"
                required
              />
            </div>
          )}

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <button
            type="submit"
            className="w-full py-3 rounded-2xl font-semibold text-white bg-gradient-to-r from-emerald-500 to-emerald-600 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            disabled={loading}
          >
            {loading ? 'Please wait...' : isSignup ? 'Create Account' : 'Login'}
          </button>
        </form>

        {!isAdmin && (
          <p className="text-center mt-6 text-sm text-gray-600">
            {isSignup ? 'Already have an account?' : 'New to the portal?'}{' '}
            <button className="text-emerald-600 font-semibold" onClick={toggleMode}>
              {isSignup ? 'Login' : 'Sign up'}
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
