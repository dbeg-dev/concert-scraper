// Roulette (Downtown Brooklyn). Experimental music, new jazz, intermedia, and
// global sounds. The WordPress list view is server-rendered, ten events a page.
const cheerio = require('cheerio');
const { getText, sleep } = require('../lib/http');
const { makeEvent, parseMonthDay } = require('../lib/normalize');

const BASE = 'https://roulette.org/calendar/';
const MAX_PAGES = 5;

// "6:00 pm" -> "18:00"
function to24h(text) {
  const m = String(text).match(/(\d{1,2}):(\d{2})\s*([ap])\.?m/i);
  if (!m) return '';
  let h = parseInt(m[1], 10) % 12;
  if (/p/i.test(m[3])) h += 12;
  return `${String(h).padStart(2, '0')}:${m[2]}`;
}

function parseRoulette(html) {
  const $ = cheerio.load(html);
  const events = [];
  $('.list-events .event').each((_, el) => {
    const a = $(el).find('.event-title a').first();
    const title = a.text().replace(/\s+/g, ' ').trim();
    const when = $(el).find('.event-time').text().trim(); // "Monday, December 21, 2026. 6:00 pm"
    const price = ($(el).find('.event-price').text().match(/\$[\d.]+(?:\s*-\s*\$?[\d.]+)?/) || [''])[0].replace(/\s+/g, '');
    const date = parseMonthDay(when.replace(/^[A-Za-z]+,\s*/, ''));
    if (!title || !date) return;
    events.push(makeEvent({
      title,
      date,
      time: to24h(when),
      venue: 'Roulette',
      genre: /jazz/i.test(title) ? 'Jazz' : 'Other',
      price,
      url: a.attr('href') || BASE,
      source: 'Roulette',
    }));
  });
  return events;
}

async function scrapeRoulette() {
  const all = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const url = page === 1 ? BASE : `${BASE}page/${page}/`;
    let html;
    try { html = await getText(url); } catch (e) { if (page === 1) throw e; break; }
    const batch = parseRoulette(html);
    if (!batch.length) break;
    all.push(...batch);
    await sleep(300);
  }
  return all;
}

module.exports = { scrapeRoulette, parseRoulette, to24h };
