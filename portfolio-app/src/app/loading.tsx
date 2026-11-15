export default function Loading() {
  return (
    <main className="portfolio-loading" aria-label="Loading portfolio" aria-busy="true">
      <div className="portfolio-loading__bar portfolio-loading__bar--wide" />
      <div className="portfolio-loading__hero">
        <div className="portfolio-loading__copy">
          <div className="portfolio-loading__bar portfolio-loading__bar--short" />
          <div className="portfolio-loading__bar portfolio-loading__bar--title" />
          <div className="portfolio-loading__bar portfolio-loading__bar--title portfolio-loading__bar--mid" />
          <div className="portfolio-loading__bar portfolio-loading__bar--medium" />
        </div>
        <div className="portfolio-loading__portrait" />
      </div>
      <span className="sr-only">Loading portfolio content</span>
    </main>
  );
}
