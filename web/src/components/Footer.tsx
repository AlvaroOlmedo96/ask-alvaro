interface FooterProps {
  built: string;
  openSource: string;
  portfolio: string;
  github: string;
  disclaimer: string;
  privacyHint: string;
}

export default function Footer({
  built,
  openSource,
  portfolio,
  github,
  disclaimer,
  privacyHint,
}: FooterProps) {
  return (
    <footer className="footer">
      <p className="footer__disclaimer">{disclaimer}</p>
      <p className="footer__disclaimer">{privacyHint}</p>
      <div className="footer__row">
        <p className="footer__built">{built}</p>
        <nav className="footer__links" aria-label="footer">
          <a href="https://alvarolmedo.com" target="_blank" rel="noopener noreferrer">
            {portfolio} ↗
          </a>
          <a
            href="https://github.com/AlvaroOlmedo96/ask-alvaro"
            target="_blank"
            rel="noopener noreferrer"
          >
            {github} ↗
          </a>
          <span className="footer__oss">{openSource}</span>
        </nav>
      </div>
    </footer>
  );
}
