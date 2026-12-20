import { useState } from "react";
import { FileText, Loader2, AlertCircle, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const DEMO_EMAIL = "demo@pdfintel.com";
const DEMO_PASSWORD = "Demo@1234";

export default function AuthPage() {
  const { signIn, signUp } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setSubmitting(true);

    try {
      if (isSignUp) {
        const data = await signUp(email.trim(), password);
        if (!data.session) {
          setInfo("Account created! Please check your email or sign in now.");
          setIsSignUp(false);
        }
      } else {
        await signIn(email.trim(), password);
      }
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError("");
    setInfo("");
    setDemoLoading(true);
    try {
      await signIn(DEMO_EMAIL, DEMO_PASSWORD);
    } catch (err) {
      setError(err.message || "Demo login failed. Please try again.");
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Document Intelligence
            </h1>
            <p className="text-xs text-slate-500">
              Grounded PDF Q&amp;A with Source Citations
            </p>
          </div>
        </div>

        {/* One-Click Demo Access Box */}
        <div className="mb-6 rounded-xl bg-indigo-50/70 border border-indigo-200 p-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-indigo-900 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              Quick Demo Access
            </span>
            <span className="text-[11px] text-indigo-600 font-medium">
              Pre-loaded PDFs ready
            </span>
          </div>
          <p className="text-xs text-slate-600 mb-3">
            Email: <code className="font-semibold text-slate-800">{DEMO_EMAIL}</code>
            <br />
            Password: <code className="font-semibold text-slate-800">{DEMO_PASSWORD}</code>
          </p>
          <button
            type="button"
            disabled={demoLoading || submitting}
            onClick={handleDemoLogin}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-white hover:bg-indigo-100/70 border border-indigo-300 disabled:opacity-60 text-indigo-700 font-semibold py-2 text-xs transition cursor-pointer"
          >
            {demoLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {demoLoading ? "Signing in to Demo..." : "Try Demo Account (1-Click)"}
          </button>
        </div>

        <h2 className="text-lg font-semibold text-slate-900 mb-1">
          {isSignUp ? "Create your account" : "Sign in to your workspace"}
        </h2>
        <p className="text-sm text-slate-500 mb-5">
          {isSignUp
            ? "Upload PDFs privately and ask questions with exact page proof."
            : "Access your uploaded PDFs and run grounded searches."}
        </p>

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {info && (
          <div className="mb-4 rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-700">
            {info}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || demoLoading}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-medium py-2.5 text-sm transition cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSignUp ? "Create Account" : "Sign In"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-600">
          {isSignUp ? "Already have an account?" : "New here?"}{" "}
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError("");
              setInfo("");
            }}
            className="font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            {isSignUp ? "Sign In" : "Create Account"}
          </button>
        </div>
      </div>
    </div>
  );
}