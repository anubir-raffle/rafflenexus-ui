import { cx } from '../utils';

export interface ProvinceTilesProps {
  /** e.g. [{ code: 'BC', name: 'British Columbia' }, …]. Known codes take their colour (AB, BC, MB, ON, SK). */
  provinces: { code: string; name: string }[];
  onSelect: (code: string) => void;
  /** The chosen tile, if any. */
  selected?: string;
  className?: string;
}

/** Create Ticket's big province tiles (Dashboard 1.5): one coloured button per province. */
export function ProvinceTiles({ provinces, onSelect, selected, className }: ProvinceTilesProps) {
  return (
    <div className={cx('rnc-d15-ptiles', 'is-dash15', className)}>
      {provinces.map((p) => (
        <button key={p.code} type="button" aria-pressed={selected != null ? selected === p.code : undefined}
          className={cx('rnc-d15-ptile', `is-${p.code.toLowerCase()}`, selected === p.code && 'is-selected')} onClick={() => onSelect(p.code)}>
          <span className="rnc-d15-ptile-name">{p.name}</span>{' '}
          <span className="rnc-d15-ptile-code">{p.code}</span>
        </button>
      ))}
    </div>
  );
}
