/**
 * ReadEase \u2013 Test Script
 * 4 sections inspired by Tests of Dyslexia (TOD\u2122):
 *  S1: Letter ID        \u2013 confusable letters (b/d/p/q, u/n, m/w)
 *  S2: Word Choice      \u2013 correct spelling from 4 options
 *  S3: Word Patterns    \u2013 which group looks like a real word
 *  S4: Pseudowords      \u2013 which nonsense word follows English rules
 */

document.addEventListener('DOMContentLoaded', () => {

  const TEST_SECTIONS = [
    {
      id: 'letter-id',
      label: '\uD83D\uDD24 Section 1: Letter ID',
      instruction: 'Look at the letter shown. Tap the SAME letter from the choices below.',
      questions: [
        {stimulus:'b', options:['d','b','p','q'], answer:'b', confusionTag:'b/d'},
        {stimulus:'d', options:['p','q','b','d'], answer:'d', confusionTag:'b/d'},
        {stimulus:'p', options:['q','p','d','b'], answer:'p', confusionTag:'p/q'},
        {stimulus:'q', options:['b','d','q','p'], answer:'q', confusionTag:'p/q'},
        {stimulus:'n', options:['u','h','n','m'], answer:'n', confusionTag:'u/n'},
        {stimulus:'u', options:['n','u','v','w'], answer:'u', confusionTag:'u/n'},
        {stimulus:'m', options:['w','m','n','u'], answer:'m', confusionTag:'m/w'},
        {stimulus:'w', options:['m','n','w','v'], answer:'w', confusionTag:'m/w'},
      ]
    },
    {
      id: 'word-choice',
      label: '\uD83D\uDCDD Section 2: Word Choice',
      instruction: 'Which one is the CORRECTLY SPELLED word? Tap your answer.',
      questions: [
        {stimulus:'Choose correct spelling:', options:['prak','park','karp','rakp'], answer:'park', confusionTag:'letter-order'},
        {stimulus:'Choose correct spelling:', options:['was','saw','aws','wsa'],     answer:'was',  confusionTag:'was/saw'},
        {stimulus:'Choose correct spelling:', options:['on','no','noo','onn'],       answer:'on',   confusionTag:'on/no'},
        {stimulus:'Choose correct spelling:', options:['freind','fiend','friend','frined'], answer:'friend', confusionTag:'irregular-word'},
        {stimulus:'Choose correct spelling:', options:['beacuse','because','becuase','becasue'], answer:'because', confusionTag:'irregular-word'},
        {stimulus:'Choose correct spelling:', options:['wnet','nwet','went','ewnt'], answer:'went', confusionTag:'letter-order'},
        {stimulus:'Choose correct spelling:', options:['their','thier','tehir','tihre'], answer:'their', confusionTag:'irregular-word'},
        {stimulus:'Choose correct spelling:', options:['teh','eht','hte','the'],     answer:'the',  confusionTag:'letter-order'},
      ]
    },
    {
      id: 'word-pattern',
      label: '\uD83D\uDD0A Section 3: Word Patterns',
      instruction: 'Which group of letters looks MOST like a real English word?',
      questions: [
        {stimulus:'', options:['ffeb','fefb','beff','bffe'], answer:'beff', confusionTag:'orthographic'},
        {stimulus:'', options:['trad','drat','adrt','rtad'], answer:'trad', confusionTag:'orthographic'},
        {stimulus:'', options:['splt','spla','slap','plsa'], answer:'slap', confusionTag:'orthographic'},
        {stimulus:'', options:['mast','tasm','smta','atms'], answer:'mast', confusionTag:'orthographic'},
        {stimulus:'', options:['kirt','trik','rikt','krit'], answer:'trik', confusionTag:'orthographic'},
        {stimulus:'', options:['nips','sipn','pnis','snip'], answer:'nips', confusionTag:'orthographic'},
      ]
    },
    {
      id: 'pseudoword',
      label: '\uD83D\uDCD6 Section 4: Pseudowords',
      instruction: 'Which made-up word could be pronounced in English?',
      questions: [
        {stimulus:'Choose pronounceable:', options:['blit','tblx','xkrp','vzzq'], answer:'blit', confusionTag:'phonics'},
        {stimulus:'Choose pronounceable:', options:['frup','rpuf','pfur','urfp'], answer:'frup', confusionTag:'phonics'},
        {stimulus:'Choose pronounceable:', options:['zxqy','clom','xzqr','zqxl'], answer:'clom', confusionTag:'phonics'},
        {stimulus:'Choose pronounceable:', options:['strop','rptso','tsopr','opstr'], answer:'strop', confusionTag:'phonics'},
        {stimulus:'Choose pronounceable:', options:['drund','nrdup','udnrp','rndup'], answer:'drund', confusionTag:'phonics'},
        {stimulus:'Choose pronounceable:', options:['plaft','lftap','taflp','ftlap'], answer:'plaft', confusionTag:'phonics'},
      ]
    }
  ];

  let sectionIdx = 0, questionIdx = 0, questionNumber = 0;
  let responses = [], awaitingNext = false;
  const totalQuestions = TEST_SECTIONS.reduce((a,s) => a + s.questions.length, 0);

  function renderQuestion() {
    awaitingNext = false;
    const section = TEST_SECTIONS[sectionIdx];
    const q = section.questions[questionIdx];

    document.getElementById('test-progress-bar').style.width =
      `${(questionNumber/totalQuestions)*100}%`;
    document.getElementById('test-section-label').textContent = section.label;
    document.getElementById('test-q-counter').textContent =
      `Question ${questionNumber+1} of ${totalQuestions}`;
    document.getElementById('q-instruction').textContent = section.instruction;
    const stimEl = document.getElementById('q-stimulus');
    stimEl.textContent = q.stimulus;
    stimEl.style.display = q.stimulus ? 'block' : 'none';

    document.getElementById('q-feedback').textContent = '';
    document.getElementById('q-feedback').className = 'feedback';
    document.getElementById('btn-next-q').style.display = 'none';

    const grid = document.getElementById('answer-grid');
    grid.innerHTML = '';
    shuffleArray([...q.options]).forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'answer-btn';
      btn.textContent = opt;
      btn.addEventListener('click', () => handleAnswer(btn, opt, q, section.id));
      grid.appendChild(btn);
    });
  }

  function handleAnswer(btn, chosen, q, sectionId) {
    if (awaitingNext) return;
    awaitingNext = true;
    const isCorrect = chosen === q.answer;
    document.querySelectorAll('.answer-btn').forEach(b => {
      b.disabled = true;
      if (b.textContent === q.answer) b.classList.add('correct');
    });
    if (!isCorrect) {
      btn.classList.add('incorrect');
      document.getElementById('q-feedback').textContent = `Correct answer: ${q.answer}`;
      document.getElementById('q-feedback').className = 'feedback incorrect-fb';
    } else {
      document.getElementById('q-feedback').textContent = '\u2713 Correct!';
      document.getElementById('q-feedback').className = 'feedback correct-fb';
    }
    responses.push({sectionId, qIndex:questionIdx, chosen, correct:isCorrect, confusionTag:q.confusionTag});
    document.getElementById('btn-next-q').style.display = 'block';
  }

  document.getElementById('btn-next-q').addEventListener('click', () => {
    questionNumber++; questionIdx++;
    if (questionIdx >= TEST_SECTIONS[sectionIdx].questions.length) {
      sectionIdx++; questionIdx = 0;
    }
    if (sectionIdx >= TEST_SECTIONS.length) showResults();
    else renderQuestion();
  });

  function showResults() {
    document.getElementById('test-area').classList.add('hidden');
    document.getElementById('results-card').classList.remove('hidden');

    const scores = {};
    TEST_SECTIONS.forEach(s => { scores[s.id] = {correct:0, total:0}; });
    responses.forEach(r => { scores[r.sectionId].total++; if(r.correct) scores[r.sectionId].correct++; });

    const totalCorrect = responses.filter(r => r.correct).length;
    const pct = Math.round((totalCorrect/totalQuestions)*100);
    document.getElementById('results-intro').textContent =
      `You answered ${totalCorrect} of ${totalQuestions} correctly (${pct}%).`;

    document.getElementById('results-grid').innerHTML = TEST_SECTIONS.map(s => {
      const sc = scores[s.id];
      const p = Math.round((sc.correct/sc.total)*100);
      return `<div class="result-chip"><div class="r-score">${p}%</div>
              <div class="r-label">${s.label.replace(/^[^ ]+ /,'')}</div></div>`;
    }).join('');

    const errorTags = {};
    responses.filter(r => !r.correct).forEach(r => {
      errorTags[r.confusionTag] = (errorTags[r.confusionTag]||0)+1;
    });
    const detected = Object.keys(errorTags);
    const box = document.getElementById('detected-box');
    box.dataset.detected = JSON.stringify(detected);

    box.innerHTML = detected.length > 0
      ? `<h3>\uD83D\uDD0D Patterns detected in errors:</h3>
         <p style="font-size:13px;color:#92400e;margin:6px 0 10px">
           Saving these will highlight matching words on all pages.</p>
         ${detected.map(t => `<span class="detected-tag">${t}</span>`).join('')}`
      : `<h3>\u2705 No major confusion patterns detected!</h3>
         <p style="font-size:13px;color:#166534;margin-top:6px">Your reading accuracy is strong.</p>`;
  }

  document.getElementById('btn-save-results').addEventListener('click', () => {
    const detected = JSON.parse(document.getElementById('detected-box').dataset.detected||'[]');
    chrome.storage.local.get('readease_profile', data => {
      const profile = data.readease_profile || {};
      profile.letterConfusions = [...new Set([...(profile.letterConfusions||[]), ...detected])];
      chrome.storage.local.get('readease_test_results', rd => {
        const results = rd.readease_test_results || [];
        results.push({
          timestamp: Date.now(),
          totalCorrect: responses.filter(r=>r.correct).length,
          totalQuestions, detectedPatterns: detected, responses
        });
        chrome.storage.local.set({readease_profile:profile, readease_test_results:results}, () => {
          alert('\u2705 Results saved! Profile updated with detected patterns.');
          window.close();
        });
      });
    });
  });

  document.getElementById('btn-retake').addEventListener('click', () => {
    sectionIdx=0; questionIdx=0; questionNumber=0; responses=[];
    document.getElementById('results-card').classList.add('hidden');
    document.getElementById('test-area').classList.remove('hidden');
    renderQuestion();
  });

  document.getElementById('btn-start-test').addEventListener('click', () => {
    document.getElementById('intro-card').classList.add('hidden');
    document.getElementById('test-area').classList.remove('hidden');
    renderQuestion();
  });

  document.getElementById('btn-skip').addEventListener('click', e => {
    e.preventDefault(); window.close();
  });
  document.getElementById('btn-close').addEventListener('click', e => {
    e.preventDefault(); window.close();
  });

  function shuffleArray(arr) {
    for (let i=arr.length-1; i>0; i--) {
      const j = Math.floor(Math.random()*(i+1));
      [arr[i],arr[j]] = [arr[j],arr[i]];
    }
    return arr;
  }
});