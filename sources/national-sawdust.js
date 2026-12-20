// National Sawdust (Williamsburg). New classical, chamber opera, global and
// genre-crossing work. The performances page is server-rendered Webflow; each
// event appears twice (grid and list view), so rows are deduped by link.
const cheerio = require('cheerio');
const { getText } = require('../lib/http');
const { makeEvent, mapGenre, parseMonthDay } = require('../lib/normalize');
const { to24h } = require('./roulette');

const SITE = 'https://www.nationalsawdust.org';

function parseNationalSawdust(html) {
  const $ = cheerio.load(html);
  const seen = new Set();
  const events = [];
  $('a[href^="/event/"]').each((_, el) => {
    const href = $(el).attr('href');
    const title = $(el).find('.title_grid').first().text().replace(/\s+/g, ' ').trim();
    const when = $(el).find('.category-title-date').first().text().trim(); // "January 11, 2027 7:30 PM"
    if (!title || seen.has(href)) return;
    const date = parseMonthDay(when);
    if (!date) return;
    seen.add(href);
    const desc = $(el).find('.events-description').first().text();
    events.push(makeEvent({
      title,
      date,
      time: to24h(when),
      venue: 'National Sawdust',
      genre: mapGenre(title, desc),
      url: SITE + href,
      source: 'National Sawdust',
    }));
  });
  return events;
}

async function scrapeNationalSawdust() {
  return parseNationalSawdust(await getText(`${SITE}/performances`));
}

module.exports = { scrapeNationalSawdust, parseNationalSawdust };
