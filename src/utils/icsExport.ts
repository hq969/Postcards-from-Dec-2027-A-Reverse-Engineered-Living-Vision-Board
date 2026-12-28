import type { VisionBoard } from '../../shared/types';

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function formatUtcDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function makeAllDayEvent(
  uid: string,
  dateStr: string,
  nextDateStr: string,
  summary: string,
  description: string
): string {
  return [
    'BEGIN:VEVENT',
    `UID:${uid}@postcards2027.app`,
    `DTSTAMP:${formatUtcDate(new Date())}`,
    `DTSTART;VALUE=DATE:${dateStr}`,
    `DTEND;VALUE=DATE:${nextDateStr}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    'END:VEVENT',
  ].join('\r\n');
}

export function downloadBoardIcs(board: VisionBoard): void {
  const events: string[] = [
    makeAllDayEvent(
      `${board.id}-kickoff`,
      '20270104',
      '20270105',
      `2027 Kickoff: ${board.title}`,
      `Weekly budget: ${board.weeklyHours} hrs/wk.\nFirst-week actions:\n${board.pillars
        .map((p) => `- ${p.label}: ${p.firstWeekAction}`)
        .join('\n')}`
    ),
    makeAllDayEvent(
      `${board.id}-q1-review`,
      '20270328',
      '20270329',
      `Q1 Check-in: ${board.quarters[0].seasonTitle}`,
      `Milestones:\n${board.quarters[0].milestones.map((m) => `- ${m}`).join('\n')}\nWatch: ${board.quarters[0].riskWatch}`
    ),
    makeAllDayEvent(
      `${board.id}-q2-review`,
      '20270627',
      '20270628',
      `Mid-Year Review: ${board.quarters[1].seasonTitle}`,
      `Milestones:\n${board.quarters[1].milestones.map((m) => `- ${m}`).join('\n')}\nWatch: ${board.quarters[1].riskWatch}`
    ),
    makeAllDayEvent(
      `${board.id}-q3-review`,
      '20270926',
      '20270927',
      `Q3 Check-in: ${board.quarters[2].seasonTitle}`,
      `Milestones:\n${board.quarters[2].milestones.map((m) => `- ${m}`).join('\n')}\nWatch: ${board.quarters[2].riskWatch}`
    ),
    makeAllDayEvent(
      `${board.id}-dec31`,
      '20271231',
      '20280101',
      `Open Your Postcard: ${board.title}`,
      `Re-read your letter written from Dec 31, 2027:\n"${board.postcardGreeting}"\n\nDream: ${board.boldDream}`
    ),
  ];

  // Add recurring Sunday 30-min check-in for Q1
  events.push(
    [
      'BEGIN:VEVENT',
      `UID:${board.id}-sunday-ritual@postcards2027.app`,
      `DTSTAMP:${formatUtcDate(new Date())}`,
      'DTSTART:20270110T110000Z',
      'DTEND:20270110T113000Z',
      'RRULE:FREQ=WEEKLY;COUNT=12;BYDAY=SU',
      `SUMMARY:${escapeIcsText(`2027 Sunday Check-In (${board.weeklyHours} hrs/wk)`)}`,
      `DESCRIPTION:${escapeIcsText(`Protect your Anti-Goals:\n${board.antiGoals.map((a) => `- ${a.statement}`).join('\n')}`)}`,
      'END:VEVENT',
    ].join('\r\n')
  );

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Postcards from Dec 2027//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = board.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || '2027-vision';
  link.href = url;
  link.download = `${safeName}-2027-milestones.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
