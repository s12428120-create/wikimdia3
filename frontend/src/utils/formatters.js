

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
  timeZoneName: "short",
});

const countFormatter = new Intl.NumberFormat("en-US");

export function formatDateTime(timestamp) {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "Unknown time";
  return dateTimeFormatter.format(date);
}

export function formatCount(value) {
  return countFormatter.format(Number(value) || 0);
}