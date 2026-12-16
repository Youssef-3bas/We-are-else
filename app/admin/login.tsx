"use client";
import { useActionState } from "react";
import { login } from "../actions";

export default function AdminLogin() {
  const [error, action, pending] = useActionState(login, "");
  return (
    <main className="admin-login">
      <div>
        <img className="logo" src="/logo.svg" alt="We Are Else" />
        <form action={action} className="panel">
          <span className="eyebrow">Private dashboard</span>
          <h1>Welcome back.</h1>
          <p>Manage inquiries, projects and journal entries.</p>
          <label className="full">
            Password
            <input
              name="password"
              type="password"
              required
              autoFocus
              autoComplete="current-password"
            />
          </label>
          {error && (
            <p role="alert" className="admin-error">
              {error}
            </p>
          )}
          <button className="btn lime" disabled={pending}>
            {pending ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="admin-login-note">
          Access is limited to the We Are Else team.
        </p>
      </div>
    </main>
  );
}
