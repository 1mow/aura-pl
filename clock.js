(() => {
  const clock = document.getElementById('warsaw-time');
  const status = document.getElementById('opening-status');
  const detail = document.getElementById('status-detail');
  const dot = document.getElementById('status-dot');

  const warsawClock = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Warsaw',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const weekdayHours = { opens: 10, closes: 20 };
  const saturdayHours = { opens: 9, closes: 17 };
  const hoursByDay = {
    Mon: weekdayHours,
    Tue: weekdayHours,
    Wed: weekdayHours,
    Thu: weekdayHours,
    Fri: weekdayHours,
    Sat: saturdayHours,
  };
  const formatHour = (hour) => `${String(hour).padStart(2, '0')}:00`;

  function updateClock() {
    const parts = Object.fromEntries(
      warsawClock.formatToParts(new Date()).map(({ type, value }) => [type, value])
    );
    const time = `${parts.hour}:${parts.minute}:${parts.second}`;
    if (clock.textContent !== time) {
      clock.textContent = time;
      clock.setAttribute('datetime', time);
    }

    const hours = hoursByDay[parts.weekday];
    const hour = Number(parts.hour);
    const isOpen = hours && hour >= hours.opens && hour < hours.closes;
    const state = isOpen ? 'open' : 'closed';

    const label = isOpen ? 'Otwarte' : 'Zamknięte';
    if (status.dataset.state !== state) status.dataset.state = state;
    if (dot && dot.dataset.state !== state) dot.dataset.state = state;
    if (status.textContent !== label) status.textContent = label;

    let message;
    if (isOpen) {
      message = `Dziś do ${formatHour(hours.closes)}`;
    } else if (hours && hour < hours.opens) {
      message = `Dziś od ${formatHour(hours.opens)}`;
    } else if (parts.weekday === 'Sat') {
      message = `W poniedziałek od ${formatHour(weekdayHours.opens)}`;
    } else {
      const nextHours = parts.weekday === 'Fri' ? saturdayHours : weekdayHours;
      message = `Jutro od ${formatHour(nextHours.opens)}`;
    }

    if (detail.textContent !== message) detail.textContent = message;
  }

  let timer;

  function tick() {
    window.clearTimeout(timer);
    updateClock();
    if (!document.hidden) {
      const nextSecond = 1000 - (Date.now() % 1000);
      timer = window.setTimeout(tick, nextSecond);
    }
  }

  tick();
  document.addEventListener('visibilitychange', tick);
  window.addEventListener('pageshow', tick);
})();
