/* global React, ReactDOM, RETREAT_ROOMS, WAITLIST_ID, money, roomOptions,
   availabilityOf, AVAILABILITY_LABELS, validateRegistration, firstError,
   ASSET_V, REFUND_POLICY, dateLine, nextOpenRetreat, otherUpcomingRetreats,
   DEPOSIT_CENTS */
const { useState, useEffect, useRef } = React;

// The retreat the page leads with, and any later ones to list beneath it. Both
// come from retreat-dates.js, which is the only file to edit when dates change.
// `LEAD` is null when nothing upcoming is still open — every use must cope.
const LEAD = nextOpenRetreat();
const OTHER_DATES = otherUpcomingRetreats();

// Whether the site can take card payments yet. Defaults to false and only turns
// on if the server says so, so static hosting or a failed call errs towards
// "cannot take money" rather than promising a checkout that isn't there.
/* Live room availability. Starts as null, meaning "not known yet", and the
 * page falls back to the static map in rooms.js until the answer arrives or if
 * the request fails. A wrong label here can never become a wrong booking: the
 * server checks capacity again when the form is submitted. */
const useAvailability = () => {
  const [av, setAv] = useState(null);
  useEffect(() => {
    fetch("/api/availability")
      .then(r => (r.ok ? r.json() : null))
      .then(d => setAv(d && d.rooms ? d : null))
      .catch(() => setAv(null));
  }, []);
  return av;
};

const usePaymentsEnabled = () => {
  const [on, setOn] = useState(false);
  useEffect(() => {
    fetch("/api/config")
      .then(r => (r.ok ? r.json() : null))
      .then(d => setOn(Boolean(d && d.paymentsEnabled)))
      .catch(() => setOn(false));
  }, []);
  return on;
};

const IMG = "assets/retreat/web/";
const HOUSE = "assets/retreat/house/";

// The address guests reply to. Christy lost access to the old one in
// November 2026; it lives here so there is a single place to change it.
const CONTACT_EMAIL = "marvelinvestmentsllc@gmail.com";

// Every image URL carries the asset version, so replacing a photo under the same
// filename always reaches the browser. It also sidesteps a stale 404 cached from
// before a file existed, since the versioned URL has never been requested.
const v = path => `${path}?v=${ASSET_V}`;

// ── Content ───────────────────────────────────────────────────────────────────
const PILLARS = [
  ["01", "Rest and reflection", "Unhurried hours by the lake, quiet space to think, and permission to stop carrying everything for a weekend."],
  ["02", "Meaningful connection", "A small group of women in a safe, encouraging environment, where conversation stays real and no one gets lost in a crowd."],
  ["03", "Practical personal growth", "Teaching and coaching that turns reflection into a plan you can actually use when you get home."],
];

const WHO = [
  ["Has spent years taking care of everyone else",
   "Feels tired, overwhelmed, or stuck in survival mode",
   "Is moving through a transition or considering a new direction"],
  ["Wants a practical plan for her next chapter",
   "Needs permission to rest, reflect, and begin again"],
];

const TAKEAWAYS = [
  ["Seen, heard, and supported",
   "Clearer about the beliefs and fears holding you back"],
  ["Rested, recharged, and hopeful",
   "Equipped with a practical 90-day action plan"],
];

const DAYS = [
  {
    photo: "real-dock.jpg", alt: "The boardwalk and dock on Lake Hamilton",
    label: "FRIDAY", title: "Seen, Safe, and Connected",
    items: [
      "Arrival, welcome gifts and settling in",
      "Welcome dinner and introductions",
      "Opening teaching, then a lakefront bonfire",
    ],
  },
  {
    photo: "real-swing.jpg", alt: "Canopy swing on the lawn, looking across the lake",
    label: "SATURDAY", title: "Healing Little Me and Reclaiming Your Power",
    items: [
      "Little Me and inner-child work",
      "Boundaries, self-trust and life design",
      "Lake time, dinner and an evening by the fire",
    ],
  },
  {
    dir: HOUSE, photo: "dining-room.webp", alt: "Round dining table set for six beneath a ring of pendant lights",
    label: "SUNDAY", title: "Designing What Comes Next",
    items: [
      "Closing teaching and reflection",
      "Your practical 90 day plan",
      "Massage, optional lake time, and farewells",
    ],
    note: "The weekend flows in this order; exact times are shared with registered guests once the final agenda is set. Lake and bonfire plans are weather permitting.",
  },
];

const INCLUDED = [
  "Two nights of lakefront accommodations",
  "All retreat teaching and coaching sessions",
  "Meals and refreshments throughout",
  "Retreat workbook and a signed copy of Christy's book",
  "A thoughtfully curated Be Your Own Superhero\u2122 welcome package",
  "Lake access, planned activities and bonfire gatherings",
  "Sunday massage experience",
  "A practical 90-day action plan",
];

