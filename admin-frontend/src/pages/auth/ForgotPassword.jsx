import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const ForgotPassword = () => {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState('admin@apex.edu');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    forgotPassword(email);
    setSubmitted(true);
  };

  return (
    <div className="max-w-md w-full mx-auto p-8 sm:p-10 rounded-3xl bg-slate-900/95 border border-slate-800 shadow-2xl backdrop-blur-2xl text-slate-100 relative">
      <div className="mb-6 text-center">
        <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto mb-3 shadow-lg shadow-blue-500/10">
          <KeyRound className="w-6 h-6" />
        </div>
        <h3 className="text-xl font-extrabold text-white tracking-tight">Recovery & Reset</h3>
        <p className="text-xs text-slate-400 mt-1">
          Enter your institutional email to dispatch a secure password reset token
        </p>
      </div>

      {submitted ? (
        <div className="text-center py-4 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Reset Token Dispatched</h4>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              We have dispatched recovery instructions and a secure token to{' '}
              <span className="font-semibold text-blue-400">{email}</span>.
            </p>
          </div>
          <div className="pt-2">
            <Link
              to="/reset-password"
              className="inline-flex items-center justify-center py-2.5 px-5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 transition-colors shadow-lg shadow-blue-500/25"
            >
              Enter Reset Token →
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Institutional Email
            </label>
            <div className="relative group">
              <Mail className="w-4 h-4 text-slate-500 group-focus-within:text-blue-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@apex.edu"
                className="w-full pl-10 pr-4 py-2.5 text-sm text-white bg-slate-950/70 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 transition-all placeholder:text-slate-600"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 hover:from-blue-500 hover:to-indigo-500 active:scale-[0.99] transition-all shadow-lg shadow-blue-500/25 cursor-pointer"
          >
            Send Reset Instructions
          </button>
        </form>
      )}

      <div className="mt-6 pt-4 border-t border-slate-800/80 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-blue-400 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Administrator Sign In</span>
        </Link>
      </div>
    </div>
  );
};
export default ForgotPassword;
