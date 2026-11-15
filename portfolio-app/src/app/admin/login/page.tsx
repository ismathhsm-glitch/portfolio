import type { Metadata } from "next";
import LoginForm from "./login-form";

export const metadata: Metadata = {
  title: "Sign in",
};

type LoginPageProps = {
  searchParams: Promise<{ reason?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { reason } = await searchParams;

  return (
    <main className="login-shell">
      <section className="login-card" aria-labelledby="login-title">
        <p className="login-kicker">Portfolio / Private access</p>
        <h1 id="login-title">Welcome back.</h1>
        <p className="login-description">Sign in to manage your portfolio.</p>
        <LoginForm configurationRequired={reason === "setup"} />
        <p className="login-footnote">Access is restricted to the portfolio owner.</p>
      </section>
    </main>
  );
}