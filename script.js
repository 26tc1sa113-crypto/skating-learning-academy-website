document.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id);
  // Feature 1: responsive menu + dark/light theme (persisted)
  $('menuBtn').addEventListener('click', () => document.querySelector('nav').classList.toggle('open'));
  if (localStorage.getItem('theme') === 'dark') document.body.classList.add('dark');
  $('themeBtn').addEventListener('click', () => {
    document.body.classList.toggle('dark');
    localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
  });
  $('year').textContent = new Date().getFullYear();

  // Home: greeting by time of day
  if ($('greeting')) {
    const h = new Date().getHours();
    $('greeting').textContent = h < 12 ? 'Good morning, skater!' : h < 17 ? 'Good afternoon, skater!' : 'Good evening, skater!';
  }

  // Feature 2: technique filter by level + search
  if ($('techList')) {
    let level = 'All';
    const cards = [...document.querySelectorAll('#techList .card')];
    const apply = () => {
      const q = $('search').value.trim().toLowerCase();
      let n = 0;
      cards.forEach(c => {
        const show = (level === 'All' || c.dataset.level === level) && c.textContent.toLowerCase().includes(q);
        c.hidden = !show; if (show) n++;
      });
      $('count').textContent = n + ' technique' + (n === 1 ? '' : 's') + ' shown';
    };
    document.querySelectorAll('.filters button').forEach(b => b.addEventListener('click', () => {
      document.querySelectorAll('.filters button').forEach(x => x.classList.remove('on'));
      b.classList.add('on'); level = b.dataset.level; apply();
    }));
    $('search').addEventListener('input', apply); apply();
  }

  // Feature 3: safety checklist with progress bar
  if ($('safetyList')) {
    const boxes = [...document.querySelectorAll('#safetyList input')];
    const update = () => {
      const d = boxes.filter(b => b.checked).length, p = Math.round(d / boxes.length * 100);
      $('fill').style.width = p + '%';
      $('progressText').textContent = d === boxes.length ? 'All set. You are ready to skate!' : d + ' of ' + boxes.length + ' checks done (' + p + '%)';
    };
    boxes.forEach(b => b.addEventListener('change', update)); update();
  }

  // Feature 4: course fee calculator
  if ($('calc')) {
    $('calc').addEventListener('submit', e => {
      e.preventDefault();
      const fee = Number($('course').value), n = Number($('students').value);
      if (!fee || n < 1 || n > 10 || !Number.isInteger(n)) { $('total').textContent = 'Choose a course and enter 1 to 10 students.'; $('total').className = 'result badx'; return; }
      let total = fee * n; const disc = n >= 2 ? total * 0.10 : 0;
      total -= disc; const gear = $('gear').checked ? 300 * n : 0;
      $('total').className = 'result good';
      $('total').textContent = 'Fee: ₹' + (fee * n) + '  |  Group discount: ₹' + disc + '  |  Gear rental: ₹' + gear + '  |  Total: ₹' + (total + gear);
    });
  }

  // Feature 5: enrolment form validation (DOM error messages)
  if ($('enrol')) {
    const rules = {
      fname: v => v.trim().length >= 3 && /^[A-Za-z .]+$/.test(v.trim()) ? '' : 'Enter your full name (letters only, at least 3 characters).',
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter a valid email like name@example.com.',
      phone: v => /^[6-9]\d{9}$/.test(v) ? '' : 'Enter a 10-digit mobile number starting with 6-9.',
      age: v => v >= 5 && v <= 60 ? '' : 'Age must be between 5 and 60.',
      level: v => v ? '' : 'Select a skill level.'
    };
    const check = id => { const f = $(id), m = rules[id](f.value); $('e-' + id).textContent = m; f.classList.toggle('bad', !!m); return !m; };
    Object.keys(rules).forEach(id => $(id).addEventListener('blur', () => check(id)));
    $('enrol').addEventListener('submit', e => {
      e.preventDefault();
      const valid = Object.keys(rules).map(check).every(Boolean);
      const terms = $('terms').checked; $('e-terms').textContent = terms ? '' : 'Please accept the safety rules.';
      if (valid && terms) {
        $('done').hidden = false;
        $('done').textContent = 'Thank you, ' + $('fname').value.trim() + '! Your ' + $('level').value + ' enrolment request is received.';
        $('enrol').reset();
      } else $('done').hidden = true;
    });
  }

  // Feature 6: XML well-formedness checker + table built from parsed XML
  if ($('xmlCheck')) {
    $('xmlCheck').addEventListener('click', () => {
      const doc = new DOMParser().parseFromString($('xmlSrc').value, 'application/xml');
      const err = doc.querySelector('parsererror'), out = $('xmlResult'), body = $('xmlRows');
      body.innerHTML = '';
      if (err) { out.className = 'result badx'; out.textContent = 'Not well-formed: ' + err.textContent.split('\n')[0]; return; }
      out.className = 'result good'; out.textContent = 'Well-formed XML. Root element: <' + doc.documentElement.nodeName + '>';
      doc.querySelectorAll('course').forEach(c => {
        const tr = document.createElement('tr');
        ['name', 'duration', 'fee'].forEach(t => { const td = document.createElement('td'); td.textContent = c.querySelector(t).textContent; tr.appendChild(td); });
        const lv = document.createElement('td'); lv.textContent = c.getAttribute('level'); tr.insertBefore(lv, tr.firstChild);
        body.appendChild(tr);
      });
    });
    $('xmlBreak').addEventListener('click', () => { $('xmlSrc').value = $('xmlSrc').value.replace('</fee>', ''); $('xmlCheck').click(); });
    $('xmlCheck').click();
  }
});
