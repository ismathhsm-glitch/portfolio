import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found-page">
      <p className="eyebrow">Portfolio / 404</p>
      <h1>This page slipped<br /><span>out of view.</span></h1>
      <p>The address may have changed, or the page may not exist.</p>
      <Link className="button button--primary" href="/">Return home <span aria-hidden="true">↗</span></Link>
    </main>
  );
}
