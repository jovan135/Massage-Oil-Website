"use client";

import { useState } from "react";

export function AdminLoginForm() {
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="stack"
      action={async (formData) => {
        setError(null);
        const response = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: String(formData.get("username") ?? ""),
            password: String(formData.get("password") ?? "")
          })
        });

        if (!response.ok) {
          const data = (await response.json()) as { error?: string };
          setError(data.error ?? "Login failed.");
          return;
        }

        window.location.href = "/admin";
      }}
    >
      {error ? <div className="alert">{error}</div> : null}
      <div className="field">
        <label htmlFor="username">Username</label>
        <input id="username" name="username" required />
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required />
      </div>
      <button className="button" type="submit">
        Sign in
      </button>
    </form>
  );
}
