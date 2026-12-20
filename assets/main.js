// Beezy Towing site script. No tracking; only third-party script is Cloudflare Turnstile.

// Posted rates (owner-approved values from the concept).
const RATES = { base: 175, storagePerDay: 29 };
const DEMO = true;
const DISPATCH_SMS = '+19548644847';
const money = n => '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 });

// ---- Estimator ----
const est = document.getElementById('estimator');
if (est) {
  const calc = () => {
    const days = +est.days.value || 0;
    const fee = Math.max(0, +est.fee.value || 0);
    const total = RATES.base + days * RATES.storagePerDay + fee;
    const note = est.when.value === 'after' && fee === 0 ? ' + after-hours fee' : '';
    est.total.value = money(total) + note;
  };
  est.addEventListener('input', calc);
  est.addEventListener('change', calc);
  est.addEventListener('submit', e => e.preventDefault());
  calc();
}

// ---- "What happened?" tiles preselect the service ----
document.querySelectorAll('.path[data-service]').forEach(a => {
  a.addEventListener('click', () => {
    const sel = document.querySelector('#dispatch-form select[name=service]');
    if (sel) sel.value = a.dataset.service;
  });
});

// ---- Dispatch form: build a text message, or send online ----
const dForm = document.getElementById('dispatch-form');
const summary = f => {
  const d = Object.fromEntries(new FormData(f));
  return [
    `Beezy request: ${d.service}`,
    d.name && `Name: ${d.name}`,
    d.phone && `Callback: ${d.phone}`,
    d.vehicle && `Vehicle: ${d.vehicle} (${d.vtype}, ${d.condition})`,
    d.location && `Pickup: ${d.location}`,
    d.destination && `Going to: ${d.destination}`,
    d.notes && `Notes: ${d.notes}`
  ].filter(Boolean).join('\n');
};
if (dForm) {
  const textIt = document.getElementById('text-it');
  const sep = /iPhone|iPad|Mac/.test(navigator.userAgent) ? '&' : '?';
  const refresh = () => { textIt.href = `sms:${DISPATCH_SMS}${sep}body=${encodeURIComponent(summary(dForm))}`; };
  dForm.addEventListener('input', refresh);
  dForm.addEventListener('change', refresh);
  refresh();

  const locBtn = document.getElementById('use-location');
  if ('geolocation' in navigator) {
    locBtn.addEventListener('click', () => {
      locBtn.textContent = 'Finding you…';
      navigator.geolocation.getCurrentPosition(p => {
        const f = dForm.location;
        const gps = `GPS ${p.coords.latitude.toFixed(5)}, ${p.coords.longitude.toFixed(5)}`;
        f.value = f.value ? `${f.value} (${gps})` : gps;
        locBtn.textContent = '📍 Location added';
        refresh();
      }, () => { locBtn.textContent = 'Could not get location. Please type it.'; },
      { enableHighAccuracy: true, timeout: 10000 });
    });
  } else { locBtn.hidden = true; }
}

// ---- Online submit (both forms) -> Netlify Function with Turnstile ----
document.querySelectorAll('#dispatch-form, #pm-form').forEach(form => {
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const status = form.querySelector('.form-status');
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const btn = form.querySelector('button[type=submit]');
    if (DEMO) { status.textContent = 'Demo: on the live site this goes straight to Beezy dispatch.'; return; }
    btn.disabled = true;
    status.textContent = 'Sending…';
    try {
      const res = await fetch('/.netlify/functions/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = 'Sent. Dispatch will call you back. If it is urgent, call (954) 864-4847 now.';
    } catch {
      status.textContent = 'That did not send. Please call or text (954) 864-4847.';
    } finally {
      btn.disabled = false;
      if (window.turnstile) window.turnstile.reset();
    }
  });
});

// ---- Impound pickup checklist builder ----
const ck = document.getElementById('checklist-form');
if (ck) {
  const list = document.getElementById('checklist');
  const build = () => {
    const who = ck.who.value, pay = ck.pay.value;
    const items = ['Call (954) 864-4847 first: confirm someone is on site, your total, and accepted payment.'];
    if (who === 'owner') items.push('Your valid photo ID', 'Vehicle registration or title in your name');
    if (who === 'agent') items.push('Your valid photo ID', "Authorization letter signed by the registered owner (ask if it must be notarized)", "Copy of the owner's photo ID", 'Vehicle registration');
    if (who === 'lien') items.push('Your photo ID and company ID or business card', 'Lien, repossession or insurer release paperwork', 'Ask dispatch which documents they need for your company');
    if (pay === 'owner-card') items.push("Card in the registered owner's name (a surcharge may apply)", 'Cash/Zelle backup in case the card is refused');
    if (pay === 'other-card') items.push('Card payments may be accepted only from the registered owner. Bring cash/Zelle, or confirm by phone first.');
    if (pay === 'cash') items.push('Cash or Zelle for the full total (base $175 + $29/day storage + any service fee)');
    items.push('Your phone, to photograph the car before you sign the release');
    list.innerHTML = '';
    items.forEach(t => { const li = document.createElement('li'); li.textContent = t; list.appendChild(li); });
  };
  ck.addEventListener('change', build);
  build();
}

// ---- Authorization letter (client-side only) ----
const auth = document.getElementById('auth-form');
if (auth) {
  const out = document.getElementById('auth-out');
  const pre = document.getElementById('auth-letter');
  auth.addEventListener('submit', e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(auth));
    pre.textContent =
`Date: ${new Date().toLocaleDateString('en-US')}

To: Beezy Towing, Transport & Recovery LLC
1910 SW 100th Ter, Bay H, Miramar, FL 33025

I, ${d.owner}, am the registered owner of the vehicle below. I authorize ${d.agent} to pay all charges and take possession of my vehicle on my behalf.

Vehicle and plate: ${d.vehicle}
Owner callback number: ${d.phone}

Owner signature: ______________________________   Date: __________

(Notary block, if required)
______________________________`;
    out.hidden = false;
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  document.getElementById('copy-letter').onclick = async e => {
    try { await navigator.clipboard.writeText(pre.textContent); e.target.textContent = 'Copied'; }
    catch { e.target.textContent = 'Select the text to copy'; }
  };
  document.getElementById('download-letter').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([pre.textContent], { type: 'text/plain' }));
    a.download = 'beezy-authorization-letter.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  document.getElementById('print-letter').onclick = () => window.print();
}
