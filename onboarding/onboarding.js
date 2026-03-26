document.addEventListener('DOMContentLoaded', () => {

  let currentStep = 1;
  const TOTAL_STEPS = 4;

  const profile = {
    name: '', ageRange: '', comfortLevel: 3,
    difficultWords: [], letterConfusions: [],
    preferences: {
      font: 'OpenDyslexic', fontSize: 18,
      letterSpacing: 0.12, lineHeight: 1.8, wordSpacing: 0.16,
      textColor: '#1a1a2e', bgColor: '#fffde7', highlightColor: '#ffcc02',
      highlightDifficult: true, safeMode: false
    },
    onboardingComplete: false
  };

  // Common confusions based on TOD research (b/d/p/q, u/n, m/w, reversals)
  const COMMON_CONFUSIONS = [
    {label:'b / d', value:'b/d'}, {label:'p / q', value:'p/q'},
    {label:'u / n', value:'u/n'}, {label:'m / w', value:'m/w'},
    {label:'b / p', value:'b/p'}, {label:'d / q', value:'d/q'},
    {label:'f / t', value:'f/t'}, {label:'n / r', value:'n/r'},
    {label:'was / saw', value:'was/saw'}, {label:'on / no', value:'on/no'},
    {label:'of / for', value:'of/for'}, {label:'now / won', value:'now/won'},
    {label:'how / who', value:'how/who'}, {label:'top / pot', value:'top/pot'},
  ];

  // Build confusion chips
  const confusionGrid = document.getElementById('confusion-grid');
  COMMON_CONFUSIONS.forEach(({label, value}) => {
    const chip = document.createElement('button');
    chip.className = 'confusion-chip';
    chip.textContent = label;
    chip.dataset.value = value;
    chip.type = 'button';
    chip.addEventListener('click', () => chip.classList.toggle('selected'));
    confusionGrid.appendChild(chip);
  });

  // Comfort buttons
  document.querySelectorAll('.comfort-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.comfort-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      profile.comfortLevel = parseInt(btn.dataset.val);
      const labels = ['','Very Hard \uD83D\uDE13','Hard \uD83D\uDE1F','Moderate \uD83D\uDE10','Comfortable \uD83D\uDE42','Very Easy \uD83D\uDE04'];
      document.getElementById('comfort-selected').textContent = `Selected: ${labels[profile.comfortLevel]}`;
    });
  });

  // Live preview sliders
  const sliders = [
    ['font-size','fs-val',0], ['letter-spacing','ls-val',2],
    ['line-height','lh-val',1], ['word-spacing','ws-val',2]
  ];
  sliders.forEach(([id, labelId, dec]) => {
    document.getElementById(id).addEventListener('input', function() {
      document.getElementById(labelId).textContent = parseFloat(this.value).toFixed(dec);
      updatePreview();
    });
  });
  ['text-color','bg-color','highlight-color'].forEach(id => {
    document.getElementById(id).addEventListener('input', () => {
      document.getElementById(id + '-label') &&
        (document.getElementById(id + '-label').textContent = document.getElementById(id).value);
      document.getElementById('hl-color-label') &&
        (document.getElementById('hl-color-label').textContent = document.getElementById('highlight-color').value);
      updatePreview();
    });
  });
  document.getElementById('font-select').addEventListener('change', updatePreview);

  function updatePreview() {
    const p = document.getElementById('preview-text');
    p.style.fontFamily = `"${document.getElementById('font-select').value}", Arial, sans-serif`;
    p.style.fontSize = document.getElementById('font-size').value + 'px';
    p.style.letterSpacing = document.getElementById('letter-spacing').value + 'em';
    p.style.lineHeight = document.getElementById('line-height').value;
    p.style.wordSpacing = document.getElementById('word-spacing').value + 'em';
    p.style.color = document.getElementById('text-color').value;
    p.parentElement.style.background = document.getElementById('bg-color').value;
  }

  // Navigation
  document.addEventListener('click', e => {
    if (e.target.dataset.next) {
      const next = parseInt(e.target.dataset.next);
      if (validateStep(currentStep)) { collectStep(currentStep); goToStep(next); }
    }
    if (e.target.dataset.prev) goToStep(parseInt(e.target.dataset.prev));
  });

  function goToStep(n) {
    document.getElementById(`step-${currentStep}`).classList.add('hidden');
    currentStep = n;
    const el = document.getElementById(`step-${currentStep}`);
    el.classList.remove('hidden');
    el.scrollIntoView({behavior:'smooth', block:'start'});
    document.getElementById('progress-bar').style.width = `${(currentStep/TOTAL_STEPS)*100}%`;
    document.getElementById('step-indicator').textContent = `Step ${currentStep} of ${TOTAL_STEPS}`;
    if (currentStep === 4) buildSummary();
  }

  function validateStep(step) {
    if (step === 1) {
      if (!document.getElementById('name').value.trim()) {
        alert('Please enter your name.'); return false;
      }
      if (!document.getElementById('age-range').value) {
        alert('Please select your age range.'); return false;
      }
    }
    return true;
  }

  function collectStep(step) {
    if (step === 1) {
      profile.name = document.getElementById('name').value.trim();
      profile.ageRange = document.getElementById('age-range').value;
    }
    if (step === 2) {
      profile.difficultWords = document.getElementById('difficult-words').value
        .split(',').map(w => w.trim().toLowerCase()).filter(Boolean);
      const selected = [...confusionGrid.querySelectorAll('.confusion-chip.selected')]
        .map(c => c.dataset.value);
      const custom = document.getElementById('custom-confusions').value
        .split(',').map(p => p.trim()).filter(Boolean);
      profile.letterConfusions = [...selected, ...custom];
    }
    if (step === 3) {
      const pr = profile.preferences;
      pr.font = document.getElementById('font-select').value;
      pr.fontSize = parseInt(document.getElementById('font-size').value);
      pr.letterSpacing = parseFloat(document.getElementById('letter-spacing').value);
      pr.lineHeight = parseFloat(document.getElementById('line-height').value);
      pr.wordSpacing = parseFloat(document.getElementById('word-spacing').value);
      pr.textColor = document.getElementById('text-color').value;
      pr.bgColor = document.getElementById('bg-color').value;
      pr.highlightColor = document.getElementById('highlight-color').value;
      pr.highlightDifficult = document.getElementById('highlight-difficult').checked;
      pr.safeMode = document.getElementById('safe-mode').checked;
    }
  }

  function buildSummary() {
    const rows = [
      ['Name', profile.name], ['Age range', profile.ageRange],
      ['Reading comfort', `${profile.comfortLevel}/5`],
      ['Difficult words', profile.difficultWords.join(', ') || 'None'],
      ['Letter confusions', profile.letterConfusions.join(', ') || 'None'],
      ['Font', profile.preferences.font],
    ];
    document.getElementById('summary-box').innerHTML = rows.map(([k,v]) =>
      `<div class="summary-row"><span class="summary-key">${k}:</span>
       <span class="summary-val">${v}</span></div>`).join('');
  }

  document.getElementById('btn-finish').addEventListener('click', () => {
    profile.onboardingComplete = true;
    chrome.storage.local.set({ readease_profile: profile }, () => window.close());
  });

  document.getElementById('btn-run-test').addEventListener('click', () => {
    profile.onboardingComplete = true;
    chrome.storage.local.set({ readease_profile: profile }, () => {
      window.location.href = chrome.runtime.getURL('test/test.html');
    });
  });
});