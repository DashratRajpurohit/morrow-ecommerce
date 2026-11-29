export function getRevenueRanges(now = new Date()) {
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);
  const startOfWeek = new Date(startOfToday);
  const day = startOfWeek.getDay();
  startOfWeek.setDate(startOfWeek.getDate() - (day === 0 ? 6 : day - 1));
  const startOfLastWeek = new Date(startOfWeek);
  startOfLastWeek.setDate(startOfLastWeek.getDate() - 7);
  return {
    today: { start: startOfToday, end: now },
    yesterday: { start: startOfYesterday, end: startOfToday },
    thisWeek: { start: startOfWeek, end: now },
    lastWeek: { start: startOfLastWeek, end: startOfWeek },
  };
}
