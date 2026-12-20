// Beezy Bot (demo): answers from the site's own posted facts only. No AI, no network calls.
(() => {
  const TEL = '<a href="tel:+19548644847">(954) 864-4847</a>';
  const MAP = 'https://www.google.com/maps/search/?api=1&query=1910+SW+100th+Ter+Bay+H+Miramar+FL+33025';
  const KB = [
    { q: 'Where are you?', k: ['where', 'address', 'location', 'lot', 'direction', 'located'],
      a: `Our lot is at 1910 SW 100th Ter, Bay H, Miramar, FL 33025. <a href="${MAP}" rel="noopener">Get directions</a>. Call ${TEL} before you come so someone is on site.` },
    { q: 'How much does it cost?', k: ['cost', 'price', 'how much', 'rate', 'fee', 'charge', 'storage'],
      a: `$175 base tow or release, plus a service fee dispatch quotes up front, plus $29 per day if the car is in storage. <a href="/#prices">Estimate your total</a>.` },
    { q: 'Are you open now?', k: ['open', 'hours', 'close', 'night', 'weekend', 'holiday', 'now'],
      a: `Yes, Beezy dispatches 24 hours, 7 days. For an impound release, call ${TEL} first. After-hours releases may add the service fee.` },
    { q: 'My car was towed', k: ['towed', 'impound', 'get my car', 'pick up', 'pickup', 'release'],
      a: `Call ${TEL} to confirm we have it, your total and how to pay. Then see <a href="/impound/">what to bring</a>.` },
    { q: 'What do I bring?', k: ['bring', 'id', 'documents', 'paperwork', 'registration', 'letter', 'authoriz'],
      a: `Usually photo ID and registration or title. If you're not the owner, bring a signed authorization letter (it may need a notary). <a href="/impound/">Build your checklist</a>.` },
    { q: 'How can I pay?', k: ['pay', 'card', 'cash', 'zelle', 'credit'],
      a: `Ask dispatch on the call. Cards may only be accepted from the registered owner and may carry a surcharge, so bring a cash or Zelle backup.` },
    { q: 'I need a tow', k: ['tow', 'broke', 'breakdown', 'stuck', 'accident', 'jump', 'battery', 'lockout', 'locked', 'flat', 'tire', 'winch'],
      a: `Call or text dispatch at ${TEL}, any hour. Or <a href="/#request">fill in the request</a> and tap "Text it in".` },
    { q: 'I manage a property', k: ['hoa', 'condo', 'property', 'manager', 'contract', 'enforcement', 'apartment'],
      a: `Beezy does contract parking enforcement for HOAs, condos, apartments and commercial lots. <a href="/property-managers/#walkthrough">Request a walk-through</a> or call ${TEL}.` }
  ];
  const FALLBACK = `I'm not sure about that one. Dispatch can help any hour: ${TEL}.`;

  // Styles live in /assets/styles.css (CSP blocks inline styles).

  const btn = document.createElement('button');
  btn.className = 'bb-btn'; btn.type = 'button'; btn.textContent = '💬 Ask Beezy Bot';
  btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'bb-panel');

  const panel = document.createElement('div');
  panel.className = 'bb-panel'; panel.id = 'bb-panel'; panel.hidden = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Beezy Bot');
  panel.innerHTML = `
    <div class="bb-head"><span>💬 Beezy Bot · 24/7</span><button type="button" aria-label="Close">×</button></div>
    <div class="bb-log" aria-live="polite"></div>
    <div class="bb-chips"></div>
    <form class="bb-form"><input aria-label="Type your question" placeholder="Ask about price, hours, location…" autocomplete="off"><button>Ask</button></form>
    <p class="bb-note">Answers come from Beezy's posted info. For anything else, call dispatch.</p>`;
  document.body.append(btn, panel);

  const log = panel.querySelector('.bb-log');
  const say = (html, who) => {
    const m = document.createElement('div');
    m.className = 'bb-msg ' + (who === 'me' ? 'bb-me' : 'bb-bot');
    if (who === 'me') m.textContent = html; else m.innerHTML = html;
    log.appendChild(m); log.scrollTop = log.scrollHeight;
  };
  const answer = text => {
    const t = text.toLowerCase();
    let best = null, score = 0;
    KB.forEach(e => { const s = e.k.filter(k => t.includes(k)).length; if (s > score) { score = s; best = e; } });
    return best ? best.a : FALLBACK;
  };
  const ask = text => { say(text, 'me'); setTimeout(() => say(answer(text)), 250); };

  const chips = panel.querySelector('.bb-chips');
  KB.slice(0, 5).forEach(e => {
    const c = document.createElement('button'); c.type = 'button'; c.textContent = e.q;
    c.onclick = () => ask(e.q); chips.appendChild(c);
  });

  const open = v => {
    panel.hidden = !v; btn.hidden = v; btn.setAttribute('aria-expanded', String(v));
    if (v) {
      if (!log.children.length) say(`Hi! I'm Beezy Bot. Ask me where the lot is, what it costs, or what to bring. Need a truck now? Call ${TEL}.`);
      panel.querySelector('input').focus();
    } else btn.focus();
  };
  btn.onclick = () => open(true);
  panel.querySelector('.bb-head button').onclick = () => open(false);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) open(false); });
  panel.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    const i = e.target.querySelector('input'); const v = i.value.trim();
    if (v) { ask(v); i.value = ''; }
  });
})();
