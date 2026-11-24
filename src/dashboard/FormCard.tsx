import type { FormEventHandler, ReactNode } from 'react';
import { cx } from '../utils';
import { useFieldId } from '../components/Field';

export interface FormCardProps {
  /** Shown in grey capitals, e.g. "Create Setup Form". It names the card for screen readers. */
  title: ReactNode;
  children: ReactNode;
  /** `form` renders a <form> (pass onSubmit). Default `section`. */
  as?: 'section' | 'form';
  onSubmit?: FormEventHandler<HTMLFormElement>;
  className?: string;
}

/** The dashboard's white form card (Dashboard 1.5): 15px corners, a hairline, a small grey capitals title. */
export function FormCard({ title, children, as = 'section', onSubmit, className }: FormCardProps) {
  const id = useFieldId();
  const inner = (
    <>
      <div className="rnc-d15-card-head"><h2 id={`${id}-title`} className="rnc-d15-card-title">{title}</h2></div>
      <div className="rnc-d15-card-body">{children}</div>
    </>
  );
  const cls = cx('rnc-d15-card', 'is-dash15', className);
  return as === 'form'
    ? <form className={cls} aria-labelledby={`${id}-title`} onSubmit={onSubmit} noValidate>{inner}</form>
    : <section className={cls} aria-labelledby={`${id}-title`}>{inner}</section>;
}
