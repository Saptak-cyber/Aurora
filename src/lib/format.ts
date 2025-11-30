const formatter = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function formatDate(date: Date | string) {
  const value = typeof date === "string" ? new Date(date) : date;
  return formatter.format(value);
}

