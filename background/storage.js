/**
 * ReadEase \u2013 Profile Storage Utility
 */

const STORAGE_KEY = 'readease_profile';
const TEST_KEY = 'readease_test_results';

const DEFAULT_PROFILE = {
  name: '',
  ageRange: '',
  comfortLevel: 3,
  difficultWords: [],
  letterConfusions: [],
  preferences: {
    font: 'OpenDyslexic',
    fontSize: 18,
    letterSpacing: 0.12,
    lineHeight: 1.8,
    wordSpacing: 0.16,
    textColor: '#1a1a2e',
    bgColor: '#fffde7',
    highlightColor: '#ffcc02',
    highlightDifficult: true,
    safeMode: false
  },
  onboardingComplete: false
};

async function loadProfile() {
  return new Promise((resolve) => {
    chrome.storage.local.get(STORAGE_KEY, (data) => {
      resolve(data[STORAGE_KEY] || null);
    });
  });
}

async function saveProfile(profile) {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEY]: profile }, resolve);
  });
}

async function loadTestResults() {
  return new Promise((resolve) => {
    chrome.storage.local.get(TEST_KEY, (data) => {
      resolve(data[TEST_KEY] || []);
    });
  });
}

async function resetAll() {
  return new Promise((resolve) => {
    chrome.storage.local.clear(resolve);
  });
}