export function getTimeGreetingHiragana(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 4 && hour < 11) return 'おはよう！';
  if (hour >= 11 && hour < 18) return 'こんにちは！';
  return 'こんばんは！';
}
