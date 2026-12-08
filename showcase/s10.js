// S10: Submittal slate sample, rebuilt 2026-12-08 to the founder's slate format of record
// (the Hillmeade hiring-event slate, as specified in the TwoMorrows Client Portal ATS spec):
// headline, snapshot row, experience highlights, credentials checklist (verified / pending /
// missing), part-time availability grid, recruiter's note, screening answers, admin-only strip,
// one-tap replies. Pattern only: the candidate, the community and every figure are invented.
// The same slate content stands statically in examples/slate.html. No storage, no network.
// "Your call" buttons are inert. Nothing animates.

const SLATE = {
  caption: 'An example of what TwoMorrows HR could do for a business.',
  mock: 'SAMPLE / MOCK DATA',
  code: 'MT-01',
  name: 'Marcus T.',
  headline: 'Maintenance Technician · 6 years · Virginia Beach, VA',
  submittedFor: 'Submitted for: Part-Time Maintenance Technician',
  community: 'Bayview Landing Apartments (fictional community) · Sample req PT-114',
  snapshot: [
    ['Certification', 'EPA 608 Universal · exp Mar 2027'],
    ['Experience', '6 years, apartment maintenance'],
    ['Most recent', 'Maintenance tech, 240-unit community'],
    ['Earliest start', 'Two weeks from offer · notice given'],
  ],
  highlights: [
    'Closes 25 or more work orders a week: plumbing, electrical, appliance swaps and drywall, with same-day response on emergencies.',
    'Turns a vacant unit in about 3 days: paint, punch list, and the final walk with the leasing team.',
    'HVAC troubleshooting and repair, EPA 608 Universal: recovers, evacuates and recharges to spec.',
    'Four years in a weekend on-call rotation: first call for leaks, lockouts and no-heat calls.',
  ],
  credentials: [
    ['EPA 608 Universal', 'Verified', 'Card current · expires Mar 2027'],
    ["Driver's license", 'Verified', 'VA license · clean record confirmed'],
    ['Background check', 'Pending', 'Submitted Dec 2 · result expected this week'],
    ['Drug screen', 'Missing', 'Not yet scheduled · can complete within 48 hours of an offer'],
    ['OSHA 10, General Industry', 'Verified', 'Completed 2024'],
  ],
  availability: {
    period: 'Part-time availability · standing weekly pattern, effective the week of Jan 5',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    rows: [
      ['Day · 7a to 3p', [1, 1, 1, 0, 1, 1, 0]],
      ['Evening · 3p to 11p', [1, 0, 1, 0, 1, 0, 0]],
    ],
    note: 'Weekend on-call: available Saturday and Sunday.',
  },
  note: 'Marcus works like a full-timer on part-time hours: six years in apartment maintenance, fast turns, and his last supervisor kept him on the emergency call list after he stepped down to part-time. Two watch-outs, stated plainly: he is not available Thursdays, and the background check is still out. Everything else on this slate is verified.',
  recruiter: 'U. Morrow · Recruiter, TwoMorrows HR',
  screening: [
    ['Are you EPA 608 certified?', 'Yes, Universal. My card is current through March 2027.'],
    ['Can you cover evening shifts?', 'Yes. Monday, Wednesday and Friday evenings are best for me.'],
    ['Do you have your own hand tools?', 'Yes, a full set. The community supplies power tools and the cart.'],
    ['Reliable transportation?', 'Yes, my own truck, insured. I live about 15 minutes from the community.'],
  ],
  admin: 'Admin copy only, never on the client slate: phone · email · pay expectation · internal notes · source.',
  calls: ['Love them', 'Like them', 'Not a fit', 'Feedback'],
  callIdle: 'Sample only. Nothing is sent.',
};

const PAGE = 'examples/slate.html';
let offs = [];

function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const k in props || {}) if (props[k] != null) (k === 'text' ? (e.textContent = props[k]) : e.setAttribute(k, props[k]));
  kids.flat(Infinity).forEach((c) => c != null && c !== false && e.append(c));
  return e;
}

const blk = (id, title, ...kids) => h('section', { class: 'sl-blk', 'aria-labelledby': id }, h('h5', { id, text: title }), kids);
const statusClass = (s) => 'sl-st sl-' + s.toLowerCase();

export function mount(host) {
  unmount();
  const D = SLATE;
  const note = h('p', { class: 'sl-say', role: 'status', 'aria-live': 'polite', text: D.callIdle });
  const calls = D.calls.map((c) => {
    const b = h('button', { type: 'button', class: 'sl-btn', text: c });
    const on = () => { note.textContent = `Sample: would send '${D.code} - ${c}'`; };
    b.addEventListener('click', on);
    offs.push(() => b.removeEventListener('click', on));
    return b;
  });
  host.textContent = '';
  host.append(h('div', { class: 'sl' },
    h('div', { class: 'sl-cap' }, h('span', { text: D.caption }), h('span', { class: 'sl-mock', text: D.mock })),
    h('header', { class: 'sl-mast' },
      h('p', { class: 'sl-k', text: `Candidate slate · ${D.code}` }),
      h('h4', { text: D.name }),
      h('p', { class: 'sl-head', text: D.headline }),
      h('p', { class: 'sl-sub' }, h('b', { text: D.submittedFor }), ` · ${D.community}`)),
    blk('sl-snap', 'Snapshot', h('dl', { class: 'sl-snap-grid' }, D.snapshot.map((f) => h('div', null, h('dt', { text: f[0] }), h('dd', { text: f[1] }))))),
    blk('sl-exp', 'Experience highlights', h('ul', { class: 'sl-hl' }, D.highlights.map((t) => h('li', { text: t })))),
    blk('sl-cred', 'Credentials checklist', h('ul', { class: 'sl-cred' }, D.credentials.map((c) =>
      h('li', null, h('span', { class: 'sl-cn', text: c[0] }), h('span', { class: statusClass(c[1]), text: c[1] }), h('span', { class: 'sl-cd', text: c[2] }))))),
    blk('sl-av', 'Availability', h('p', { class: 'sl-period', text: D.availability.period }),
      h('table', { class: 'sl-grid' },
        h('thead', null, h('tr', null, h('th', { text: 'Shift' }), D.availability.days.map((d) => h('th', { text: d })))),
        h('tbody', null, D.availability.rows.map((r) => h('tr', null, h('th', { text: r[0] }),
          r[1].map((v) => h('td', { class: v ? 'sl-y' : 'sl-n', text: v ? '✓' : '—' })))))),
      h('p', { class: 'sl-avnote', text: D.availability.note })),
    blk('sl-note', "Recruiter's note", h('p', { text: D.note }), h('p', { class: 'sl-rec', text: D.recruiter })),
    blk('sl-scr', 'Screening answers', h('dl', { class: 'sl-qa' }, D.screening.map((q) => h('div', null, h('dt', { text: q[0] }), h('dd', { text: q[1] }))))),
    h('p', { class: 'sl-admin', text: D.admin }),
    blk('sl-call', 'Your call', h('div', { class: 'sl-call', role: 'group', 'aria-labelledby': 'sl-call' }, calls), note),
    h('p', null, h('a', { class: 'textlink', href: PAGE, text: 'Open the full page to print or save as PDF' }))));
}

export function unmount() {
  offs.forEach((f) => f());
  offs = [];
}
