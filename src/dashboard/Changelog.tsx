import type { ReactNode } from 'react';
import { cx } from '../utils';

export interface ChangelogEntry {
  version: string;
  date: ReactNode;
  author?: ReactNode;
  /** The release in one line, in bold. */
  summary?: ReactNode;
  points: ReactNode[];
}

const Book = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>
);

/** The What's New page (Dashboard 1.5): "Changelog", then each release with its version pill, date, author and points. */
export function Changelog({ entries, title = 'Changelog', className }: { entries: ChangelogEntry[]; title?: ReactNode; className?: string }) {
  return (
    <div className={cx('rnc-d15-changelog', 'is-dash15', className)}>
      <h1 className="rnc-d15-changelog-title"><Book />{title}</h1>
      {entries.map((e) => (
        <article key={e.version} className="rnc-d15-release" aria-label={e.version}>
          <div className="rnc-d15-release-head">
            <span className="rnc-d15-version">{e.version}</span>
            <span className="rnc-d15-release-date">{e.date}</span>
            {e.author != null ? <span className="rnc-d15-release-by">by {e.author}</span> : null}
          </div>
          {e.summary != null ? <p className="rnc-d15-release-summary">{e.summary}</p> : null}
          <ul className="rnc-d15-release-points">{e.points.map((p, i) => <li key={i}>{p}</li>)}</ul>
        </article>
      ))}
    </div>
  );
}
