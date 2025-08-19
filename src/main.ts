import './style.css';

// Grab elements
const hourHand   = document.getElementById('hourHand')   as HTMLDivElement;
const minuteHand = document.getElementById('minuteHand') as HTMLDivElement;
const secondHand = document.getElementById('secondHand') as HTMLDivElement;

const digitalTime = document.getElementById('digitalTime') as HTMLDivElement;
const digitalDate = document.getElementById('digitalDate') as HTMLDivElement;

const smoothToggle = document.getElementById('smoothToggle') as HTMLInputElement;
const twentyFourToggle = document.getElementById('twentyFourToggle') as HTMLInputElement;
const themeToggle = document.getElementById('themeToggle') as HTMLButtonElement;

// Local state
let smoothSeconds = true;
let is24h = true;

// Restore preferences from localStorage
(function restorePrefs() {
  const s = localStorage.getItem('clock_smooth');
  const t = localStorage.getItem('clock_24h');
  const theme = localStorage.getItem('clock_theme');

  if (s !== null) { smoothSeconds = s === '1'; smoothToggle.checked = smoothSeconds; }
  if (t !== null) { is24h = t === '1'; twentyFourToggle.checked = is24h; }
  if (theme === 'light') document.documentElement.classList.add('light');
})();

// Format helpers
function pad(n: number) {
  return n.toString().padStart(2, '0');
}

function formatTime(d: Date) {
  let h = d.getHours();
  const m = d.getMinutes();
  const s = d.getSeconds();

  if (!is24h) {
    const twelve = h % 12 || 12;
    const meridiem = h < 12 ? 'AM' : 'PM';
    return `${pad(twelve)}:${pad(m)}:${pad(s)} ${meridiem}`;
  }
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

function formatDate(d: Date) {
  // e.g., Tue, 19 Aug 2025
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

// Animation loop for analog + digital updates
let lastSec = -1;
function tick() {
  const now = new Date();

  // Digital: only update once per second to avoid layout thrash
  const sec = now.getSeconds();
  if (sec !== lastSec) {
    lastSec = sec;
    digitalTime.textContent = formatTime(now);
    digitalDate.textContent = formatDate(now);
  }
  // World clocks data
type Zone = { name: string; tz: string; class: string };

const zones: Zone[] = [
  { name: "USA (New York)", tz: "America/New_York", class: "usa" },
  { name: "Canada (Toronto)", tz: "America/Toronto", class: "canada" },
  { name: "Japan (Tokyo)", tz: "Asia/Tokyo", class: "japan" },
  { name: "Australia (Sydney)", tz: "Australia/Sydney", class: "australia" },
  { name: "Brazil (São Paulo)", tz: "America/Sao_Paulo", class: "brazil" },
];

const worldTimesContainer = document.getElementById("worldTimes") as HTMLDivElement;

// Create elements once
const worldTimeElements: Record<string, HTMLDivElement> = {};
zones.forEach(zone => {
  const div = document.createElement("div");
  div.className = `world-time ${zone.class}`;
  div.innerHTML = `
    <strong>${zone.name}</strong>
    <span id="time-${zone.class}">--:--:--</span>
  `;
  worldTimesContainer.appendChild(div);
  worldTimeElements[zone.class] = div.querySelector(`#time-${zone.class}`) as HTMLDivElement;
});

// Extend tick function
function tick() {
  const now = new Date();

  // Update main digital clock
  const sec = now.getSeconds();
  if (sec !== lastSec) {
    lastSec = sec;
    digitalTime.textContent = formatTime(now);
    digitalDate.textContent = formatDate(now);

    // Update world times
    zones.forEach(zone => {
      const zNow = new Date().toLocaleTimeString("en-US", {
        timeZone: zone.tz,
        hour12: !is24h,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      worldTimeElements[zone.class].textContent = zNow;
    });
  }

  // Analog stays the same ↓
  const ms = now.getMilliseconds();
  const seconds = smoothSeconds ? sec + ms / 1000 : sec;
  const minutes = now.getMinutes() + seconds / 60;
  const hours = (now.getHours() % 12) + minutes / 60;

  const secDeg = seconds * 6;
  const minDeg = minutes * 6;
  const hourDeg = hours * 30;

  secondHand.style.transform = `translate(-50%, -100%) rotate(${secDeg}deg)`;
  minuteHand.style.transform = `translate(-50%, -100%) rotate(${minDeg}deg)`;
  hourHand.style.transform = `translate(-50%, -100%) rotate(${hourDeg}deg)`;

  requestAnimationFrame(tick);
}


  // Analog: compute precise angles
  const ms = now.getMilliseconds();
  const seconds = smoothSeconds ? sec + ms / 1000 : sec;
  const minutes = now.getMinutes() + seconds / 60;
  const hours = (now.getHours() % 12) + minutes / 60;

  const secDeg = seconds * 6;         // 360/60
  const minDeg = minutes * 6;         // 360/60
  const hourDeg = hours * 30;         // 360/12

  // Apply transforms
  secondHand.style.transform = `translate(-50%, -100%) rotate(${secDeg}deg)`;
  minuteHand.style.transform = `translate(-50%, -100%) rotate(${minDeg}deg)`;
  hourHand.style.transform   = `translate(-50%, -100%) rotate(${hourDeg}deg)`;

  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// Controls
smoothToggle.addEventListener('change', () => {
  smoothSeconds = smoothToggle.checked;
  localStorage.setItem('clock_smooth', smoothSeconds ? '1' : '0');
});

twentyFourToggle.addEventListener('change', () => {
  is24h = twentyFourToggle.checked;
  localStorage.setItem('clock_24h', is24h ? '1' : '0');
  // update immediately
  digitalTime.textContent = formatTime(new Date());
});

themeToggle.addEventListener('click', () => {
  document.documentElement.classList.toggle('light');
  const isLight = document.documentElement.classList.contains('light');
  localStorage.setItem('clock_theme', isLight ? 'light' : 'dark');
});
