/* Contact form, dressed as an AI chat window. Shared by the home page and every case page:
   each has an empty <div class="ai" data-chat> that this fills. It only looks like an AI.
   Sending posts to /api/contact (functions/api/contact.js), which checks it for spam and passes
   it to n8n, which posts it in the Bamops Slack channel. If that fails, the reply offers the
   same message as a pre-filled email instead. On a case page the greeting mentions that case. */
(() => {
  'use strict';
  const mount = document.querySelector('[data-chat]');
  if (!mount) return;

  const G = window.gsap;
  const MOTION = !!G && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MAIL = 'contact@bamops.co.uk';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const SKILLS = [
    { id: 'automation', name: 'Automation', note: 'the boring bits, gone' },
    { id: 'ai', name: 'AI & agents', note: 'the actually useful kind' },
    { id: 'web', name: 'Web apps', note: 'front to back' },
    { id: 'internal', name: 'Internal tools', note: 'what your team runs on' },
    { id: 'integrations', name: 'Integrations', note: 'make A talk to B' },
    { id: 'data', name: 'Data & dashboards', note: 'numbers, finally honest' },
    { id: 'ab', name: 'A/B testing', note: 'B, probably' },
    { id: 'rescue', name: 'Rescue mission', note: 'someone else\'s code' },
  ];

  const slug = document.body.dataset.case;
  const about = slug && typeof CASES !== 'undefined' ? CASES.find((c) => c.slug === slug) : null;
  const greeting = about
    ? `Liked ${esc(about.name)}? Drop a message into the Bamops team chat. Add the skills you're after and someone in the group will pick it up. Usually within a working day.`
    : 'Hi. Drop a message into the Bamops team chat. Add the skills you\'re after, describe the mess, and someone in the group will pick it up. Usually within a working day.';

  const AV = '<span class="ai-av" aria-hidden="true"><img src="/assets/bamops-mark-for-dark-bg.svg" alt="" width="13" height="17"></span>';

  mount.innerHTML = `<div class="case-top"><i></i><i></i><i></i><span>bamops · team chat</span><span>humans online</span></div>
  <div class="ai-thread" role="log" aria-live="polite">
    <div class="ai-msg">${AV}<p>${greeting}</p></div>
  </div>
  <form class="ai-box" novalidate>
    <label class="hp" aria-hidden="true">Leave this empty<input type="text" name="bm_hp" tabindex="-1" autocomplete="off"></label>
    <div class="ai-reply">
      <div class="ai-field">
        <label for="ai-name">name</label>
        <input id="ai-name" name="name" type="text" autocomplete="name" maxlength="100" placeholder="who's asking?">
      </div>
      <div class="ai-field">
        <label for="ai-email">email</label>
        <input id="ai-email" name="email" type="email" autocomplete="email" maxlength="200" placeholder="company email preferred">
      </div>
    </div>
    <div class="ai-chips"></div>
    <label class="sr" for="ai-text">Your message</label>
    <textarea id="ai-text" name="message" rows="2" maxlength="5000" placeholder="Describe the problem. The awkward ones especially."></textarea>
    <div class="ai-tools">
      <button type="button" class="ai-tool ai-plus" aria-label="Upload media">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M8 3v10M3 8h10"/></svg>
      </button>
      <div class="ai-skills">
        <button type="button" class="ai-tool" aria-expanded="false" aria-controls="ai-pop">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M8 2l1.5 4.5L14 8l-4.5 1.5L8 14l-1.5-4.5L2 8l4.5-1.5z"/></svg>
          <span>Skills</span>
        </button>
        <div class="ai-pop" id="ai-pop" role="group" aria-label="What do you need from us?" hidden>
          <p class="lbl">What do you need from us?</p>
          <div>${SKILLS.map((s) => `<label>
            <input type="checkbox" value="${s.id}"><span><b>${s.name}</b><small>${s.note}</small></span>
          </label>`).join('')}</div>
        </div>
      </div>
      <span class="ai-model">humans-1.0</span>
      <button type="submit" class="ai-send" aria-label="Send to Bamops chat">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13V3M3.5 7.5L8 3l4.5 4.5"/></svg>
      </button>
    </div>
    <p class="ai-toast" role="status"></p>
  </form>
  <p class="ai-fine">Bamops can make mistakes. Never the same one twice.<br>How we use your details: <a href="/privacy-policy">privacy policy</a>.</p>`;

  const $ = (s) => mount.querySelector(s);
  const form = $('.ai-box');
  const text = $('#ai-text');
  const nameIn = $('#ai-name');
  const emailIn = $('#ai-email');
  const chips = $('.ai-chips');
  const thread = $('.ai-thread');
  const pop = $('.ai-pop');
  const skillsBtn = $('.ai-skills > button');
  const toastEl = $('.ai-toast');
  const send = $('.ai-send');
  const plus = $('.ai-plus');
  const picked = new Set();

  const chip = (s, removable) => `<span class="ai-chip">${s.name}${removable
    ? `<button type="button" data-id="${s.id}" aria-label="Remove ${s.name}">×</button>` : ''}</span>`;
  const pickedSkills = () => SKILLS.filter((s) => picked.has(s.id));

  function renderChips() {
    chips.innerHTML = pickedSkills().map((s) => chip(s, true)).join('');
    pop.querySelectorAll('input').forEach((i) => (i.checked = picked.has(i.value)));
  }

  function setPop(on) {
    pop.hidden = !on;
    skillsBtn.setAttribute('aria-expanded', String(on));
    if (on) pop.querySelector('input').focus();
  }

  skillsBtn.addEventListener('click', () => setPop(pop.hidden));
  pop.addEventListener('change', (e) => {
    if (e.target.checked) picked.add(e.target.value); else picked.delete(e.target.value);
    renderChips();
  });
  chips.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    picked.delete(b.dataset.id);
    renderChips();
    text.focus();
  });
  document.addEventListener('click', (e) => {
    if (!pop.hidden && !e.target.closest('.ai-skills')) setPop(false);
  });
  $('.ai-skills').addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !pop.hidden) { e.stopPropagation(); setPop(false); skillsBtn.focus(); }
  });

  let toastT;
  function toast(html, ms = 2800) {
    toastEl.innerHTML = html;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => { toastEl.classList.remove('on'); plus.classList.remove('nope'); }, ms);
  }

  plus.addEventListener('click', () => {
    plus.classList.add('nope');
    toast('This is not a real AI screen. <b>Chill.</b>');
  });

  // Grows with the message, the way every chat box does, up to the cap in the stylesheet.
  const fit = () => { text.style.height = 'auto'; text.style.height = text.scrollHeight + 'px'; };
  const syncSend = () => send.classList.toggle('idle', !text.value.trim());
  text.addEventListener('input', () => { fit(); syncSend(); });
  text.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
  });
  syncSend();

  function say(html, cls) {
    const el = document.createElement('div');
    el.className = cls;
    el.innerHTML = html;
    thread.appendChild(el);
    thread.scrollTop = thread.scrollHeight;
    if (MOTION) G.fromTo(el, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .3, ease: 'power2.out' });
    return el;
  }
  const bot = (inner) => say(AV + inner, 'ai-msg');
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // Anti-spam: a signed token from /api/contact, fetched the first time someone touches the
  // form and reused for 23 hours. The server drops anything sent under 3s after its token
  // (a script), so a very quick human just waits out the rest before sending.
  let token = '';
  let tokenAt = 0;
  let tokenP = null;
  function prep() {
    if (token && Date.now() - tokenAt < 23 * 3600e3) return Promise.resolve();
    if (!tokenP) {
      tokenP = fetch('/api/contact', { cache: 'no-store' })
        .then((r) => r.json())
        .then((out) => { if (out && out.token) { token = out.token; tokenAt = Date.now(); } })
        .catch(() => {})
        .finally(() => { tokenP = null; });
    }
    return tokenP;
  }
  form.addEventListener('focusin', prep, { once: true });

  let sending = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending) return;
    const msg = text.value.trim();
    const name = nameIn.value.trim();
    const email = emailIn.value.trim();
    if (!name) { toast('A name, please. "Hey you" feels cold.'); nameIn.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast('We\'ll need an email so the group can reply. The pigeon retired.');
      emailIn.focus();
      return;
    }
    if (!msg) { toast('Type something first. We\'re good, not psychic.'); text.focus(); return; }

    const skills = pickedSkills();
    say(`${skills.length ? `<div class="ai-chips">${skills.map((s) => chip(s)).join('')}</div>` : ''}` +
      `<p>${esc(msg)}</p><small>${esc(name)} · ${esc(email)}</small>`, 'ai-me');

    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      about ? `Came from: ${about.name} case file` : '',
      skills.length ? `Skills: ${skills.map((s) => s.name).join(', ')}` : '',
      '',
      msg,
    ].filter((l, i) => l || i > 3).join('\n');
    const subject = `Bamops chat · ${name}${about ? ` (re: ${about.name})` : ''}`;
    const href = `mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const payload = {
      name, email, message: msg,
      skills: skills.map((s) => s.id),
      case: about ? about.name : '',
      bm_hp: form.elements.bm_hp.value,
    };

    text.value = ''; fit(); syncSend();
    picked.clear(); renderChips();

    sending = true;
    send.disabled = true;
    const thinking = bot('<div class="ai-dots" aria-label="Sending"><i></i><i></i><i></i></div>');
    const started = Date.now();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 35000); // the server retries n8n for up to ~27s
    let out = {};
    let ok = false;
    try {
      await prep();
      const wait = tokenAt + 3300 - Date.now();
      if (token && wait > 0) await sleep(wait);
      payload.bm_t = token;
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      out = await res.json().catch(() => ({}));
      ok = res.ok && out.ok === true;
      if (res.status === 400) token = ''; // maybe a stale token: fetch a fresh one next time
    } catch {
      // network error or timeout: handled as a failure below
    } finally {
      clearTimeout(timer);
    }
    // Keep the dots up for a beat, so it reads as a reply rather than a flash.
    const left = (MOTION ? 1100 : 0) - (Date.now() - started);
    if (left > 0) await sleep(left);
    thinking.remove();
    sending = false;
    send.disabled = false;

    if (ok) {
      bot('<p>Dropped into the Bamops team chat. Someone in the group will pick it up, usually within a working day.</p>');
      return;
    }
    // Not sent: put their words back so nothing is lost, and turn the address into a
    // pre-filled email so there's always a way through.
    if (!text.value.trim()) {
      text.value = msg; fit(); syncSend();
      skills.forEach((s) => picked.add(s.id)); renderChips();
    }
    const why = typeof out.message === 'string' && out.message
      ? out.message
      : `That didn't reach the team chat. Try again in a minute, or email ${MAIL}.`;
    bot(`<p>${esc(why).replace(MAIL, `<a href="${esc(href)}">${MAIL}</a>`)}</p>`);
  });
})();
