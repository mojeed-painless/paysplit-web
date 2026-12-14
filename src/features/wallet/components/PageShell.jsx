import './PageShell.css';

export default function PageShell({ breadcrumb, children }) {
  return (
    <main className="page">
      <header className="page__header">
        <div className="page__heading">
          <h1 className="page__title">Destinations</h1>
          <nav aria-label="Breadcrumb">
            <ol className="breadcrumb">
              {breadcrumb.map((item, i) => {
                const last = i === breadcrumb.length - 1;
                return (
                  <li key={item.label} className="breadcrumb__item">
                    {last || !item.onClick ? (
                      <span className="breadcrumb__current" aria-current={last ? 'page' : undefined}>{item.label}</span>
                    ) : (
                      <button className="breadcrumb__link" onClick={item.onClick}>{item.label}</button>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>
      </header>
      <section className="page__card">{children}</section>
    </main>
  );
}
