"use client";
import { useActionState, useEffect, useRef } from "react";
import { login } from "../actions";

export default function AdminLogin() {
  const [error, action, pending] = useActionState(login, "");
  const passwordRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (matchMedia("(pointer: fine)").matches) passwordRef.current?.focus();
  }, []);
  useEffect(() => {
    if (error) passwordRef.current?.focus();
  }, [error]);
  return (
    <main id="main" className="admin-login">
      <div>
        <img
          className="logo"
          src="/logo.svg"
          alt="We Are Else"
          width={299}
          height={200}
          fetchPriority="high"
        />
        <form action={action} className="panel">
          <span className="eyebrow">Private dashboard</span>
          <h1>Welcome back.</h1>
          <p>Manage inquiries, projects and journal entries.</p>
          <label className="full">
            Password
            <input
              ref={passwordRef}
              name="password"
              type="password"
              required
              autoComplete="current-password"
              aria-invalid={Boolean(error) || undefined}
              aria-describedby={error ? "login-error" : undefined}
            />
          </label>
          {error && (
            <p id="login-error" role="alert" className="admin-error">
              {error}
            </p>
          )}
          <button className="btn lime" disabled={pending}>
            {pending ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="admin-login-note">
          Access is limited to the <span translate="no">We Are Else</span> team.
        </p>
      </div>
    </main>
  );
}
