// Elsewhere (Bushwick). Indie, synth, dance and club nights. The calendar page
// embeds its event list in __NEXT_DATA__, with artists, room, price and a genre
// line in each description.
const { getText, sleep } = require('../lib/http');
const { makeEvent, mapGenre } = require('../lib/normalize');

const BASE = 'https://www.elsewhere.club/events';
const MAX_PAGES = 4;

// UTC timestamp -> New York date and time.
function nyParts(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: '', time: '' };
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const p = Object.fromEntries(f.formatToParts(d).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}

function parseElsewhere(html) {
  const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!m) throw new Error('no __NEXT_DATA__');
  const data = JSON.parse(m[1]).props?.pageProps?.initialEventData || {};
  const events = (data.events || []).filter((e) => e.status === 'visible' && e.type !== 'private');
  const out = events.map((e) => {
    const { date, time } = nyParts(e.door_time || e.start_date);
    const genreLine = (String(e.description || '').match(/Genre:\s*([^|•]+)/i) || [, ''])[1].trim();
    const room = (e.venues || [])[0];
    const cents = e.representative_ticket_price;
    return makeEvent({
      title: e.name,
      artist: (e.artists || [])[0] || e.name,
      date,
      time,
      venue: room ? `Elsewhere (${room})` : 'Elsewhere',
      genre: mapGenre(genreLine),
      price: cents ? `$${Math.round(cents / 100)}` : '',
      url: e.ticket_url || `https://www.elsewhere.club/events/${e.slug}`,
      source: 'Elsewhere',
      status: e.sold_out ? 'sold-out' : 'onsale',
    });
  });
  return { events: out, hasNextPage: !!data.hasNextPage };
}

async function scrapeElsewhere() {
  const all = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { events, hasNextPage } = parseElsewhere(await getText(page === 1 ? BASE : `${BASE}?page=${page}`));
    all.push(...events);
    if (!hasNextPage) break;
    await sleep(300);
  }
  return all;
}

module.exports = { scrapeElsewhere, parseElsewhere };
