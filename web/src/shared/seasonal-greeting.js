// A seasonal greeting is shown once: the first time pi-web is opened inside its
// date window. The server remembers that it was shown, so it does not replay in
// another browser or on another device.

export const GREETINGS_ENABLED_KEY = 'pi-web:v1:greetings:enabled';
export const GREETING_SEEN_KEY = 'pi-web:v1:greetings:seen';

// month is 1-12. An occasion may span several days but not a year boundary.
const OCCASIONS = [{ name: 'new-year', month: 1, firstDay: 1, lastDay: 3 }];

/** The greeting whose window contains `now` (the viewer's own clock), or null. */
export function greetingFor(now) {
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const occasion = OCCASIONS.find(
    (o) => o.month === month && day >= o.firstDay && day <= o.lastDay,
  );
  if (!occasion) return null;
  const year = now.getFullYear();
  return { name: occasion.name, year, id: `${occasion.name}-${year}` };
}

/** The greeting to show now, or null when it is off, out of season or seen. */
export function pendingGreeting(settings, now) {
  if (!settings || settings[GREETINGS_ENABLED_KEY] === 'false') return null;
  const greeting = greetingFor(now);
  if (!greeting || settings[GREETING_SEEN_KEY] === greeting.id) return null;
  return greeting;
}
