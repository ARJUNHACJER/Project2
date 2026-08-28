import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormError } from "@/components/ui/form-error";
import { signUpWithEmail, signInWithGoogle } from "@/lib/auth";

function GoogleIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 text-foreground"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M21.6 12.23c0-.68-.06-1.36-.18-2H12v3.78h5.4a4.62 4.62 0 0 1-2 3.03v2.5h3.23c1.9-1.75 2.97-4.34 2.97-7.31Z"
        fill="currentColor"
        opacity="0.9"
      />
      <path
        d="M12 22c2.7 0 4.97-.9 6.63-2.44l-3.23-2.5c-.9.6-2.06.96-3.4.96-2.6 0-4.8-1.76-5.6-4.12H3.07v2.58A9.99 9.99 0 0 0 12 22Z"
        fill="currentColor"
        opacity="0.65"
      />
      <path
        d="M6.4 13.9a6 6 0 0 1 0-3.8V7.52H3.07a10 10 0 0 0 0 8.96l3.33-2.58Z"
        fill="currentColor"
        opacity="0.4"
      />
      <path
        d="M12 5.98c1.47 0 2.79.5 3.83 1.5l2.87-2.87A9.6 9.6 0 0 0 12 2a9.99 9.99 0 0 0-8.93 5.52L6.4 10.1C7.2 7.74 9.4 5.98 12 5.98Z"
        fill="currentColor"
        opacity="0.25"
      />
    </svg>
  );
}

export default function Signup() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsSubmitting(true);
    const { data, error: signUpError } = await signUpWithEmail(email, password);
    setIsSubmitting(false);

    if (signUpError) {
      setError(signUpError);
      return;
    }

    if (data?.needsEmailConfirmation) {
      setInfo(
        "Check your inbox to confirm your email, then log in to continue."
      );
      return;
    }

    navigate("/onboarding");
  }

  async function handleGoogle() {
    setError(null);
    setIsGoogleLoading(true);
    const { error: oauthError } = await signInWithGoogle();
    if (oauthError) {
      setError(oauthError);
      setIsGoogleLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Get started"
      title="Create the one profile that carries your whole journey."
    >
      <h1 className="mb-1 font-display text-2xl font-semibold">
        Create your account
      </h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Takes about a minute — no resume needed yet.
      </p>

      <Button
        type="button"
        variant="outline"
        className="mb-4 w-full gap-2"
        onClick={handleGoogle}
        disabled={isGoogleLoading || isSubmitting}
      >
        <GoogleIcon />
        {isGoogleLoading ? "Redirecting to Google..." : "Continue with Google"}
      </Button>

      <div className="mb-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs uppercase tracking-wide text-muted-foreground">
          or
        </span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormError message={error} />
        {info && (
          <p className="rounded-sm border border-secondary/40 bg-secondary/10 px-3 py-2 text-sm text-secondary">
            {info}
          </p>
        )}

        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isSubmitting}
            required
          />
        </div>

        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isSubmitting}
            required
          />
          <p className="mt-1.5 text-xs text-muted-foreground">
            At least 6 characters.
          </p>
        </div>

        <Button
          type="submit"
          className="mt-1 w-full"
          disabled={isSubmitting || isGoogleLoading}
        >
          {isSubmitting ? "Creating account..." : "Sign up"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link to="/login" className="font-medium text-primary">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
