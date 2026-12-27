export function isSabbathLocked(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  const day = value("weekday");
  const minutes = Number(value("hour")) * 60 + Number(value("minute"));
  return (day === "Fri" && minutes >= 1080) || (day === "Sat" && minutes <= 1079);
}
