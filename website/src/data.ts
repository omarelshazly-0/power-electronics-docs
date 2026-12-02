import source from '../../knowledge/specifications.json';
type Spec = (typeof source.specifications)[number];
export function specEntry(name: string): Spec { const item = source.specifications.find(x => x.name === name); if (!item) throw new Error(`Missing canonical specification: ${name}`); return item; }
export function spec(name: string): string { const item = specEntry(name); return `${Array.isArray(item.value) ? item.value.join('–') : item.value} ${item.unit}`; }
