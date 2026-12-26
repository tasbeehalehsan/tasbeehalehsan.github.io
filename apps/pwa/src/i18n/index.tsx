import { createContext, useContext } from 'react';
import type { LangId } from '@misbaha/core';
import { LANGS, STRINGS } from './strings';

export type TFn = (key: string) => string;

export function makeT(lang: LangId): TFn {
  return (key) => STRINGS[lang][key] ?? STRINGS.en[key] ?? key;
}
export const dirOf = (lang: LangId) => LANGS.find((l) => l.id === lang)?.dir ?? 'ltr';

/** Digits in the user's language (Arabic-Indic for ar, Extended Arabic-Indic for ur). */
export function fmtNum(n: number, lang: LangId): string {
  const loc = lang === 'ar' ? 'ar-u-nu-arab' : lang === 'ur' ? 'ur-u-nu-arabext' : 'en';
  return new Intl.NumberFormat(loc).format(n);
}

/** Like fmtNum but with no thousands separator (years, ids). */
export function fmtPlain(n: number, lang: LangId): string {
  const loc = lang === 'ar' ? 'ar-u-nu-arab' : lang === 'ur' ? 'ur-u-nu-arabext' : 'en';
  return new Intl.NumberFormat(loc, { useGrouping: false }).format(n);
}

export const I18nContext = createContext<{ t: TFn; lang: LangId; n: (x: number) => string }>({
  t: makeT('en'), lang: 'en', n: (x) => String(x),
});
export const useI18n = () => useContext(I18nContext);
