import React, { useState } from 'react';
import { Role } from '../types';
import { Lock, Mail, ArrowRight, ShieldCheck, AlertCircle, Building2, Loader2 } from 'lucide-react';

interface LoginViewProps {
  onLoginSuccess: (role: Role, email: string, password?: string) => void;
  authorizedUsers?: Map<string, Role>;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess, authorizedUsers }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    setTimeout(() => {
      const trimmedEmail = email.trim().toLowerCase();

      // Test firm admin credentials
      if ((trimmedEmail === 'admin@test.com' || trimmedEmail === 'admin') && password === 'admin') {
        onLoginSuccess('firm_admin', trimmedEmail);
      }
      // Initial deal team setup credentials
      else if ((trimmedEmail === 'farkas@test.com' || trimmedEmail === 'farkas') && password === 'farkas') {
        onLoginSuccess('deal_team', trimmedEmail);
      }
      // Check if email is in authorized users (from access log)
      else if (authorizedUsers && authorizedUsers.has(trimmedEmail) && password === 'test') {
        const role = authorizedUsers.get(trimmedEmail)!;
        onLoginSuccess(role, trimmedEmail);
      } else {
        setError('Invalid credentials. Please enter valid login details.');
        setIsLoading(false);
      }
    }, 400);
  };

  // The sign-in screen is always dark, so it uses the non-flipping `chrome`
  // tokens rather than the theme-following surface tokens.
  const fieldClass =
    'w-full text-sm pl-10 pr-4 min-h-12 bg-chrome-raised border border-chrome-line rounded-lg text-on-chrome placeholder:text-on-chrome-muted transition-colors duration-200';

  return (
    <div className="min-h-dvh bg-chrome flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative background wash. aria-hidden and pointer-events-none so it
          is invisible to assistive tech and never intercepts clicks. */}
      <div aria-hidden="true" className="pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[37rem] h-[22rem] bg-brand/30 blur-[7rem] rounded-full" />
        <div className="absolute bottom-10 right-10 w-[25rem] h-[16rem] bg-brand/20 blur-[6rem] rounded-full" />
      </div>

      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center z-10">
        <div className="inline-flex items-center gap-2 bg-chrome-raised border border-chrome-line px-3.5 py-1.5 rounded-full mb-6">
          <Building2 className="w-4 h-4 text-brand-ink" aria-hidden="true" />
          <span className="text-xs font-semibold text-on-chrome tracking-wide uppercase">
            Klarheit &amp; Partners Advisory
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-on-chrome">
          DealCockpit
        </h1>
        <p className="mt-2 text-sm text-on-chrome-muted max-w-sm mx-auto">
          Secure executive portal for deal lifecycle management &amp; virtual data room analytics
        </p>
      </div>

      {/* Main Login Card */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10">
        <div className="bg-chrome-raised/70 border border-chrome-line py-8 px-6 shadow-lg rounded-xl backdrop-blur-xl space-y-6">

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Error Banner. role="alert" so the failure is announced rather
                than only appearing visually. */}
            {error && (
              <div
                role="alert"
                className="bg-crit text-on-crit text-sm p-3.5 rounded-lg flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="font-medium leading-relaxed">{error}</p>
              </div>
            )}

            {/* Email Input */}
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-on-chrome uppercase tracking-wide mb-1.5"
              >
                Email address
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-on-chrome-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exec@gmail.com"
                  className={fieldClass}
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              {/* htmlFor was "password font-bold", so this label pointed at no
                  field at all and clicking it did nothing. */}
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-on-chrome uppercase tracking-wide mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-on-chrome-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="test"
                  className={fieldClass}
                />
              </div>
            </div>

            {/* Submit Button. Disabled while in flight so a double submit
                cannot fire two auth attempts. */}
            <button
              type="submit"
              disabled={isLoading}
              aria-busy={isLoading}
              className="w-full min-h-12 bg-brand hover:bg-brand-hover text-on-brand font-semibold text-sm px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  Authenticating…
                </>
              ) : (
                <>
                  Sign in to cockpit
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

        </div>

        {/* Security badge */}
        <div className="mt-6 text-center flex items-center justify-center gap-2 text-xs text-on-chrome-muted">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span>256-bit encrypted session • EU grounded multi-tenant system</span>
        </div>
      </div>
    </div>
  );
};
