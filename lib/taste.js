// Who the calendar is for. Edit these lines in plain English; the research step
// rates every show against them, so changes take effect as shows are re-rated
// (bump TASTE_VERSION to re-rate everything on the next run).
const TASTE_VERSION = 1;

const PEOPLE = {
  dory: {
    name: 'Dory',
    likes: 'Opera, classical, chamber music, jazz and folk, all very much. Also world music and some pop. Favorites: garage rock and Bowie. Drawn to anything a little daring or avant-garde. Some dance music, especially synth-driven and gritty. Loves underground and up-and-coming acts, not just big names.',
  },
  michael: {
    name: 'Michael',
    likes: 'Opera, classical, chamber music, jazz, and folk and other pure-form, mostly acoustic music. Less interested in loud rock, club nights, and pop.',
  },
};

// The style tags the dashboard filters on. The model picks up to three per show.
const STYLE_TAGS = [
  'opera', 'classical', 'chamber', 'new music', 'jazz', 'folk', 'world',
  'avant-garde', 'garage rock', 'punk', 'indie', 'synth', 'electronic', 'dance',
  'pop', 'singer-songwriter', 'hip-hop', 'r&b', 'country', 'metal',
];

function tasteBlock() {
  return `Who this is for, two people who often go together:
- ${PEOPLE.dory.name}: ${PEOPLE.dory.likes}
- ${PEOPLE.michael.name}: ${PEOPLE.michael.likes}`;
}

const FIT_SPEC = `- dory_fit: how much ${PEOPLE.dory.name} would want to go (1 not her thing, 3 maybe, 5 exactly her taste)
- michael_fit: how much ${PEOPLE.michael.name} would want to go (same scale)
  Rate fit on the music itself, not on fame: a sharp up-and-coming garage band can be a 5 for ${PEOPLE.dory.name}; a famous pop star she doesn't care for is a 2. A gritty club night is low for ${PEOPLE.michael.name}; a string quartet or a folk singer is high for both.
- tags: up to three style tags, comma separated, chosen from: ${STYLE_TAGS.join(', ')}`;

function clampFit(n) {
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? Math.min(5, Math.max(1, v)) : 3;
}

function cleanTags(s) {
  const allowed = new Set(STYLE_TAGS);
  return String(s || '').toLowerCase().split(',').map((t) => t.trim()).filter((t) => allowed.has(t)).slice(0, 3).join(', ');
}

// 0-100. Half how good the show is, half how much it suits you.
// mode: 'us' (both of you), 'dory', or 'michael'.
function forScore(quality, doryFit, michaelFit, mode = 'us') {
  const d = Number(doryFit) || 0;
  const m = Number(michaelFit) || 0;
  if (!d || !m) return Number(quality) || 0;
  // "Us" leans on the person who likes it less, so a pick works for both.
  const fit = mode === 'dory' ? d : mode === 'michael' ? m : 0.4 * Math.max(d, m) + 0.6 * Math.min(d, m);
  const fitPct = ((fit - 1) / 4) * 100;
  return Math.round(0.5 * (Number(quality) || 0) + 0.5 * fitPct);
}

module.exports = { TASTE_VERSION, PEOPLE, STYLE_TAGS, tasteBlock, FIT_SPEC, clampFit, cleanTags, forScore };
