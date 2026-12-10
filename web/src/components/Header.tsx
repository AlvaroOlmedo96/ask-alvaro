interface HeaderProps {
  lang: "es" | "en";
  onToggleLang: () => void;
  title: string;
  subtitle: string;
  aiBadge: string;
}

export default function Header({
  lang,
  onToggleLang,
  title,
  subtitle,
  aiBadge,
}: HeaderProps) {
  return (
    <header className="header">
      <a className="header__brand" href="https://alvarolmedo.com">
        <span className="header__monogram" aria-hidden="true">
          AO
        </span>
        <span className="header__dot" aria-hidden="true" />
      </a>

      <div className="header__titles">
        <h1 className="header__title">
          {title}
          <span className="header__badge">{aiBadge}</span>
        </h1>
        <p className="header__subtitle">{subtitle}</p>
      </div>

      <button
        type="button"
        className="header__lang"
        onClick={onToggleLang}
        aria-label={lang === "es" ? "Switch to English" : "Cambiar a español"}
      >
        {lang === "es" ? "EN" : "ES"}
      </button>
    </header>
  );
}