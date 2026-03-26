/**
 * ReadEase \u2013 Content Script
 * Runs on every webpage. Applies dyslexia-friendly styling and
 * highlights difficult words based on the user's profile.
 *
 * SAFETY PRINCIPLES:
 *  - Never modifies links, forms, buttons, inputs, or scripts
 *  - Only wraps text nodes inside safe elements
 *  - All changes are fully reversible
 *  - Falls back to safe mode (spacing only) on complex layouts
 */

(function () {
  'use strict';

  let modeEnabled = false;
  let currentProfile = null;
  let styleEl = null;
  let highlightedNodes = [];

  const SKIP_TAGS = new Set([
    'SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE',
    'INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A',
    'LABEL', 'OPTION', 'FORM', 'NAV', 'HEADER', 'FOOTER',
    'SVG', 'CANVAS', 'IFRAME', 'OBJECT', 'EMBED', 'VIDEO', 'AUDIO'
  ]);

  // Load stored profile on page load
  chrome.storage.local.get(['readease_profile', 'readease_mode_on'], (data) => {
    if (data.readease_profile && data.readease_profile.onboardingComplete) {
      currentProfile = data.readease_profile;
      if (data.readease_mode_on) {
        applyMode(currentProfile);
        modeEnabled = true;
      }
    }
  });

  // Listen for toggle messages from popup
  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'APPLY_MODE') {
      currentProfile = message.profile;
      if (message.enabled) {
        applyMode(currentProfile);
        modeEnabled = true;
      } else {
        removeMode();
        modeEnabled = false;
      }
    }
    if (message.type === 'PROFILE_UPDATED') {
      currentProfile = message.profile;
      if (modeEnabled) { removeMode(); applyMode(currentProfile); }
    }
  });

  // Apply all dyslexia adaptations
  function applyMode(profile) {
    if (!profile) return;
    const prefs = profile.preferences;
    const usesSafeMode = prefs.safeMode || isComplexLayout();
    injectStyles(prefs, usesSafeMode);
    if (!usesSafeMode && prefs.highlightDifficult) {
      highlightDifficultWords(profile);
    }
  }

  // Remove all ReadEase modifications (fully reversible)
  function removeMode() {
    if (styleEl) { styleEl.remove(); styleEl = null; }
    highlightedNodes.forEach((span) => {
      if (span && span.parentNode) {
        span.parentNode.replaceChild(document.createTextNode(span.textContent), span);
      }
    });
    highlightedNodes = [];
  }

  // Inject <style> tag with user preferences
  function injectStyles(prefs, safeMode) {
    if (styleEl) styleEl.remove();
    styleEl = document.createElement('style');
    styleEl.id = 'readease-styles';

    const fontStack = safeMode
      ? 'inherit'
      : `"${prefs.font}", "Comic Sans MS", Arial, sans-serif`;

    styleEl.textContent = `
      body *:not(script):not(style):not(input):not(textarea)
             :not(button):not(select):not(a):not(code):not(pre)
             :not(nav):not(iframe) {
        font-family: ${fontStack} !important;
        font-size: ${prefs.fontSize}px !important;
        letter-spacing: ${prefs.letterSpacing}em !important;
        line-height: ${prefs.lineHeight} !important;
        word-spacing: ${prefs.wordSpacing}em !important;
        color: ${prefs.textColor} !important;
        background-color: transparent !important;
      }
      html, body { background-color: ${prefs.bgColor} !important; }

      .readease-highlight {
        background-color: ${prefs.highlightColor} !important;
        border-radius: 3px;
        padding: 0 2px;
        font-weight: bold !important;
        outline: 1.5px solid rgba(0,0,0,0.15);
        cursor: help;
        position: relative;
      }
      .readease-highlight::after {
        content: attr(data-readease-tip);
        position: absolute;
        bottom: 110%; left: 50%;
        transform: translateX(-50%);
        background: #1a1a2e; color: #fff;
        font-size: 12px !important;
        padding: 4px 8px; border-radius: 5px;
        white-space: nowrap; opacity: 0;
        pointer-events: none; transition: opacity 0.2s;
        z-index: 999999;
      }
      .readease-highlight:hover::after { opacity: 1; }
      a { text-decoration: underline !important; }
    `;
    document.head.appendChild(styleEl);
  }

  // Walk DOM and highlight difficult words
  function highlightDifficultWords(profile) {
    const words = buildWordSet(profile);
    if (words.size === 0) return;

    const escaped = [...words].map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const pattern = new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi');

    const walker = document.createTreeWalker(
      document.body, NodeFilter.SHOW_TEXT,
      {
        acceptNode: (node) => {
          let el = node.parentElement;
          while (el) {
            if (SKIP_TAGS.has(el.tagName)) return NodeFilter.FILTER_REJECT;
            if (el.classList?.contains('readease-highlight')) return NodeFilter.FILTER_REJECT;
            el = el.parentElement;
          }
          return pattern.test(node.nodeValue)
            ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
        }
      }
    );

    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) textNodes.push(node);
    textNodes.forEach(n => wrapMatches(n, pattern));
  }

  // Wrap matching words in highlight spans using DocumentFragment
  function wrapMatches(textNode, pattern) {
    const text = textNode.nodeValue;
    pattern.lastIndex = 0;
    const fragment = document.createDocumentFragment();
    let lastIndex = 0, match;

    while ((match = pattern.exec(text)) !== null) {
      if (match.index > lastIndex)
        fragment.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
      const span = document.createElement('span');
      span.className = 'readease-highlight';
      span.textContent = match[0];
      span.setAttribute('data-readease-tip', '\u26a0 Tricky word');
      span.setAttribute('aria-label', `Tricky word: ${match[0]}`);
      fragment.appendChild(span);
      highlightedNodes.push(span);
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < text.length)
      fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
    if (fragment.childNodes.length > 1)
      textNode.parentNode.replaceChild(fragment, textNode);
  }

  // Build word set from profile (words + confusion pairs)
  function buildWordSet(profile) {
    const set = new Set();
    (profile.difficultWords || []).forEach(w => { if (w?.trim()) set.add(w.trim().toLowerCase()); });
    (profile.letterConfusions || []).forEach(pair => {
      pair.split('/').forEach(p => { if (p.trim()) set.add(p.trim().toLowerCase()); });
    });
    return set;
  }

  // Detect complex layouts that need safe mode
  function isComplexLayout() {
    return document.querySelectorAll('table').length > 10
        || document.querySelectorAll('iframe, frame').length > 2;
  }

})();