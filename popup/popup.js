document.addEventListener('DOMContentLoaded', () => {
  const noProfile    = document.getElementById('no-profile');
  const mainControls = document.getElementById('main-controls');
  const greeting     = document.getElementById('greeting');
  const modeToggle   = document.getElementById('mode-toggle');
  const toggleStatus = document.getElementById('toggle-status');
  const difficultCount = document.getElementById('difficult-count');
  const fontName     = document.getElementById('font-name');
  let profile = null;

  // Load profile and mode state
  chrome.storage.local.get(['readease_profile', 'readease_mode_on'], (data) => {
    profile = data.readease_profile;
    if (!profile || !profile.onboardingComplete) {
      noProfile.classList.remove('hidden');
    } else {
      mainControls.classList.remove('hidden');
      populateUI(profile, !!data.readease_mode_on);
    }
  });

  function populateUI(p, modeOn) {
    greeting.textContent = p.name ? `Hi, ${p.name}! \uD83D\uDC4B` : 'Hi there! \uD83D\uDC4B';
    difficultCount.textContent = (p.difficultWords||[]).length + (p.letterConfusions||[]).length;
    fontName.textContent = p.preferences?.font || '\u2013';
    setToggle(modeOn);
  }

  function setToggle(on) {
    modeToggle.checked = on;
    toggleStatus.textContent = on ? '\u2705 Mode is ON \u2013 page adapted' : '\u2B55 Mode is OFF';
    toggleStatus.style.color = on ? '#16a34a' : '#6b7280';
  }

  // Toggle reading mode
  modeToggle.addEventListener('change', () => {
    const enabled = modeToggle.checked;
    setToggle(enabled);
    chrome.storage.local.set({ readease_mode_on: enabled });
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { type: 'APPLY_MODE', enabled, profile });
      }
    });
  });

  document.getElementById('btn-setup').addEventListener('click', () => {
    chrome.runtime.openOptionsPage(); window.close();
  });
  document.getElementById('btn-settings').addEventListener('click', () => {
    chrome.runtime.openOptionsPage(); window.close();
  });
  document.getElementById('btn-edit').addEventListener('click', () => {
    chrome.runtime.openOptionsPage(); window.close();
  });
  document.getElementById('btn-test').addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('test/test.html') });
    window.close();
  });
  document.getElementById('btn-reset').addEventListener('click', () => {
    if (confirm('\u26a0\uFE0F This will clear ALL your ReadEase data. Are you sure?')) {
      chrome.storage.local.clear(() => { alert('All data cleared.'); window.close(); });
    }
  });
});