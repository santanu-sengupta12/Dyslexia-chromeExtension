/**
 * ReadEase \u2013 Background Service Worker
 */

// On first install, open the onboarding page
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    chrome.tabs.create({
      url: chrome.runtime.getURL('onboarding/onboarding.html')
    });
  }
});

// Listen for messages from popup or content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {

  if (message.type === 'GET_PROFILE') {
    chrome.storage.local.get('readease_profile', (data) => {
      sendResponse({ profile: data.readease_profile || null });
    });
    return true;
  }

  if (message.type === 'SAVE_PROFILE') {
    chrome.storage.local.set({ readease_profile: message.profile }, () => {
      sendResponse({ success: true });
    });
    return true;
  }

  if (message.type === 'TOGGLE_MODE') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, {
          type: 'APPLY_MODE',
          enabled: message.enabled,
          profile: message.profile
        });
      }
    });
    sendResponse({ success: true });
    return true;
  }

  if (message.type === 'SAVE_TEST_RESULT') {
    chrome.storage.local.get('readease_test_results', (data) => {
      const results = data.readease_test_results || [];
      results.push({ ...message.result, timestamp: Date.now() });
      chrome.storage.local.set({ readease_test_results: results }, () => {
        sendResponse({ success: true });
      });
    });
    return true;
  }

  if (message.type === 'RESET_ALL') {
    chrome.storage.local.clear(() => {
      sendResponse({ success: true });
    });
    return true;
  }
});