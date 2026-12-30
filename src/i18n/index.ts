import type { Lang } from '@/types';
import { dictionary, type Dict } from './dictionary';

export function getDict(lang: Lang): Dict {
  return lang === 'hi' ? dictionary.hi : dictionary.en;
}

export function interpolate(
  template: string,
  values: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    values[key] !== undefined ? String(values[key]) : `{${key}}`
  );
}

export { dictionary, type Dict };
