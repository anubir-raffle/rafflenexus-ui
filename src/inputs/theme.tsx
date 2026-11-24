import { createContext, useContext, type ReactNode } from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import type {} from '@mui/x-date-pickers/themeAugmentation';
import { tokens } from '../generated/tokens';

const c = tokens.color;

// The "!" badge that starts every error message, as in the design system's .rnc-field-error.
const errorBadge = {
  content: '"!"', flex: 'none', width: 18, height: 18, marginTop: '1px', borderRadius: '50%',
  background: 'var(--error)', color: '#ffffff', font: '700 12px/18px var(--font-sans)', textAlign: 'center' as const,
};

/**
 * The MUI theme behind the inputs. It mirrors the design system's form rules (bundle.css, FormElements):
 * 46px fields, a 1px `line` border, `radius-sm` corners, a 2px `focus` ring, a 2px `error` border, and errors
 * in words with an icon. Palette colours are hex (MUI computes shades from them); everything else uses the
 * CSS variables from styles.css, so import that once in the app.
 */
export const rncInputsTheme = createTheme({
  palette: {
    primary: { main: c.action, contrastText: c['on-action'] },
    error: { main: c.error },
    text: { primary: c.ink, secondary: c['ink-muted'] },
    background: { paper: c.surface, default: c.ground },
    divider: c.line,
  },
  shape: { borderRadius: 10 },
  typography: { fontFamily: tokens.font.sans, button: { textTransform: 'none' } },
  components: {
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          minHeight: 46, borderRadius: 'var(--radius-sm)', background: 'var(--surface)', color: 'var(--ink)',
          font: '400 16px/1.4 var(--font-sans)',
          '& .MuiOutlinedInput-notchedOutline': { top: 0, borderColor: 'var(--line)' },
          '& .MuiOutlinedInput-notchedOutline legend': { display: 'none' },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--ink-muted)' },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--focus)', borderWidth: 2 },
          '&.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--error)', borderWidth: 2 },
          '&.Mui-disabled': { background: 'var(--surface-tint)', color: 'var(--ink-muted)' },
          '&.Mui-disabled .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--line)' },
          // Review mode (disabledAll): read-only, but the value stays in full ink and the field copies on click.
          '.rnc-mui-field.is-review &.Mui-disabled': { color: 'var(--ink)' },
          '.rnc-mui-field.is-review &.Mui-disabled .MuiInputBase-input': { WebkitTextFillColor: 'var(--ink)' },
          '.rnc-mui-field.is-review &.Mui-disabled .MuiInputBase-input::placeholder': { WebkitTextFillColor: 'var(--ink-muted)' },
          '.rnc-mui-field.is-review &:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--action)' },
        },
        input: {
          height: 'auto', padding: '12px 14px', lineHeight: '22px',
          '&::placeholder': { color: 'var(--ink-muted)', opacity: 1 },
          '&.Mui-disabled': { WebkitTextFillColor: 'var(--ink-muted)' },
        },
        multiline: { padding: '12px 14px', '& textarea': { padding: 0 } },
        adornedStart: { paddingLeft: 14 },
        adornedEnd: { paddingRight: 8 },
      },
    },
    MuiInputAdornment: {
      styleOverrides: {
        root: { color: 'var(--ink-muted)', '& .MuiTypography-root': { color: 'var(--ink-muted)', font: '400 16px/1.4 var(--font-sans)' } },
        // Buttons at the end (show password, open calendar): the icon sits 16px from the edge, like the text's 14px inset.
        positionEnd: { marginLeft: 10, '& .MuiIconButton-edgeEnd': { marginRight: 0 } },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          color: 'var(--ink-muted)',
          '&:hover': { color: 'var(--action)', background: 'var(--surface-tint)' },
          '&.Mui-focusVisible': { outline: '2px solid var(--focus)', outlineOffset: 0 },
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          margin: '6px 0 0', font: '400 14px/1.4 var(--font-sans)', color: 'var(--ink-muted)',
          '&.Mui-error': { display: 'flex', gap: 6, alignItems: 'flex-start', fontWeight: 600, color: 'var(--error)', '&::before': errorBadge },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          boxSizing: 'border-box', maxWidth: 350, padding: 14, border: '1px solid var(--line)', borderRadius: 'var(--radius-md)',
          background: 'var(--surface)', boxShadow: 'var(--shadow-3)', font: '400 14px/1.45 var(--font-sans)', color: 'var(--ink-body)',
          '& img, & iframe': { display: 'block', maxWidth: '100%', border: '1px solid var(--line)', borderRadius: 'var(--radius-sm)' },
          '& iframe': { marginTop: 8 },
          '& p': { margin: '6px 0 0', fontSize: 13, color: 'var(--ink-muted)' },
        },
        arrow: { color: 'var(--surface)', fontSize: 18, '&::before': { border: '1px solid var(--line)' } },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': { padding: '5px 9px' },
          '& .MuiOutlinedInput-root .MuiAutocomplete-input': { padding: '7px 5px' },
          '& .MuiAutocomplete-endAdornment .MuiIconButton-root': { color: 'var(--ink-body)' },
        },
        paper: {
          marginTop: 6, border: '1px solid var(--line)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-3)', background: 'var(--surface)',
          // Fades in just under the field instead of appearing at once (rnc-menu-in is in styles.css)
          '@media (prefers-reduced-motion: no-preference)': { animation: 'rnc-menu-in .16s cubic-bezier(.2, .8, .2, 1) both' },
        },
        listbox: {
          padding: 6,
          '& .MuiAutocomplete-option': {
            minHeight: 40, padding: '0 12px', borderRadius: 'var(--radius-sm)', font: '500 15px/1.3 var(--font-sans)', color: 'var(--ink)',
            '&.Mui-focused': { background: 'var(--surface-tint)' },
            '&[aria-selected="true"]': { background: 'var(--lead-soft)', fontWeight: 600 },
            '&[aria-selected="true"].Mui-focused': { background: 'var(--lead-soft)' },
          },
        },
        noOptions: { font: '400 15px/1.3 var(--font-sans)', color: 'var(--ink-muted)' },
      },
    },
    MuiPickersPopper: {
      styleOverrides: { paper: { border: '1px solid var(--line)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-3)' } },
    },
    MuiPickersDay: { styleOverrides: { root: { fontFamily: 'var(--font-sans)' } } },
  },
});