// Rooms, prices and the select labels all come from rooms.js, which the server
// prices against — so a card and its option can never quote different figures.
const HOUSES = [...new Set(RETREAT_ROOMS.map(r => r.house))].map(house => ({
  name: house,
  tag: RETREAT_ROOMS.find(r => r.house === house).houseTag,
  rooms: RETREAT_ROOMS.filter(r => r.house === house),
}));

const ROOM_OPTIONS = roomOptions();


/* [dir, file, alt, caption]. The property's own photographs come first — the
 * lead tile spans 2x2 — and the stock lake set trails behind as filler. Alt
 * text describes what is in the frame; the caption underneath is the mood line,
 * so the two are deliberately not the same words. */
const GALLERY = [
  [HOUSE, "great-room.webp", "The great room with THE MARVEL LAKE HOUSE spelled out above the sofas, a pool table, a giant Connect Four and the kitchen beyond", "The great room"],
  [HOUSE, "exterior-night.webp", "The lake house lit by string lights at night, with a fire pit and loungers on the patio", "Evenings on the patio"],
  [HOUSE, "porch-lake-view.webp", "View from the screened porch across the lawn to mist rising off the lake", "Mornings on the porch"],
  [HOUSE, "living-room.webp", "Open-plan living room with MARVEL LAKE HOUSE lettering above the windows", "The gathering room"],
  [HOUSE, "dining-room.webp", "Round dining table set for six beneath a ring of pendant lights", "Where we eat together"],
  [HOUSE, "game-room.webp", "Games room with a pool table, electric fireplace and open kitchen beyond", "The games room"],
  [IMG, "real-firepit.jpg", "Adirondack chairs around the fire pit at sunset", "Bonfire at sundown"],
  [IMG, "real-dock.jpg", "The boardwalk and dock on the lake", "The boardwalk"],
  [HOUSE, "bikes-lakeside.webp", "Two bicycles on the lawn above the lake on a clear summer day", "Bikes by the water"],
];

/* Kept to the questions that decide whether someone books. Meals,
 * dietary needs, how demanding the activities are, the exact address,
 * photography and arrival times are all answered in the email a guest
 * gets once she has registered, where they are actually useful. */
const FAQS = [
  ["May I attend by myself?", "Yes. Most guests come on their own. The weekend is built to make that comfortable — introductions on Friday, a small group, and a setting where you are not left to figure anything out alone."],
  ["What is included in my registration?", "Two nights of lakefront accommodations, all teaching and coaching sessions, the retreat workbook, a signed copy of Christy's book, a curated welcome package, meals and refreshments during the retreat, lake access and planned activities, bonfire gatherings, a Sunday massage experience, an optional boat experience, and your 90-day action plan."],
  ["How are roommates assigned?", "You choose your room or bed at registration. If you are coming with someone, name her on the form and you will be placed together. Shared rooms show how many women may occupy them."],
  ["What is the cancellation policy?", "Measured from the first day of the retreat: 90 or more days before, a full refund. 60 or more days before, a 50% refund. 30 or more days before, no refund, but your payment can be credited toward a future retreat. Fewer than 30 days before, no refund or credit. If we cancel the retreat, you receive a full refund. To cancel, email Christy at " + CONTACT_EMAIL + " with your name and which room you booked. Your refund goes back to the card you paid with, and the date we receive your email is the date the policy is measured from."],
  ["When is the remaining balance due?", "The balance is paid online before the retreat. The exact deadline is being finalized and will be included in your confirmation."],
  ["Is the retreat faith-based?", "No. The weekend is not tied to any particular faith, and every woman is welcome regardless of background or belief."],
  ["Is transportation provided? What airport is closest?", "Transportation is not provided, so please plan to drive or arrange a ride. Two airports serve the area: Hot Springs is the smaller one and the closer of the two, while Little Rock is larger and about an hour away. Full directions go out to registered guests before the weekend."],
  ["What should I bring?", "Comfortable clothes for lake weather, something warm for evenings by the fire, and anything that helps you rest. A full packing list goes out to registered guests before the weekend."],
];

// ── Building blocks ───────────────────────────────────────────────────────────
// `dir` lets a caller point outside the default folder — the gallery mixes the
// property's own photographs with the older stock set, which live apart.
const Photo = ({ src, alt, className = "", eager, children, dir = IMG }) => (
  <div className={`ph ${className}`.trim()}>
    <img
      src={v(dir + src)}
      alt={alt}
      loading={eager ? undefined : "lazy"}
      decoding={eager ? undefined : "async"}
    />
    {children}
  </div>
);

const Heading = ({ eyebrow, tone = "deep", title, style }) => (
  <>
    <div className={`eyebrow rv ${tone}`}>{eyebrow}</div>
    <h2 className="h2 rv" style={{ marginTop: 16, ...style }}>{title}</h2>
    <div className="rule rv" />
  </>
);

const Checks = ({ items, ink }) => (
  <ul className={ink ? "checks ink" : "checks"}>
    {items.map(t => <li className="rv" key={t}>{t}</li>)}
  </ul>
);

