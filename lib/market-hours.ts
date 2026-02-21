/**
 * US Stock Market Hours (NYSE/NASDAQ)
 * Eastern Time: Mon–Fri 9:30 AM – 4:00 PM
 * Weekends and US market holidays are closed.
 */

export function isUSMarketOpen(): boolean {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  });
  const parts = fmt.formatToParts(now);
  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "";
  const hour = parseInt(parts.find((p) => p.type === "hour")?.value ?? "0", 10);
  const minute = parseInt(parts.find((p) => p.type === "minute")?.value ?? "0", 10);

  const dayNum = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekday);
  if (dayNum === 0 || dayNum === 6) return false; // weekend

  const minutesSinceMidnight = hour * 60 + minute;
  const openMinutes = 9 * 60 + 30; // 9:30 AM ET
  const closeMinutes = 16 * 60; // 4:00 PM ET

  return minutesSinceMidnight >= openMinutes && minutesSinceMidnight < closeMinutes;
}