/**
 * Builder 1.5 (Miguel, 2026-11-18): the live Raffle Builder's fields as they are today, read on 2026-11-18. MUI's own look:
 * the label floats on the outline, a 56px field, a 2px light outline, grey text when locked, MUI's red errors, and white
 * tooltip cards that can carry an example image. Its own colours on purpose: it has to look like the app it replaces.
 */
export const rncInputsTheme15 = createTheme({
  palette: { primary: { main: '#1976d2' }, error: { main: '#d32f2f' }, text: { primary: 'rgb(85, 85, 85)' } },
  typography: { fontFamily: 'Roboto, Helvetica, Arial, sans-serif' },
  components: {
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          background: '#ffffff', color: 'rgb(85, 85, 85)',
          '& .MuiOutlinedInput-notchedOutline': { borderWidth: 2, borderColor: 'rgba(0, 0, 0, 0.12)', transition: 'border-color .2s ease' },
          '&:hover:not(.Mui-disabled):not(.Mui-focused):not(.Mui-error) .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0, 0, 0, 0.3)' },
          '&.Mui-disabled .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0, 0, 0, 0.12)' },
        },
      },
    },
    MuiInputLabel: { styleOverrides: { root: { color: 'rgba(104, 104, 104, 0.7)' } } },
    MuiInputAdornment: { styleOverrides: { root: { color: '#888', '& .MuiTypography-root': { color: '#888', fontWeight: 600 } } } },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          boxSizing: 'border-box', maxWidth: 360, padding: 12, border: '1px solid #e4e5e7', borderRadius: 6, background: '#ffffff',
          boxShadow: '0 4px 18px rgba(0, 0, 0, 0.16)', font: '400 13px/1.45 Roboto, Helvetica, Arial, sans-serif', color: '#444',
          '& img': { display: 'block', width: '100%', height: 'auto', marginBottom: 8, borderRadius: 4, border: '1px solid #eee' },
        },
        arrow: { color: '#ffffff', '&::before': { border: '1px solid #e4e5e7' } },
      },
    },
  },
});

/**
 * Dashboard 1.5 (2026-11-19): the live builder dashboard's form fields (Create Setup Form). The label sits above the
 * field (as in the design system's look), a 47px field with a 2px #ccc outline and 8px corners, Roboto text, a grey hint
 * under it, MUI's red "Required". Its own colours on purpose: it has to look like the app it replaces.
 */
const D15_FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';
export const rncInputsThemeDashboard = createTheme({
  palette: { primary: { main: '#0d6efd' }, error: { main: '#d32f2f' }, text: { primary: 'rgba(0, 0, 0, 0.87)' } },
  typography: { fontFamily: 'Roboto, Helvetica, Arial, sans-serif' },
  components: {
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          border: '2px solid #cccccc', borderRadius: 8, background: '#ffffff', transition: 'border-color .15s ease, box-shadow .15s ease',
          '& .MuiOutlinedInput-notchedOutline': { display: 'none' },
          '&.Mui-focused': { boxShadow: '0 0 0 .8px rgba(13, 110, 253, 0.25)' },
          '&.Mui-error': { borderColor: '#dc3545' },
          '&.Mui-disabled': { background: '#e9ecef' },
        },
        input: { padding: '10px 12px', color: 'rgb(85, 85, 85)' },
      },
    },
    MuiAutocomplete: { styleOverrides: { inputRoot: { padding: '0 14px 0 0' }, input: { padding: '10px 62px 10px 10px !important' } } },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          margin: '8px 0 5px', font: `500 12px/12px ${D15_FONT}`, letterSpacing: '.01em', color: 'rgba(33, 37, 41, 0.75)',
          '&.Mui-error': { margin: '4px 0 3px', font: '400 14px/14px Roboto, Helvetica, Arial, sans-serif', letterSpacing: '.47px', color: '#d32f2f' },
        },
      },
    },
  },
});

/** Which inputs look to use: `rnc` (the design system's, default), `1.5` (Builder 1.5, the live builder's form) or
 * `dashboard` (the live builder dashboard's forms: label above, 2px grey outline). */
export type InputsLook = 'rnc' | '1.5' | 'dashboard';
const InputsLookContext = createContext<InputsLook>('rnc');
/** The inputs look in force here (set by the nearest `RncInputsTheme look`). */
export const useInputsLook = () => useContext(InputsLookContext);

/**
 * Wraps the inputs in the design system's MUI theme, so they look the same whatever theme the app uses.
 * `look="1.5"` gives every input inside it Builder 1.5's look (floating labels, the info icon inside the field, grey
 * locked fields that copy on click); inputs inside keep the look of the nearest wrapper.
 */
export function RncInputsTheme({ look, children }: { look?: InputsLook; children: ReactNode }) {
  const inherited = useContext(InputsLookContext);
  const current = look ?? inherited;
  return (
    <InputsLookContext.Provider value={current}>
      <ThemeProvider theme={current === '1.5' ? rncInputsTheme15 : current === 'dashboard' ? rncInputsThemeDashboard : rncInputsTheme}>{children}</ThemeProvider>
    </InputsLookContext.Provider>
  );
}