// ── Sections ──────────────────────────────────────────────────────────────────
const Nav = () => (
  <nav>
    <div className="inner">
      <a className="brand" href="/">
        <span className="mark"><img src="assets/logo.webp" alt="" style={{ width: 34 }} /></span>
        <span style={{ lineHeight: 1.1 }}>
          <span style={{ display: "block", fontSize: 16, fontWeight: 700 }}>Christy Marvel</span>
          <span style={{ display: "block", fontSize: 10, letterSpacing: ".18em", color: "#f7eed8", opacity: .6, marginTop: 2 }}>LIFE COACHING</span>
        </span>
      </a>
      <div className="links">
        <a href="#experience">The Experience</a>
        <a href="#who">Who It's For</a>
        <a href="#flow">The Weekend</a>
        <a href="#rooms">Rooms</a>
        <a href="#christy">Christy</a>
        <a href="#faq">FAQ</a>
        <a className="btn btn-sm" href="#reserve">Reserve Your Place →</a>
      </div>
    </div>
  </nav>
);

const Hero = ({ bgRef }) => (
  <section className="hero" id="top">
    <div className="bg" ref={bgRef}>
      <img src={v(IMG + "real-firepit.jpg")} alt="Adirondack chairs around the fire pit at sunset" />
    </div>
    <div className="scrim" />
    <div className="inner"><div className="wrap">
      <div className="eyebrow rv gold">{dateLine()}</div>
      <h1 className="rv" style={{ marginTop: 20 }}>
        Be Your Own Superhero<span className="tm">™</span> Retreat
      </h1>
      <p className="sub rv">Heal. Recharge. Rediscover the Strength Within You.</p>
      <div className="acts rv">
        <a className="btn btn-gold" href="#reserve">Reserve Your Place</a>
        <a className="btn btn-ghost" href="#experience">Learn More</a>
      </div>
      <div className="meta rv">
        <div><div className="k">DATES</div><div className="v">{LEAD ? LEAD.short : "To be announced"}</div></div>
        <div><div className="k">SETTING</div><div className="v">Lake Hamilton, Hot Springs, Arkansas</div></div>
        <div><div className="k">GROUP SIZE</div><div className="v">No more than 10 women</div></div>
      </div>
    </div></div>
    <a className="cue" href="#experience">SCROLL<i /></a>
  </section>
);

