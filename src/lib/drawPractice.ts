export function drawPractice<T extends {id:string;variant_of?:string}>(questions: readonly T[], previous: readonly string[], limit: number, random = Math.random): string[] {
  const shuffle = (items: T[]) => {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  };
  const unique = [...new Map(questions.map(q => [q.id,q])).values()];
  const seen = new Set(previous);
  const spread = (items:T[]) => {
    const used = new Set<string>(), first:T[]=[], rest:T[]=[];
    for (const q of shuffle(items)) {
      const topic=q.variant_of??q.id;
      (used.has(topic)?rest:first).push(q);
      used.add(topic);
    }
    return [...first,...rest];
  };
  return [...spread(unique.filter(q=>!seen.has(q.id))), ...spread(unique.filter(q=>seen.has(q.id)))].slice(0,limit).map(q=>q.id);
}
