/*
  bynourharidy: concept projects and industry themes.
  Every concept here is fictional and labelled as a concept on the site.
  Each concept has a hero (used in previews and on its page) and a page (the rest of its site).
*/
(function () {
  'use strict';
  let uid = 0;
  const id = (p) => p + '-' + (++uid);

  /* ---------- Shared illustrations ---------- */
  const SPRITE = `
<svg class="sprite" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="g-sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>
  </defs>
  <symbol id="i-flame" viewBox="0 0 200 260">
    <path style="fill:var(--fl-a,#FF5A1F)" d="M100 6C128 62 186 94 182 168C178 226 140 256 100 256C58 256 18 226 18 168C18 120 52 98 66 54C78 86 92 98 98 110C110 78 110 42 100 6Z"/>
    <path style="fill:var(--fl-b,#FFE8CC)" d="M100 118C122 148 150 164 142 202C136 232 116 244 100 244C80 244 60 230 58 202C56 176 80 164 88 140C94 156 100 160 104 166C108 150 106 134 100 118Z"/>
  </symbol>
  <symbol id="i-plate" viewBox="0 0 220 240">
    <path style="stroke:var(--steam,rgba(255,255,255,.55));fill:none;stroke-width:5;stroke-linecap:round" d="M88 14c-9 10 9 16 0 28M110 6c-9 10 9 16 0 28M132 14c-9 10 9 16 0 28"/>
    <circle cx="110" cy="142" r="94" style="fill:var(--plate,#FFF4E6)"/>
    <circle cx="110" cy="142" r="70" style="fill:none;stroke:var(--plate-rim,rgba(0,0,0,.08));stroke-width:3"/>
    <path style="fill:var(--meat,#7A2E12)" d="M64 150c6-28 42-42 68-32s30 36 12 48-74 14-80-16z"/>
    <path style="stroke:var(--char,#3A1206);stroke-width:5;fill:none;stroke-linecap:round" d="M80 140l40-14M84 154l44-14M94 166l36-12"/>
    <circle cx="152" cy="122" r="12" style="fill:var(--herb,#2F6B3B)"/><circle cx="164" cy="144" r="9" style="fill:var(--herb,#2F6B3B)"/><circle cx="146" cy="160" r="8" style="fill:var(--chili,#E8412C)"/>
    <path style="stroke:var(--sauce,#FFB627);stroke-width:6;fill:none;stroke-linecap:round" d="M60 176q16 14 40 10"/>
  </symbol>
  <symbol id="i-car" viewBox="0 0 640 220">
    <ellipse cx="320" cy="200" rx="300" ry="12" style="fill:rgba(0,0,0,.5)"/>
    <path style="fill:var(--car-body,#C1121F)" d="M30 160C30 140 44 128 80 122L180 108C220 80 270 62 340 60C410 58 460 72 510 100L580 116C606 122 620 134 622 150L624 166C624 174 618 178 610 178H40C33 178 30 172 30 166Z"/>
    <path fill="url(#g-sheen)" d="M30 160C30 140 44 128 80 122L180 108C220 80 270 62 340 60C410 58 460 72 510 100L580 116C606 122 620 134 622 150L624 166C624 174 618 178 610 178H40C33 178 30 172 30 166Z"/>
    <path style="fill:var(--car-glass,#10131a)" d="M214 106C250 82 296 70 344 69C398 68 440 80 478 104Z"/>
    <path style="stroke:var(--car-body,#C1121F);stroke-width:5" d="M350 70L344 106"/>
    <path style="stroke:rgba(0,0,0,.35);stroke-width:2;fill:none" d="M60 142L604 136"/>
    <path style="fill:#08090c" d="M106 178A54 54 0 0 1 214 178ZM446 178A54 54 0 0 1 554 178Z"/>
    <circle cx="160" cy="176" r="40" style="fill:#0b0c10"/><circle cx="160" cy="176" r="26" style="fill:var(--car-rim,#8a909c)"/><circle cx="160" cy="176" r="8" style="fill:#0b0c10"/>
    <circle cx="500" cy="176" r="40" style="fill:#0b0c10"/><circle cx="500" cy="176" r="26" style="fill:var(--car-rim,#8a909c)"/><circle cx="500" cy="176" r="8" style="fill:#0b0c10"/>
    <path style="fill:var(--car-light,#F4F7FF)" d="M582 124L618 138L612 144L578 132Z"/>
    <rect x="30" y="134" width="44" height="5" rx="2.5" style="fill:var(--car-tail,#FF2D3D)"/>
    <path style="stroke:rgba(255,255,255,.35);stroke-width:2;fill:none" d="M232 100C272 80 318 70 360 70"/>
  </symbol>
  <symbol id="i-bottle" viewBox="0 0 100 240">
    <rect x="34" y="4" width="32" height="24" rx="5" style="fill:var(--cap,#1C0F3A)"/>
    <path style="fill:var(--juice,#C6F04D)" d="M38 28h24v16c0 7 20 16 20 34v140c0 10-7 18-17 18H35c-10 0-17-8-17-18V78c0-18 20-27 20-34Z"/>
    <rect x="18" y="112" width="64" height="74" style="fill:var(--label,#FFFFFF)"/>
    <circle cx="50" cy="140" r="13" style="fill:var(--cap,#1C0F3A)"/><rect x="32" y="164" width="36" height="6" rx="3" style="fill:var(--cap,#1C0F3A)"/>
    <path style="stroke:rgba(255,255,255,.55);stroke-width:5;stroke-linecap:round;fill:none" d="M28 80V100M28 196V222"/>
  </symbol>
  <symbol id="i-figure" viewBox="0 0 200 400">
    <ellipse cx="104" cy="38" rx="48" ry="8" style="fill:var(--fig,#141212)"/>
    <path style="fill:var(--fig,#141212)" d="M82 38C84 14 124 14 126 38Z"/>
    <ellipse cx="104" cy="56" rx="15" ry="18" style="fill:var(--skin,#C99B7E)"/>
    <path style="fill:var(--skin,#C99B7E)" d="M98 70h12v16H98z"/>
    <path style="fill:var(--fig,#141212)" d="M68 92C84 82 124 82 140 92L158 250C162 300 152 360 148 388H60C56 360 46 300 50 250Z"/>
    <path style="stroke:var(--fig-line,rgba(255,255,255,.35));stroke-width:2;fill:none" d="M88 90L104 160L120 90M104 160V388"/>
    <path style="stroke:var(--fig,#141212);stroke-width:13;stroke-linecap:round;fill:none" d="M140 98C152 142 158 192 152 238"/>
  </symbol>
  <symbol id="i-stones" viewBox="0 0 200 230">
    <circle cx="136" cy="60" r="40" style="fill:var(--sun,#E9B7A0)"/>
    <ellipse cx="100" cy="204" rx="64" ry="20" style="fill:var(--st1,#1F3A2F)"/>
    <ellipse cx="96" cy="168" rx="46" ry="17" style="fill:var(--st2,#3E6B57)"/>
    <ellipse cx="103" cy="138" rx="32" ry="13" style="fill:var(--st3,#7FA48F)"/>
    <ellipse cx="98" cy="116" rx="20" ry="10" style="fill:var(--st4,#C9D9CC)"/>
    <path style="fill:var(--leaf,#3E6B57)" d="M40 120C40 80 70 60 96 60C92 92 72 118 40 120Z"/>
  </symbol>
</svg>`;

  function tower(cls) {
    const floors = 12, top = 58, fh = 28;
    let s = `<svg class="${cls || 'tower'}" viewBox="0 0 300 420" aria-hidden="true">`;
    s += '<path class="t-line" d="M8 404H292"/><path class="t-line" d="M150 30V58"/>';
    for (let i = 0; i < floors; i++) {
      const y = top + i * fh;
      const off = (i % 2 ? 12 : -8) + (i % 3 === 0 ? 6 : 0);
      const x = 78 + off;
      s += `<rect class="t-slab" x="${x - 8}" y="${y + fh - 4}" width="160" height="4"/>`;
      for (let j = 0; j < 4; j++) {
        s += `<rect class="t-win" style="--d:${(floors - 1 - i) * 55 + j * 22}ms" x="${x + 2 + j * 36}" y="${y + 4}" width="30" height="${fh - 11}"/>`;
      }
    }
    s += '<path class="t-line" d="M60 404V392H240V404"/>';
    return s + '</svg>';
  }

  function plan(rooms) {
    let s = '<svg viewBox="0 0 320 210" class="ln-plan-svg" aria-hidden="true"><rect class="p-out" x="2" y="2" width="316" height="206"/>';
    rooms.forEach(([x, y, w, h, label]) => {
      s += `<rect class="p-room" x="${x}" y="${y}" width="${w}" height="${h}"/><text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle">${label}</text>`;
    });
    return s + '</svg>';
  }

  /* ---------- Concepts ---------- */
  const CONCEPTS = [
    {
      slug: 'brasa', name: 'Brasa', industry: 'Restaurants and hospitality', font: "'Shrikhand', Georgia, serif", word: "'Shrikhand', serif",
      notes: [['A menu that changes nightly', 'The kitchen updates dishes and prices from a phone, and the site follows.'], ['Booking in three taps', 'Party size, day, time. No account, no detours.'], ['Fire as the identity', 'Colour, type and motion taken from embers, enamel plates and chalkboards.']],
      hero() {
        const c = id('brc');
        return `<section class="cx-hero br-hero">
  <nav class="br-nav"><span class="br-logo">Brasa</span><span class="br-links"><span>Menu</span><span>Mezcal bar</span><span>Private dining</span><span>Visit</span></span><span class="br-book">Book a table</span></nav>
  <span class="br-sun"></span>
  <p class="br-title">Brasa</p>
  <span class="br-fire"><svg viewBox="0 0 200 260"><use href="#i-flame"/></svg></span>
  <span class="br-plate"><svg viewBox="0 0 220 240"><use href="#i-plate"/></svg></span>
  <p class="br-line">Everything we cook touches fire. Open-fire grill and mezcal bar, open until 1am.</p>
  <span class="br-sticker"><svg viewBox="0 0 120 120"><defs><path id="${c}" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0"/></defs><circle cx="60" cy="60" r="58" fill="#FFE8CC"/><text><textPath href="#${c}">FIRE ON AT SIX ✶ FIRE ON AT SIX ✶</textPath></text></svg></span>
  <div class="br-ticker"><div><span>Charred octopus</span><i>✶</i><span>Short rib, 14 hours</span><i>✶</i><span>Ember carrots</span><i>✶</i><span>Mezcal sours</span><i>✶</i><span>Charred octopus</span><i>✶</i><span>Short rib, 14 hours</span><i>✶</i><span>Ember carrots</span><i>✶</i><span>Mezcal sours</span><i>✶</i></div></div>
</section>`;
      },
      page() {
        const dishes = [['Charred octopus', 'smoked paprika, crushed potato, lemon', '19'], ['Short rib', '14 hours over oak, burnt onion, jus', '34'], ['Ember-roasted carrots', 'tahini, dukkah, dill', '14'], ['Whole sea bream', 'green chilli salsa, grilled lime', '31'], ['Flan', 'mezcal caramel, sea salt', '9']];
        return `<section class="br-menu">
  <div class="br-menu-head"><p class="br-h">Tonight, off the fire</p><p>The menu changes every afternoon. Everything is cooked over oak and charcoal.</p></div>
  <ul class="br-dishes">${dishes.map(([n, d, p]) => `<li><span class="d-name">${n}</span><span class="d-desc">${d}</span><span class="d-price">${p}</span></li>`).join('')}</ul>
</section>
<section class="br-booking" data-picker data-party="2" data-day="tonight" data-time="20:30">
  <p class="br-h">Book a table</p>
  <div class="br-pick"><p>Party size</p><div>${['2', '3', '4', '5', '6+'].map((v) => `<button type="button" data-pick="party" data-val="${v}" aria-pressed="${v === '2'}">${v}</button>`).join('')}</div></div>
  <div class="br-pick"><p>Day</p><div>${[['tonight', 'Tonight'], ['tomorrow', 'Tomorrow'], ['Friday', 'Friday'], ['Saturday', 'Saturday']].map(([v, l]) => `<button type="button" data-pick="day" data-val="${v}" aria-pressed="${v === 'tonight'}">${l}</button>`).join('')}</div></div>
  <div class="br-pick"><p>Time</p><div>${['19:00', '19:45', '20:30', '21:15', '22:00'].map((v) => `<button type="button" data-pick="time" data-val="${v}" aria-pressed="${v === '20:30'}">${v}</button>`).join('')}</div></div>
  <p class="br-sum" data-out="Table for {party}, {day} at {time}">Table for 2, tonight at 20:30</p>
  <button type="button" class="br-hold" data-demo="Held for 10 minutes. This is a concept demo, so no table was booked.">Hold this table</button>
</section>
<section class="br-visit"><div><p class="br-h">Find the smoke</p><p>14 Ember Lane. Tuesday to Sunday, 6pm until 1am. Walk-ins at the bar, always.</p></div><span class="br-fire br-fire-sm"><svg viewBox="0 0 200 260"><use href="#i-flame"/></svg></span></section>
<footer class="cx-foot br-foot">Brasa is a concept project designed by bynourharidy. The restaurant, address and menu are fictional.</footer>`;
      }
    },
    {
      slug: 'maison-vela', name: 'Maison Vela', industry: 'Fashion and luxury', font: "'Bodoni Moda', Didot, serif", word: "'Bodoni Moda', serif",
      notes: [['Editorial pacing', 'Pages breathe like a magazine, one look at a time.'], ['The lookbook is the navigation', 'Every look leads to its pieces, fabrics and fitting slots.'], ['Appointments over carts', 'The main action is a private fitting, not a checkout.']],
      hero() {
        return `<section class="cx-hero mv-hero">
  <nav class="mv-nav"><span class="mv-links"><span>Collections</span><span>Atelier</span></span><span class="mv-logo">Maison Vela</span><span class="mv-links mv-links-r"><span>Appointments</span><span>Bag (0)</span></span></nav>
  <p class="mv-word">Vela</p>
  <div class="mv-arch"><span class="mv-look mv-l1"><svg viewBox="0 0 200 400"><use href="#i-figure"/></svg></span><span class="mv-look mv-l2"><svg viewBox="0 0 200 400"><use href="#i-figure"/></svg></span></div>
  <div class="mv-side"><p class="mv-season">Autumn Winter 2027</p><p class="mv-coll">The Quiet Hours</p><span class="mv-cta">Discover the collection</span></div>
  <p class="mv-count">Look 01 of 24</p>
</section>`;
      },
      page() {
        const looks = [['Look 03', 'Wool crepe column coat', '2,400'], ['Look 07', 'Silk faille opera gown', '3,900'], ['Look 12', 'Double-faced cashmere cape', '2,850'], ['Look 19', 'Bonded satin trouser suit', '2,200']];
        return `<section class="mv-book">
  <div class="mv-book-head"><p class="mv-h">The lookbook</p><p>Twenty-four looks, cut and finished by hand in the atelier. Hover to see each piece.</p></div>
  <div class="mv-looks">${looks.map(([n, d, p], i) => `<figure class="mv-card mv-c${i + 1}"><span class="mv-card-img"><svg viewBox="0 0 200 400"><use href="#i-figure"/></svg></span><figcaption><b>${n}</b><span>${d}</span><span class="mv-price">€${p}</span></figcaption></figure>`).join('')}</div>
</section>
<section class="mv-atelier"><p class="mv-quote">Forty hours of hand-finishing in every coat. We make fewer things, slowly, and we make them to last.</p><button type="button" class="mv-appt" data-demo="Request noted. This is a concept demo, so no appointment was made.">Request a private appointment</button></section>
<footer class="cx-foot mv-foot">Maison Vela is a concept project designed by bynourharidy. The label and its collection are fictional.</footer>`;
      }
    },
    {
      slug: 'nocturne', name: 'Nocturne GT', industry: 'Automotive', font: "'Big Shoulders Display', Impact, sans-serif", word: "'Big Shoulders Display', sans-serif",
      notes: [['Launch-film energy', 'Scrolling drives the reveal, like a trailer you control.'], ['Live paint configurator', 'Pick a colour and the car changes instantly.'], ['Test drives first', 'Every page ends with a drive booking, not a brochure download.']],
      hero() {
        return `<section class="cx-hero nc-hero">
  <nav class="nc-nav"><span class="nc-logo">Nocturne</span><span class="nc-links"><span>Models</span><span>Configure</span><span>Charging</span><span>Owners</span></span><span class="nc-cta">Test drive</span></nav>
  <p class="nc-word">Nocturne</p>
  <span class="nc-streaks"><i></i><i></i><i></i><i></i><i></i><i></i></span>
  <span class="nc-car"><svg viewBox="0 0 640 220"><use href="#i-car"/></svg></span>
  <span class="nc-floor"></span>
  <div class="nc-copy"><p class="nc-kick">The all-electric grand tourer</p><p class="nc-title">Night is the new fast.</p></div>
  <ul class="nc-specs"><li><b>2.9<small>s</small></b><span>0 to 100 km/h</span></li><li><b>640<small>km</small></b><span>Range</span></li><li><b>1,020<small>hp</small></b><span>Dual motor</span></li></ul>
  <span class="nc-reserve">Reserve yours</span>
</section>`;
      },
      page() {
        const paints = [['obsidian', 'Obsidian', '#17181D'], ['signal', 'Signal red', '#C1121F'], ['glacier', 'Glacier', '#D5DBE3'], ['aurora', 'Aurora green', '#1F5C4A']];
        return `<section class="nc-config" data-picker data-paint="signal">
  <div class="nc-config-head"><p class="nc-h">Make it yours</p><p data-out="Nocturne GT in {paint}. From €148,000.">Nocturne GT in Signal red. From €148,000.</p></div>
  <span class="nc-config-car"><svg viewBox="0 0 640 220"><use href="#i-car"/></svg></span>
  <div class="nc-paints" role="group" aria-label="Paint colour">${paints.map(([v, l, c]) => `<button type="button" data-pick="paint" data-val="${v}" data-label="${l}" aria-pressed="${v === 'signal'}" style="--sw:${c}"><i></i>${l}</button>`).join('')}</div>
</section>
<section class="nc-grid">
  <div><b>2.9 s</b><span>0 to 100 km/h, with launch control</span></div>
  <div><b>640 km</b><span>Range on a single charge (WLTP, concept figure)</span></div>
  <div><b>18 min</b><span>10 to 80% on a 350 kW charger</span></div>
  <div><b>4 seats</b><span>Real luggage space for the long way home</span></div>
</section>
<section class="nc-drive"><p class="nc-h">Feel it at night.</p><button type="button" class="nc-book" data-demo="Request received. This is a concept demo, so no drive was booked.">Book a test drive</button></section>
<footer class="cx-foot nc-foot">Nocturne GT is a concept project designed by bynourharidy. The car, specifications and prices are fictional.</footer>`;
      }
    },
    {
      slug: 'linea', name: 'Linea Residences', industry: 'Real estate', font: "'Cormorant Garamond', Georgia, serif", word: "'Cormorant Garamond', serif",
      notes: [['Architecture as the hero', 'The tower is drawn in line, and its windows light up floor by floor.'], ['Plans you can explore', 'Switch between layouts before you ever book a viewing.'], ['Scarcity, told honestly', 'Live availability, without pushy countdown timers.']],
      hero() {
        return `<section class="cx-hero ln-hero">
  <nav class="ln-nav"><span class="ln-logo">Linea</span><span class="ln-links"><span>Residences</span><span>Plans</span><span>Neighbourhood</span></span><span class="ln-cta">Book a viewing</span></nav>
  <span class="ln-grid"></span>
  <div class="ln-copy"><p class="ln-title">Forty-two residences above the river.</p><p class="ln-sub">One, two and three bedroom homes with floor-to-ceiling glass. Completion autumn 2027.</p><span class="ln-avail">9 residences remaining</span></div>
  <span class="ln-tower">${tower('ln-svg')}</span>
  <p class="ln-scale"><span>Level 12</span><span>Level 1</span></p>
</section>`;
      },
      page() {
        const plans = {
          1: [[2, 2, 190, 206, 'Living and kitchen'], [192, 2, 126, 120, 'Bedroom'], [192, 122, 126, 86, 'Bath']],
          2: [[2, 2, 170, 206, 'Living and kitchen'], [172, 2, 146, 100, 'Bedroom one'], [172, 102, 86, 106, 'Bedroom two'], [258, 102, 60, 106, 'Bath']],
          3: [[2, 2, 140, 130, 'Living'], [2, 132, 140, 76, 'Kitchen'], [142, 2, 176, 70, 'Main bedroom'], [142, 72, 88, 70, 'Bedroom two'], [230, 72, 88, 70, 'Bedroom three'], [142, 142, 176, 66, 'Baths']]
        };
        return `<section class="ln-plans" data-picker data-beds="2">
  <div class="ln-plans-copy">
    <p class="ln-h">Choose your plan</p>
    <div class="ln-tabs" role="group" aria-label="Bedrooms">${['1', '2', '3'].map((v) => `<button type="button" data-pick="beds" data-val="${v}" aria-pressed="${v === '2'}">${v} bedroom</button>`).join('')}</div>
    <dl class="ln-facts"><div><dt>Area</dt><dd class="b1">68 m²</dd><dd class="b2">96 m²</dd><dd class="b3">142 m²</dd></div><div><dt>From</dt><dd class="b1">$410,000</dd><dd class="b2">$640,000</dd><dd class="b3">$980,000</dd></div><div><dt>Available</dt><dd class="b1">4 homes</dd><dd class="b2">3 homes</dd><dd class="b3">2 homes</dd></div></dl>
  </div>
  <div class="ln-plan"><div class="b1">${plan(plans[1])}</div><div class="b2">${plan(plans[2])}</div><div class="b3">${plan(plans[3])}</div></div>
</section>
<section class="ln-amen"><p class="ln-h">Life at Linea</p><ul><li>Rooftop pool facing the river</li><li>Residents' library and study rooms</li><li>Underground parking with chargers</li><li>Concierge from 7am to midnight</li></ul><button type="button" class="ln-book" data-demo="Thank you. This is a concept demo, so no viewing was booked.">Book a private viewing</button></section>
<footer class="cx-foot ln-foot">Linea Residences is a concept project designed by bynourharidy. The building, prices and availability are fictional.</footer>`;
      }
    },
    {
      slug: 'pulp', name: 'Pulp', industry: 'E-commerce', font: "'Bowlby One', Impact, sans-serif", word: "'Bowlby One', sans-serif",
      notes: [['Shopping that feels like a snack', 'Add to cart in one tap, with a cart that reacts.'], ['Products as characters', 'Each juice gets its own colour, sticker and voice.'], ['Repeat orders built in', 'Bundles and subscriptions sit right beside each product.']],
      hero() {
        return `<section class="cx-hero pp-hero">
  <nav class="pp-nav"><span class="pp-logo">pulp</span><span class="pp-links"><span>Shop</span><span>Bundles</span><span>Subscribe</span></span><span class="pp-cart">Cart <b data-cart-count>0</b></span></nav>
  <p class="pp-title">Cold-pressed.<br>Hot right now.</p>
  <div class="pp-bottles"><span class="pp-b pp-b1"><svg viewBox="0 0 100 240"><use href="#i-bottle"/></svg></span><span class="pp-b pp-b2"><svg viewBox="0 0 100 240"><use href="#i-bottle"/></svg></span><span class="pp-b pp-b3"><svg viewBox="0 0 100 240"><use href="#i-bottle"/></svg></span></div>
  <span class="pp-sticker pp-s1">No added sugar</span><span class="pp-sticker pp-s2">Pressed this morning</span>
  <div class="pp-buy"><span class="pp-price">From 4.50</span><span class="pp-shop">Shop the fridge</span></div>
</section>`;
      },
      page() {
        const items = [['Green Machine', 'Kale, apple, cucumber, ginger', '4.50', 'g'], ['Sunrise', 'Orange, carrot, turmeric', '4.50', 'o'], ['Pink Drink', 'Beetroot, berries, lime', '5.00', 'p'], ['Cloud', 'Coconut, pineapple, mint', '5.50', 'c']];
        return `<section class="pp-shop-sec">
  <div class="pp-shop-head"><p class="pp-h">The fridge</p><p class="pp-toast" data-cart-toast aria-live="polite">Pressed at 6am, at your door by lunch.</p></div>
  <div class="pp-grid">${items.map(([n, d, p, k]) => `<article class="pp-item pp-${k}"><span class="pp-item-img"><svg viewBox="0 0 100 240"><use href="#i-bottle"/></svg></span><p class="pp-item-name">${n}</p><p class="pp-item-desc">${d}</p><div class="pp-item-row"><span>${p}</span><button type="button" data-add="${n}">Add</button></div></article>`).join('')}</div>
</section>
<section class="pp-bundle"><p class="pp-h">Build a six-pack, save 15%.</p><p>Mix any six. Pause or skip deliveries whenever you like.</p></section>
<footer class="cx-foot pp-foot">Pulp is a concept project designed by bynourharidy. The brand, products and prices are fictional, and nothing is for sale.</footer>`;
      }
    },
    {
      slug: 'parallel', name: 'Parallel', industry: 'Technology and startups', font: "'Sora', system-ui, sans-serif", word: "'Sora', sans-serif",
      notes: [['Product first', 'The interface is the hero, so visitors understand it in seconds.'], ['Pricing without a calculator', 'Two plans, one toggle, no surprises.'], ['Calm and technical', 'Clean type and generous space for a complicated product.']],
      hero() {
        const bars = [38, 44, 40, 92, 58, 46, 42];
        return `<section class="cx-hero pl-hero">
  <nav class="pl-nav"><span class="pl-logo"><i></i>Parallel</span><span class="pl-links"><span>Product</span><span>Customers</span><span>Pricing</span><span>Docs</span></span><span class="pl-cta">Start free</span></nav>
  <div class="pl-copy"><p class="pl-badge">New: answers from your own data</p><p class="pl-title">Operations that run themselves.</p><p class="pl-sub">Parallel connects your tools, spots what's off and fixes it before Monday's meeting.</p><div class="pl-btns"><span class="pl-b1">Start free</span><span class="pl-b2">Book a demo</span></div></div>
  <div class="pl-app">
    <div class="pl-side"><i></i><i></i><i></i><i></i><i></i></div>
    <div class="pl-main">
      <p class="pl-ask">Ask Parallel: why did refunds jump on Tuesday?</p>
      <div class="pl-answer"><p><b>Refunds rose 18% on Tuesday.</b> Most came from one courier running late in Giza.</p><div class="pl-bars">${bars.map((h, i) => `<i style="--h:${h}%;--i:${i}"></i>`).join('')}</div><p class="pl-days"><span>Sat</span><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span></p></div>
    </div>
    <p class="pl-toast"><i></i>Courier issue flagged to the ops team</p>
  </div>
</section>`;
      },
      page() {
        return `<section class="pl-feats">
  <div><b>Connect</b><p>Plug in your store, payments, support desk and spreadsheets in a few clicks.</p></div>
  <div><b>Notice</b><p>Parallel watches every number and tells you in plain words when something changes.</p></div>
  <div><b>Act</b><p>Approve a fix once and Parallel runs it every time the problem comes back.</p></div>
</section>
<section class="pl-pricing" data-picker data-billing="monthly">
  <div class="pl-pricing-head"><p class="pl-h">Simple pricing</p><div class="pl-toggle" role="group" aria-label="Billing period"><button type="button" data-pick="billing" data-val="monthly" aria-pressed="true">Monthly</button><button type="button" data-pick="billing" data-val="yearly" aria-pressed="false">Yearly, save 20%</button></div></div>
  <div class="pl-plans">
    <div class="pl-plan"><p>Team</p><b><span class="m">$49</span><span class="y">$39</span></b><small>per month, up to 10 people</small></div>
    <div class="pl-plan pl-plan-hi"><p>Company</p><b><span class="m">$199</span><span class="y">$159</span></b><small>per month, unlimited people and automations</small></div>
  </div>
</section>
<footer class="cx-foot pl-foot">Parallel is a concept project designed by bynourharidy. The product, data and prices are fictional.</footer>`;
      }
    },
    {
      slug: 'salma', name: 'Salma Idris', industry: 'Personal brands', font: "'Syne', system-ui, sans-serif", word: "'Syne', sans-serif",
      notes: [['A portfolio like a darkroom', 'Contact sheets and safelight red instead of a grid of thumbnails.'], ['Work that develops', 'Frames shift from monochrome to full colour as you look at them.'], ['Commissions up front', 'One clear way to hire her on every page.']],
      hero() {
        const frames = ['14A', '15', '15A', '16', '16A', '17', '17A', '18', '18A', '19', '19A', '20'];
        return `<section class="cx-hero si-hero">
  <nav class="si-nav"><span class="si-logo">Salma Idris</span><span class="si-links"><span>Films</span><span>Stills</span><span>About</span><span>Contact</span></span></nav>
  <p class="si-name">Salma<br>Idris</p>
  <p class="si-now"><b>New film</b> Salt, 2026. Watch the trailer</p>
  <p class="si-role">Director and photographer. Based in Cairo, working wherever the story is.</p>
  <div class="si-sheet">${frames.map((f, i) => `<span class="si-f si-f${i + 1}"><i></i><em>${f}</em></span>`).join('')}</div>
  <svg class="si-circle" viewBox="0 0 140 110" aria-hidden="true"><path d="M70 8C30 6 6 30 8 58c2 30 34 46 66 44 34-2 58-22 56-50C128 22 98 6 62 10"/></svg>
  <span class="si-cta">Commission Salma</span>
</section>`;
      },
      page() {
        const work = [['Salt', 'Short film', '2026', 'w1'], ['The Last Tram', 'Documentary', '2025', 'w2'], ['Atlas', 'Campaign, stills', '2025', 'w3'], ['Nightshift', 'Music video', '2024', 'w4'], ['Dust and Gold', 'Editorial, stills', '2024', 'w5']];
        return `<section class="si-work"><p class="si-h">Selected work</p><ul>${work.map(([t, k, y, c]) => `<li class="${c}"><span class="si-w-t">${t}</span><span class="si-w-k">${k}</span><span class="si-w-y">${y}</span><i class="si-w-img"></i></li>`).join('')}</ul></section>
<section class="si-about"><p>I make pictures about people at the edges of the frame: night workers, small towns, families who don't usually get photographed. Available for films, campaigns and editorial worldwide.</p><button type="button" class="si-hire" data-demo="Thanks. This is a concept demo, so no message was sent.">Commission Salma</button></section>
<footer class="cx-foot si-foot">Salma Idris is a fictional person. This portfolio is a concept project designed by bynourharidy.</footer>`;
      }
    }
  ];

  /* ---------- Industry themes for the "what could your business look like" switcher ---------- */
  const art = {
    plate: () => '<svg viewBox="0 0 220 240"><use href="#i-plate"/></svg>',
    fashion: () => '<span class="tfa-arch"><svg viewBox="0 0 200 400"><use href="#i-figure"/></svg></span>',
    car: () => '<svg viewBox="0 0 640 220"><use href="#i-car"/></svg>',
    tower: () => tower('tfa-tower'),
    stones: () => '<svg viewBox="0 0 200 230"><use href="#i-stones"/></svg>',
    ui: () => '<span class="tfa-ui"><span class="tfa-card tfa-c1"><i></i><i></i><i></i></span><span class="tfa-card tfa-c2"><b>Automation ran</b><i></i><i></i></span><span class="tfa-card tfa-c3"><i style="--h:40%"></i><i style="--h:65%"></i><i style="--h:50%"></i><i style="--h:90%"></i><i style="--h:70%"></i></span></span>'
  };

  const THEMES = {
    restaurant: {
      sample: 'Saffron House', url: 'saffronhouse.com', kick: 'Charcoal kitchen, est. 2026', h: '{name}. Slow-cooked, loud and open late.', sub: "Charcoal grills, family recipes and a table that's waiting for you.", cta: 'Book a table', menu: ['Menu', 'Story', 'Visit'],
      feats: [['Tonight', 'Lamb shoulder, 14 hours over oak'], ['Seats', '42 inside, 20 on the terrace'], ['Open', 'Tuesday to Sunday, until 1am']],
      vars: { page: '#FFE4C2', ink: '#2A0F08', acc: '#E8412C', on: '#FFF4E6', sbg: '#E8412C', sink: '#FFF1DE', sacc: '#FFB627', son: '#2A0F08', display: "'Shrikhand', Georgia, serif", weight: '400', style: 'normal', case: 'none', track: '0em', radius: '28px' },
      art: 'plate', type: 'Business website'
    },
    fashion: {
      sample: 'Atelier Rive', url: 'atelierrive.com', kick: 'Autumn Winter 2027', h: '{name}', sub: 'Tailoring for the quiet hours. Made by hand, in small numbers.', cta: 'Discover the collection', menu: ['Collections', 'Atelier', 'Appointments'],
      feats: [['Look 04', 'Wool crepe column coat'], ['Atelier', 'Forty hours of work in every piece'], ['Private', 'Fittings by appointment only']],
      vars: { page: '#EFEAE3', ink: '#141212', acc: '#141212', on: '#EFEAE3', sbg: '#FFFFFF', sink: '#141212', sacc: '#6E1423', son: '#FFFFFF', display: "'Bodoni Moda', Didot, serif", weight: '400', style: 'italic', case: 'uppercase', track: '.04em', radius: '0px' },
      art: 'fashion', type: 'Online store'
    },
    automotive: {
      sample: 'Kinetic Motors', url: 'kineticmotors.com', kick: 'All-electric. All-wheel drive.', h: '{name}. Built for the long way home.', sub: 'Zero to 100 in 3.1 seconds, and quiet enough to hear the road.', cta: 'Book a test drive', menu: ['Models', 'Configure', 'Charging'],
      feats: [['3.1 s', '0 to 100 km/h'], ['610 km', 'Range on one charge'], ['18 min', '10 to 80% charge']],
      vars: { page: '#0B0C11', ink: '#EEF1F6', acc: '#FF2D3D', on: '#FFFFFF', sbg: '#05060A', sink: '#EEF1F6', sacc: '#FF2D3D', son: '#FFFFFF', display: "'Big Shoulders Display', Impact, sans-serif", weight: '900', style: 'normal', case: 'uppercase', track: '.01em', radius: '3px' },
      art: 'car', type: 'Business website'
    },
    realestate: {
      sample: 'Stonegate Estates', url: 'stonegate.homes', kick: 'Riverside, phase two', h: '{name}. Homes drawn with light.', sub: 'One to three bedroom residences with floor-to-ceiling views. Completion autumn 2027.', cta: 'Book a private viewing', menu: ['Residences', 'Plans', 'Location'],
      feats: [['42', 'Residences in phase two'], ['96 m²', 'Average floor plan'], ['9 left', 'Homes still available']],
      vars: { page: '#E7E1D7', ink: '#23211E', acc: '#23211E', on: '#E7E1D7', sbg: '#F3EFE8', sink: '#23211E', sacc: '#9C7A4E', son: '#FFFFFF', display: "'Cormorant Garamond', Georgia, serif", weight: '300', style: 'normal', case: 'none', track: '-.01em', radius: '0px' },
      art: 'tower', type: 'Business website'
    },
    wellness: {
      sample: 'Still Water Spa', url: 'stillwater.spa', kick: 'Day spa and bathhouse', h: '{name}. Breathe out, finally.', sub: 'Hammam, massage and a slow afternoon in warm water. Book in under a minute.', cta: 'Book a treatment', menu: ['Treatments', 'Bathhouse', 'Gift cards'],
      feats: [['90 min', 'Signature hammam ritual'], ['Daily', 'Open 9am to 10pm'], ['Gifts', 'Send someone an afternoon off']],
      vars: { page: '#DCE7DD', ink: '#1F3A2F', acc: '#1F3A2F', on: '#F4F8F4', sbg: '#F4F1EA', sink: '#1F3A2F', sacc: '#B5654D', son: '#FFFFFF', display: "'Cormorant Garamond', Georgia, serif", weight: '500', style: 'italic', case: 'none', track: '0em', radius: '999px' },
      art: 'stones', type: 'Business website'
    },
    tech: {
      sample: 'Orbitr', url: 'orbitr.app', kick: 'Now in public beta', h: '{name} turns busywork into one click.', sub: 'Connect your tools, describe the job in plain words and let it run.', cta: 'Start free', menu: ['Product', 'Pricing', 'Docs'],
      feats: [['2 min', 'Average setup time'], ['140+', 'Tools it connects to'], ['Free', 'For teams of up to three']],
      vars: { page: '#E9EDFF', ink: '#0B1033', acc: '#3D5AFE', on: '#FFFFFF', sbg: '#FFFFFF', sink: '#0B1033', sacc: '#3D5AFE', son: '#FFFFFF', display: "'Sora', system-ui, sans-serif", weight: '600', style: 'normal', case: 'none', track: '-.03em', radius: '12px' },
      art: 'ui', type: 'Landing page'
    }
  };

  window.BNH = { SPRITE, CONCEPTS, THEMES, art, tower };
})();
