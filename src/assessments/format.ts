/** Arabic counts: 1 and 2 are words, 3–10 take the plural, 11+ the singular. */
function counted(n: number, one: string, two: string, few: string, many: string): string {
  if (n === 1) return one
  if (n === 2) return two
  const tail = n % 100
  return `${n} ${tail >= 3 && tail <= 10 ? few : many}`
}

export const countLabel = (n: number) => counted(n, 'سؤال واحد', 'سؤالان', 'أسئلة', 'سؤالًا')
export const minutesLabel = (n: number) => counted(n, 'دقيقة واحدة', 'دقيقتان', 'دقائق', 'دقيقة')
