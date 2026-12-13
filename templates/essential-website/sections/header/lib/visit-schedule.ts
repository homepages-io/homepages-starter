// The visit form's schedule: half-hour slots from 9 AM to 7 PM, a Monday-first six-week
// month grid, and every day open but Sundays and the past. Dates travel as local YYYY-MM-DD keys.
const FIRST_VISIT_HOUR = 9;
const LAST_VISIT_HOUR = 19;
const VISIT_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function getVisitHours(): string[] {
  return Array.from(
    { length: (LAST_VISIT_HOUR - FIRST_VISIT_HOUR) * 2 + 1 },
    (_, index) => {
      const totalMinutes = FIRST_VISIT_HOUR * 60 + index * 30;
      const hour = Math.floor(totalMinutes / 60);
      const minute = totalMinutes % 60;
      return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    },
  );
}

export function formatVisitTime(time: string): string {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match) return time;

  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return time;

  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  const displayMinute = minute === 0 ? "" : `:${match[2]}`;
  return `${displayHour}${displayMinute} ${period}`;
}

export function formatVisitDate(dateKey: string): string {
  const match = /^\d{4}-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return dateKey;

  const month = VISIT_MONTHS[Number(match[1]) - 1];
  const day = Number(match[2]);
  if (!month || day < 1 || day > 31) return dateKey;

  return `${month}, ${day}`;
}

export function isVisitDateSelectable(date: Date, today: Date): boolean {
  const candidate = startOfLocalDay(date);
  const minimum = startOfLocalDay(today);
  return candidate >= minimum && candidate.getDay() !== 0;
}

export function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function buildCalendarMonth(year: number, month: number): Date[][] {
  const firstDay = new Date(year, month, 1);
  const mondayFirstOffset = (firstDay.getDay() + 6) % 7;
  const calendarStart = new Date(year, month, 1 - mondayFirstOffset);

  return Array.from({ length: 6 }, (_, weekIndex) =>
    Array.from({ length: 7 }, (_, dayIndex) => {
      const offset = weekIndex * 7 + dayIndex;
      return new Date(
        calendarStart.getFullYear(),
        calendarStart.getMonth(),
        calendarStart.getDate() + offset,
      );
    }),
  );
}
