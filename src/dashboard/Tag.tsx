import type { ReactNode } from 'react';
import { cx } from '../utils';

export type TagTone = 'client' | 'province' | 'grey' | 'ab' | 'bc' | 'mb' | 'on' | 'sk' | 'qc';

export interface TagProps {
  children: ReactNode;
  /** `client`: the grey capitals client name on a board card. `ab`…`qc`: a province in its colour. `province`: any other
   * province (grey). `grey`: the plain grey pill on Clients. */
  tone?: TagTone;
  /** Shown instead under 768px, e.g. "BC" for British Columbia (live Clients). */
  short?: ReactNode;
  className?: string;
}

/** A small label (Dashboard 1.5): the client on a board card, or a province in its colour. */
export function Tag({ children, tone = 'grey', short, className }: TagProps) {
  if (short != null) {
    return (<>
      <span className={cx('rnc-d15-tag', 'is-dash15', `is-${tone}`, 'is-long', className)}>{children}</span>
      <span className={cx('rnc-d15-tag', 'is-dash15', `is-${tone}`, 'is-short', className)}>{short}</span>
    </>);
  }
  return <span className={cx('rnc-d15-tag', 'is-dash15', `is-${tone}`, className)}>{children}</span>;
}