const Experience = () => (
  <section className="pad" id="experience"><div className="wrap about">
    <div>
      <Heading eyebrow="The Experience" title="A weekend to step out of survival mode." />
      <p className="lede rv" style={{ margin: "30px 0 0" }}>
        An intimate lakefront weekend created for women who are ready to step out of survival mode, reconnect with themselves, and intentionally design what comes next.
      </p>
      <p className="rv" style={{ fontSize: 19, lineHeight: 1.65, color: "var(--muted)", margin: "22px 0 0", maxWidth: "56ch" }}>
        The weekend is held at two beautiful neighboring lake homes on Lake Hamilton — about ten feet apart, connected by a gate, sharing easy access to the lake and boardwalk. Registration is limited to no more than ten women, because comfort, privacy, and the quality of each woman's experience matter more than filling every bed.
      </p>
      <div className="pillars">
        {PILLARS.map(([n, t, d]) => (
          <div className="p rv" key={n}>
            <div className="n">{n}</div>
            <div>
              <div className="t">{t}</div>
              <p className="d">{d}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
    <div className="aboutart rv">
      <Photo className="big" dir={HOUSE} src="bikes-lakeside.webp" alt="Two bicycles on the lawn above the lake on a clear summer day" />
      <Photo className="small" src="real-sign.jpg" alt="The Marvel Lake House sign inside the house" />
      <Photo className="third" dir={HOUSE} src="porch-lake-view.webp" alt="View from the screened porch across the lawn to mist rising off the lake" />
      <Photo className="fourth" dir={HOUSE} src="living-room.webp" alt="Open-plan living room with MARVEL LAKE HOUSE lettering above the windows" />
      <div className="badge script">room to breathe</div>
    </div>
  </div></section>
);

const Who = () => (
  <section className="pad who" id="who">
    <div className="bg"><img loading="lazy" decoding="async" src={v(HOUSE + "porch-lake-view.webp")} alt="" /></div>
    <div className="inner"><div className="wrap">
      <Heading eyebrow="Who It Is For" tone="gold" title="This weekend is for the woman who…" style={{ maxWidth: "22ch" }} />
      <div className="split">
        {WHO.map((col, i) => <Checks key={i} items={col} />)}
      </div>
      <div className="pull rv">
        The retreat is not about pretending to be invincible. It is about learning to stop abandoning yourself while waiting for someone else to rescue you.
      </div>
    </div></div>
  </section>
);

const TakeHome = () => (
  <section className="pad alt"><div className="wrap">
    <Heading eyebrow="What You Will Take Home" title="Leave with your cape on." style={{ maxWidth: "20ch" }} />
    <div className="split">
      {TAKEAWAYS.map((col, i) => <Checks key={i} items={col} ink />)}
    </div>
  </div></section>
);

const Weekend = () => (
  <section className="pad" id="flow"><div className="wrap">
    <Heading eyebrow="The Weekend" title="Three days, one arc" style={{ maxWidth: "18ch" }} />
    <div className="days">
      {DAYS.map(d => (
        <div className="day rv" key={d.label}>
          <Photo dir={d.dir} src={d.photo} alt={d.alt} />
          <div className="body">
            <div className="lbl"><i>{d.label}</i><b>{d.title}</b></div>
            <ul>{d.items.map(i => <li key={i}>{i}</li>)}</ul>
            {d.note && <p className="note">{d.note}</p>}
          </div>
        </div>
      ))}
    </div>
  </div></section>
);

const Included = () => (
  <section className="pad incband">
    <div className="bg"><img loading="lazy" decoding="async" src={v(HOUSE + "exterior-night.webp")} alt="" /></div>
    <div className="inner"><div className="wrap">
      <Heading eyebrow="What Is Included" tone="gold" title="Everything but the drive out." style={{ maxWidth: "20ch" }} />
      <div className="inc">
        {INCLUDED.map(t => <div className="rv" key={t}>{t}</div>)}
      </div>
    </div></div>
  </section>
);


// Falls back to the placeholder if the photo has not been supplied yet, so a
// missing file never renders as a broken image.
const RoomPhoto = ({ room }) => {
  const [failed, setFailed] = useState(false);
  const src = room.photo ? v(`assets/rooms/${room.photo}`) : null;

  if (!src || failed) {
    return (
      <div className="slot">
        <div className="drop"><b>🛏</b>{room.photoNote}</div>
      </div>
    );
  }
  return (
    <div className="slot ph">
      <img src={src} alt={`${room.house} — ${room.name}`}
           loading="lazy" decoding="async" onError={() => setFailed(true)} />
    </div>
  );
};

const Rooms = ({ onSelectRoom, av }) => {
  const stateOf = id => (av && av.rooms[id] ? av.rooms[id].state : availabilityOf(id));
  return (
  <section className="pad alt" id="rooms"><div className="wrap">
    <Heading eyebrow="Accommodations" title="Two lake homes, ten feet apart" style={{ maxWidth: "24ch" }} />
    <p className="lede rv" style={{ margin: "30px 0 0", maxWidth: "62ch" }}>
      Choose the room that fits how you want to spend the weekend. Premium private rooms and comfortable shared rooms are offered first; each selection shows its bed type, how many women may share it, and whether the bathroom is private. Once a room or bed is reserved it is no longer offered to another guest.
    </p>

    {HOUSES.map(house => (
      <div className="house" key={house.name}>
        <h3 className="h3 rv">{house.name} <span className="tag">{house.tag}</span></h3>
        <div className="rooms">
          {house.rooms.map(r => (
            <div className="room rv" key={r.id}>
              <RoomPhoto room={r} />
              <div className="body">
                <div className="nm">{r.name}</div>
                <dl>
                  {r.specs.map(([k, v]) => (
                    <React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>
                  ))}
                </dl>
                <div className="foot">
                  <div className="pr">{money(r.priceCents)} <small>{r.unit}</small></div>
                  <span className={`avail ${stateOf(r.id)}`}>
                    {AVAILABILITY_LABELS[stateOf(r.id)]}
                  </span>
                </div>
                {stateOf(r.id) === "full" ? (
                  <a className="btn btn-line" style={{ marginTop: 18, opacity: .55 }} href="#reserve"
                     onClick={() => onSelectRoom(WAITLIST_ID)}>Join the waitlist</a>
                ) : (
                  <a className="btn btn-line" style={{ marginTop: 18 }} href="#reserve"
                     onClick={() => onSelectRoom(r.id)}>{r.cta}</a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    ))}

    <p className="fine rv" style={{ maxWidth: "70ch" }}>
      Sleeper-sofa accommodations exist in both homes and are only offered if every room has been filled and a guest asks to be added. The exact property address is provided to registered guests. Room prices are being finalized and may be set individually per room.
    </p>
  </div></section>
  );
};

/* The two price bands, derived from rooms.js rather than written out here.
 * Hardcoding them is how the page silently disagrees with what the server
 * actually charges the moment a room price changes. */
const isRange = rooms => new Set(rooms.map(r => r.priceCents)).size > 1;
const band = rooms => {
  const prices = [...new Set(rooms.map(r => r.priceCents))].sort((a, b) => a - b);
  return prices.length === 1 ? money(prices[0]) : `${money(prices[0])}–${money(prices[prices.length - 1])}`;
};
const SHARED_ROOMS = RETREAT_ROOMS.filter(r => r.bath === "shared");
const PRIVATE_ROOMS = RETREAT_ROOMS.filter(r => r.bath === "private");

const Investment = ({ paymentsEnabled }) => (
  <section className="pad" id="investment"><div className="wrap">
    <Heading eyebrow="Investment" title="Reserve with a deposit" />
    {!paymentsEnabled && (
      <div className="ph-note rv">
        <b>Placeholder — online payment is not live yet.</b> Prices below are working
        figures awaiting Christy's confirmation. Registrations are collected and Christy
        arranges payment personally until her payment account is set up.
      </div>
    )}
    <div className="pay">
      <div className="rv">
        <div className="lb">Shared Room</div>
        <div className={`big ${isRange(SHARED_ROOMS) ? "range" : ""}`.trim()} style={{ marginTop: 14 }}>{band(SHARED_ROOMS)}</div>
        <p>Per person, for the full weekend — lodging, sessions, meals, workbook, signed book, and welcome package.</p>
      </div>
      <div className="rv">
        <div className="lb">Private Room</div>
        <div className={`big ${isRange(PRIVATE_ROOMS) ? "range" : ""}`.trim()} style={{ marginTop: 14 }}>{band(PRIVATE_ROOMS)}</div>
        <p>Per person, with a private bathroom. Limited to the two master suites.</p>
      </div>
      <div className="rv dark">
        <div className="lb">Deposit</div>
        <div className="big" style={{ marginTop: 14 }}>{money(DEPOSIT_CENTS)}</div>
        <p>Due at registration to hold your room. Applied to your total; the remaining balance is paid online before the retreat.</p>
      </div>
    </div>

    {/* Only rendered once a second retreat is added to retreat-dates.js. With
        one date on the books this produces nothing at all. */}
    {OTHER_DATES.length > 0 && (
      <div className="dates rv">
        <h3 className="h3">Other upcoming dates</h3>
        <ul>
          {OTHER_DATES.map(d => (
            <li key={d.start}>
              <span>{d.label}</span>
              {d.isFull && <b className="full">FULL</b>}
            </li>
          ))}
        </ul>
      </div>
    )}
    <div className="refunds rv">
      <h3 className="h3">Cancellation and refunds</h3>
      <p className="fine" style={{ margin: "10px 0 0" }}>
        Measured from the first day of the retreat. To cancel, email{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>; the date your email
        arrives is the date the policy is measured from.
      </p>
      <dl>
        {REFUND_POLICY.map(([when, what]) => (
          <React.Fragment key={when}>
            <dt>{when}</dt><dd>{what}</dd>
          </React.Fragment>
        ))}
      </dl>
    </div>

    <p className="fine rv" style={{ maxWidth: "70ch" }}>
      Payment is made securely online: the $300 deposit now, the balance before the retreat. Christy confirms your room personally and lets you know when the balance is due.
    </p>
  </div></section>
);

const Christy = () => (
  <section className="pad alt" id="christy"><div className="wrap christy">
    <div className="port rv">
      <div className="ph"><img loading="lazy" decoding="async" src="assets/christy.webp" alt="Christy Marvel" /></div>
    </div>
    <div>
      <Heading eyebrow="Meet Christy" title="Christy Marvel" />
      <p className="lede rv" style={{ margin: "30px 0 0" }}>
        Author, Ziglar Master Coach and Trainer, keynote speaker, entrepreneur, and former architect.
      </p>
      <p className="rv" style={{ fontSize: 19, lineHeight: 1.7, color: "var(--muted)", margin: "20px 0 0", maxWidth: "58ch" }}>
        Christy healed her own childhood trauma and walked herself out of survival mode, and she now helps women do the same — heal their “Little Me” and unlock the power within. She wrote <em>Be Your Own Superhero: Heal Your “Little Me” and Unlock the Power Within</em>, with a foreword by Tom Ziglar, and every guest leaves the retreat with a signed copy.
      </p>
      <div className="creds rv">
        {["Author", "Ziglar Master Coach & Trainer", "Keynote Speaker", "Entrepreneur", "Former Architect"].map(c => (
          <span key={c}>{c}</span>
        ))}
      </div>
      <div className="seal rv">
        <img src="assets/book.webp" alt="Be Your Own Superhero book cover" />
        <img src="assets/ziglar-legacy.webp" alt="Ziglar Legacy Certified" />
      </div>
    </div>
  </div></section>
);

const Quote = ({ bgRef }) => (
  <section className="quote">
    <div className="bg" ref={bgRef}>
      <img loading="lazy" decoding="async" src={v(IMG + "real-patio.jpg")} alt="Lakeside patio seating at the water's edge" />
    </div>
    <div className="scrim" />
    <div className="inner"><div className="wrap">
      <p className="rv">You already have the strength. This is the weekend you get to feel it.</p>
      <div className="who2 rv">— Christy</div>
    </div></div>
  </section>
);

const Gallery = () => (
  <section className="pad" id="gallery"><div className="wrap">
    <Heading eyebrow="The Place" title="Lake, boardwalk, firelight." />
    <div className="gal">
      {GALLERY.map(([dir, src, alt, cap]) => (
        <Photo key={dir + src} className="rv" dir={dir} src={src} alt={alt}>
          <div className="cap">{cap}</div>
        </Photo>
      ))}
    </div>
  </div></section>
);

const Field = ({ label, children, error }) => (
  <label className={error ? "invalid" : undefined}>
    <span>{label}</span>
    {children}
    {error && <em className="fielderror">{error}</em>}
  </label>
);

const Register = ({ room, setRoom, paymentsEnabled, av }) => {
  // If the room selected on arrival turns out to be gone once availability
  // loads, the select would be pointing at an option that is no longer in the
  // list, which shows as blank. Move to the waitlist instead.
  useEffect(() => {
    if (av && av.rooms[room] && av.rooms[room].state === "full") setRoom(WAITLIST_ID);
  }, [av, room]);

  const [sent, setSent] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  // Re-check one field once it has been corrected, so an error clears as soon
  // as it is fixed rather than lingering until the next submit.
  const recheck = e => {
    const { name, value } = e.target;
    if (!fieldErrors[name]) return;
    const errs = validateRegistration({ [name]: value, policies: true }, { requirePolicies: false });
    setFieldErrors(prev => {
      const next = { ...prev };
      if (!errs[name]) delete next[name];
      return next;
    });
  };

  const submit = async e => {
    e.preventDefault();
    if (busy) return;

    const d = new FormData(e.target);
    const payload = { roomId: room, policies: d.get("policies") === "on" };
    for (const [k, v] of d.entries()) {
      if (k !== "policies" && k !== "room") payload[k] = v;
    }

    // Check here for instant feedback; the server checks again and has the
    // final say, since anything in the browser can be bypassed.
    const errs = validateRegistration(payload, { requirePolicies: room !== WAITLIST_ID });
    if (Object.keys(errs).length) {
      setFieldErrors(errs);
      setError(firstError(errs));
      document.querySelector(".card label.invalid input, .card label.invalid textarea")?.focus();
      return;
    }

    setBusy(true);
    setError(null);
    setFieldErrors({});

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.errors) setFieldErrors(data.errors);
        throw new Error(data.error || "Something went wrong.");
      }

      // Waitlist and placeholder mode both take no money, so there is nothing
      // to redirect to — confirm inline instead.
      const first = String(d.get("name") || "friend").trim().split(" ")[0];
      if (data.waitlisted) { setSent({ first, waitlisted: true }); return; }
      if (data.deferred)   { setSent({ first, deferred: true }); return; }
      window.location.assign(data.url);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <section className="pad reg" id="reserve">
      <div className="inner wrap">
        <div>
          <div className="eyebrow rv gold">Reserve Your Place</div>
          <h2 className="h2 rv" style={{ marginTop: 16, color: "#fff" }}>
            {paymentsEnabled ? "Hold your room with $300." : "Request your place."}
          </h2>
          <div className="rule rv" />
          <p className="rv" style={{ marginTop: 28 }}>
            Tell us how to reach you and which room you would like. Christy confirms every place personally, and follows up with your arrival details and the property address.
          </p>
          <p className="rv" style={{ marginTop: 18 }}>
            If the retreat is full, submit the form and choose the waitlist — you will be first to hear when a room opens.
          </p>
          <p className="script rv" style={{ fontSize: "clamp(28px,3.2vw,42px)", color: "var(--gold-light)", marginTop: 30 }}>
            Space is intentionally limited.
          </p>
        </div>

        <div className="card rv">
          {sent ? (
            <div className="done">
              <div className="script">
                {sent.waitlisted ? "You're on the list." : "Your place is held."}
              </div>
              <p style={{ fontSize: 19, lineHeight: 1.65, color: "var(--ink)", margin: "16px 0 0" }}>
                {sent.waitlisted ? (
                  <>Thank you, {sent.first}. No payment has been taken. You will be the first to
                  hear when a room opens, and Christy will follow up personally.</>
                ) : (
                  <>Thank you, {sent.first}. Your details are with Christy and no payment has been
                  taken yet. She will be in touch personally to confirm your room and arrange the
                  $300 deposit, along with arrival details and the property address.</>
                )}
              </p>
            </div>
          ) : (
            // noValidate hands validation to us: the browser's built-in messages
            // are inconsistent across browsers and cannot express rules like
            // "7 to 15 digits". The `required` attributes stay for screen readers.
            <form onSubmit={submit} noValidate>
              <fieldset className="fs">
                <legend>About you</legend>
                <Field label="Full name" error={fieldErrors.name}>
                  <input name="name" autoComplete="name" onBlur={recheck} onInput={recheck} required />
                </Field>
                <div className="row">
                  <Field label="Email address" error={fieldErrors.email}>
                    <input type="email" name="email" autoComplete="email" inputMode="email"
                           onBlur={recheck} onInput={recheck} required />
                  </Field>
                  <Field label="Mobile number" error={fieldErrors.mobile}>
                    <input type="tel" name="mobile" autoComplete="tel" inputMode="tel"
                           onBlur={recheck} onInput={recheck} required />
                  </Field>
                </div>
                <div className="row">
                  <Field label="Emergency contact name" error={fieldErrors.ecname}>
                    <input name="ecname" onBlur={recheck} onInput={recheck} required />
                  </Field>
                  <Field label="Emergency contact number" error={fieldErrors.ecphone}>
                    <input type="tel" name="ecphone" inputMode="tel"
                           onBlur={recheck} onInput={recheck} required />
                  </Field>
                </div>
              </fieldset>

              <fieldset className="fs">
                <legend>Your room</legend>
                <Field label="Room or bed selection">
                  <select name="room" value={room} onChange={e => setRoom(e.target.value)}>
                    {/* A room that has gone is dropped from the list rather than
                        shown greyed out, so the only route to it is the waitlist. */}
                    {ROOM_OPTIONS
                      .filter(o => !(av && av.rooms[o.id] && av.rooms[o.id].state === "full"))
                      .map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
                  </select>
                </Field>
                {/* One open question instead of five. Mailing address, roommate,
                    apparel size, massage and how-they-heard are asked after she
                    has her room, not before. Allergies and mobility needs are
                    the only ones with real weight, so they stay, folded into
                    this. It still writes to the Dietary column. */}
                <Field label="Anything we should know? Dietary needs, allergies, mobility, or anything else">
                  <textarea name="diet" rows="3" />
                </Field>
              </fieldset>

              <div className="chk">
                <input type="checkbox" name="policies" id="p1" required />
                <label htmlFor="p1"><span>I agree to the cancellation and participation policies.</span></label>
              </div>

              {error && <p className="formerror" role="alert">{error}</p>}
              <button className="btn btn-gold" type="submit" disabled={busy}
                      style={{ width: "100%", marginTop: 12, opacity: busy ? .65 : 1 }}>
                {busy ? (paymentsEnabled ? "Taking you to checkout…" : "Sending…")
                      : room === WAITLIST_ID ? "Join the Waitlist"
                      : paymentsEnabled ? "Reserve My Place" : "Request My Place"}
              </button>
              <p className="fine">
                {room === WAITLIST_ID
                  ? "Joining the waitlist takes no payment. You will only be asked for a deposit if a room opens."
                  : paymentsEnabled
                    ? "A $300 deposit confirms your room and is applied to your total. The remaining balance is paid online before the retreat. Payment is handled securely by Stripe."
                    : "No payment is taken on this page. Christy will contact you personally to confirm your room and arrange the $300 deposit."}
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

const Faq = () => (
  <section className="pad alt" id="faq"><div className="wrap">
    <Heading eyebrow="Questions" title="Frequently asked" />
    <div className="faq">
      {FAQS.map(([q, a]) => (
        <details className="rv" key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  </div></section>
);

const Invite = () => (
  <section className="invite">
    <div className="bg"><img loading="lazy" decoding="async" src={v(HOUSE + "exterior-night.webp")} alt="" /></div>
    <div className="inner"><div className="wrap">
      <h2 className="h2 rv" style={{ color: "#fff", maxWidth: "22ch", margin: "0 auto" }}>
        You have spent enough time surviving.
      </h2>
      <p className="rv" style={{ margin: "28px auto 0" }}>
        This weekend is an invitation to pause, reconnect with yourself, and intentionally choose what comes next. You do not have to have everything figured out before you arrive. You only need to be willing to show up for yourself.
      </p>
      <div className="lim rv">Space is intentionally limited</div>
      <div className="rv" style={{ marginTop: 26 }}>
        <a className="btn btn-gold" href="#reserve">Reserve Your Place</a>
      </div>
    </div></div>
  </section>
);

const Newsletter = () => {
  const [done, setDone] = useState(false);
  return (
    <section className="news"><div className="wrap">
      <h3 className="rv" style={{ fontSize: "clamp(28px,3.4vw,44px)", fontWeight: 800, letterSpacing: "-.03em" }}>
        Not this one? Get the next dates first.
      </h3>
      <p className="rv" style={{ color: "var(--muted)", margin: "14px 0 0", fontSize: 19 }}>
        Future retreat dates, waitlist openings, and notes from Christy.
      </p>
      <form className="rv" onSubmit={e => { e.preventDefault(); e.target.reset(); setDone(true); }}>
        <input type="email" name="email" placeholder="you@email.com" required />
        <button className="btn btn-gold" type="submit" style={{ padding: "16px 32px" }}>Keep Me Posted</button>
      </form>
      {done && <p className="fine">You're on the list. Watch your inbox for the next dates.</p>}
    </div></section>
  );
};

const Footer = () => (
  <footer><div className="wrap">
    <div className="cols">
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ background: "#fff", padding: 4, borderRadius: 6, width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <img src="assets/logo.webp" alt="" style={{ width: 34 }} />
          </span>
          <span style={{ color: "#fff", fontWeight: 700, fontSize: 17 }}>Christy Marvel</span>
        </div>
        <p style={{ margin: "18px 0 0", maxWidth: "34ch", lineHeight: 1.6 }}>
          Be Your Own Superhero™ Retreat · {dateLine()}.
        </p>
        <p style={{ margin: "14px 0 0" }}><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
      </div>
      <div>
        <h4>Retreat</h4>
        <ul>
          <li><a href="#experience">The Experience</a></li>
          <li><a href="#flow">The Weekend</a></li>
          <li><a href="#rooms">Accommodations</a></li>
          <li><a href="#investment">Investment</a></li>
          <li><a href="#reserve">Reserve</a></li>
        </ul>
      </div>
      <div>
        <h4>Policies</h4>
        <ul>
          <li><a href="#faq">Cancellation policy</a></li>
          <li><a href="#faq">Participation terms</a></li>
          <li><a href="#faq">Photo &amp; video release</a></li>
          <li><a href="#faq">Privacy policy</a></li>
        </ul>
      </div>
      <div>
        <h4>Connect</h4>
        <ul>
          <li><a href="/">Coaching</a></li>
          <li><a href="https://christymarvel.com">Speaking</a></li>
          <li><a href="#christy">About Christy</a></li>
          <li><a href="#gallery">Gallery</a></li>
          <li><a href="#reserve">Contact</a></li>
        </ul>
      </div>
    </div>
    <div className="base">
      <div>© 2026 Christy Marvel. All rights reserved. Be Your Own Superhero™.</div>
      <div>Policy pages to be linked once finalized.</div>
    </div>
  </div></footer>
);

// Shown when Stripe redirects back after a completed deposit. The booking is
// confirmed by the webhook, not here — this only reports what happened.
const Reserved = () => {
  const [state, setState] = useState(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (!q.has("reserved")) return;

    if (q.get("reserved") !== "1") { setState({ cancelled: true }); return; }

    const sid = q.get("session_id");
    if (!sid) { setState({ paid: true }); return; }
    fetch(`/api/registration?session_id=${encodeURIComponent(sid)}`)
      .then(r => (r.ok ? r.json() : null))
      .then(d => setState({ paid: true, ...d }))
      .catch(() => setState({ paid: true }));
  }, []);

  if (!state) return null;

  return (
    <div className={`banner ${state.cancelled ? "warn" : ""}`} role="status">
      {state.cancelled ? (
        <span>Checkout was cancelled — no payment was taken. Your place is not yet held.</span>
      ) : (
        <span>
          <b>Your place is held{state.name ? `, ${state.name.split(" ")[0]}` : ""}.</b>{" "}
          {state.roomName ? `${state.roomName}. ` : ""}
          A confirmation is on its way{state.email ? ` to ${state.email}` : ""}, and Christy will
          follow up with arrival details and the property address.
        </span>
      )}
      <button onClick={() => setState(null)} aria-label="Dismiss">×</button>
    </div>
  );
};

// ── Scroll behaviour ──────────────────────────────────────────────────────────
// Reveal elements start invisible, so a failure to observe would render the page
// blank. Force them visible on a timeout, on tab focus, and before printing.
const useReveal = () => {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll(".rv"));
    const showAll = () => els.forEach(el => el.classList.add("in"));

    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: .12 });

    els.forEach((el, i) => {
      el.style.transitionDelay = `${(i % 6) * 60}ms`;
      io.observe(el);
    });

    const onVisible = () => { if (document.visibilityState === "visible" && !document.querySelector(".rv.in")) showAll(); };
    const timer = setTimeout(() => { if (!document.querySelector(".rv.in")) showAll(); }, 1200);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("beforeprint", showAll);

    return () => {
      io.disconnect();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("beforeprint", showAll);
    };
  }, []);
};

const useScrollEffects = (heroBg, quoteBg, bar) => {
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.width = `${h > 0 ? (y / h) * 100 : 0}%`;
      if (heroBg.current) heroBg.current.style.transform = `translateY(${y * 0.22}px)`;
      if (quoteBg.current) {
        const r = quoteBg.current.parentElement.getBoundingClientRect();
        quoteBg.current.style.transform = `translateY(${(r.top - window.innerHeight / 2) * -0.07}px)`;
      }
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
};

// ── App ───────────────────────────────────────────────────────────────────────
const App = () => {
  const heroBg = useRef(null);
  const quoteBg = useRef(null);
  const bar = useRef(null);
  const [room, setRoom] = useState(ROOM_OPTIONS[0].id);
  const paymentsEnabled = usePaymentsEnabled();
  const av = useAvailability();

  useReveal();
  useScrollEffects(heroBg, quoteBg, bar);

  return (
    <>
      <Reserved />
      <div className="bar" ref={bar} />
      <Nav />
      <Hero bgRef={heroBg} />
      <Experience />
      <Who />
      <TakeHome />
      <Weekend />
      <Included />
      <Rooms onSelectRoom={setRoom} av={av} />
      <Investment paymentsEnabled={paymentsEnabled} />
      <Christy />
      <Quote bgRef={quoteBg} />
      <Gallery />
      <Register room={room} setRoom={setRoom} paymentsEnabled={paymentsEnabled} av={av} />
      <Faq />
      <Invite />
      <Newsletter />
      <Footer />
    </>
  );
};

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
