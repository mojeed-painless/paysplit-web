import './Skeleton.css';

function Block({ className = '', ...props }) {
  return <span className={`skeleton ${className}`} aria-hidden="true" {...props} />;
}

function PageSkeleton({ variant }) {
  if (variant === 'table') {
    return (
      <div className="skeleton-page skeleton-page--table" role="status" aria-label="Loading data">
        <div className="skeleton-page__header">
          <Block className="skeleton--title" />
          <Block className="skeleton--button" />
        </div>
        <div className="skeleton-table">
          <Block className="skeleton-table__head" />
          {[0, 1, 2, 3, 4].map((row) => (
            <div className="skeleton-table__row" key={row}>
              <Block />
              <Block />
              <Block />
              <Block />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'form') {
    return (
      <div className="skeleton-page skeleton-page--form" role="status" aria-label="Loading page">
        <Block className="skeleton--title" />
        <Block className="skeleton--subtitle" />
        <div className="skeleton-form">
          {[0, 1, 2, 3].map((field) => (
            <div className="skeleton-form__field" key={field}>
              <Block className="skeleton--label" />
              <Block className="skeleton--input" />
            </div>
          ))}
          <Block className="skeleton--button" />
        </div>
      </div>
    );
  }

  if (variant === 'detail') {
    return (
      <div className="skeleton-page skeleton-page--detail" role="status" aria-label="Loading details">
        <Block className="skeleton--title" />
        <div className="skeleton-detail">
          <div className="skeleton-detail__main">
            <Block className="skeleton--subtitle" />
            <Block className="skeleton--wide" />
            <Block className="skeleton--wide" />
            <Block className="skeleton--medium" />
          </div>
          <div className="skeleton-detail__aside">
            <Block className="skeleton--card" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="skeleton-page" role="status" aria-label="Loading dashboard">
      <div className="skeleton-page__header">
        <div>
          <Block className="skeleton--title" />
          <Block className="skeleton--subtitle" />
        </div>
        <Block className="skeleton--button" />
      </div>
      <div className="skeleton-cards">
        {[0, 1, 2, 3].map((card) => (
          <div className="skeleton-card" key={card}>
            <Block className="skeleton--label" />
            <Block className="skeleton--value" />
            <Block className="skeleton--medium" />
          </div>
        ))}
      </div>
      <div className="skeleton-content">
        <Block className="skeleton--chart" />
        <Block className="skeleton--panel" />
      </div>
    </div>
  );
}

export function Skeleton({ variant = 'page', className = '' }) {
  return (
    <div className={`skeleton-container ${className}`}>
      <PageSkeleton variant={variant} />
    </div>
  );
}

export function SkeletonRows({ rows = 3, columns = 4 }) {
  return (
    <div className="skeleton-rows" role="status" aria-label="Loading data">
      {Array.from({ length: rows }, (_, row) => (
        <div className="skeleton-table__row" key={row}>
          {Array.from({ length: columns }, (_, column) => (
            <Block key={column} />
          ))}
        </div>
      ))}
    </div>
  );
}
