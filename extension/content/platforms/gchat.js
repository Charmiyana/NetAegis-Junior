/**
 * NetAegis Junior Guardian - Google Chat Platform Adapter
 * Selectors and extraction logic for chat.google.com messages.
 */

window.NetAegisPlatform = (() => {
  const SELECTORS = {
    messageContainer: [
      'div[role="main"] c-wiz',
      'div[role="main"]',
      'div[class*="chat"] div[role="list"]',
      'div[data-topic-id]'
    ],
    messageBubbles: [
      'div[data-message-id] div[dir="auto"]',
      'div[data-message-id] span[dir="auto"]',
      'div[class*="nF6pT"]',
      'div[data-message-id]',
      'div[class*="oGsu4"] div[dir="auto"]'
    ],
    textContent: [
      'span[dir="auto"]',
      'div[dir="auto"]',
      'span[class*="CjVfdc"]',
      'span'
    ]
  };

  function getMessageElements() {
    for (const selector of SELECTORS.messageBubbles) {
      const elements = document.querySelectorAll(selector);
      if (elements.length > 0) {
        return Array.from(elements).filter(el => {
          const text = el.textContent.trim();
          return text.length > 0 && text.length < 5000;
        }).slice(-50);
      }
    }
    return [];
  }

  function extractText(element) {
    if (!element) return '';

    for (const selector of SELECTORS.textContent) {
      const textEl = element.querySelector(selector);
      if (textEl && textEl.textContent.trim()) {
        return textEl.textContent.trim();
      }
    }

    // Exclude avatars, timestamps, status
    const clone = element.cloneNode(true);
    const exclude = clone.querySelectorAll('img, time, span[class*="timestamp"], div[class*="avatar"]');
    exclude.forEach(el => el.remove());

    return clone.textContent.trim();
  }

  function getPlatformName() {
    return 'gchat';
  }

  function getMessageContainer() {
    for (const selector of SELECTORS.messageContainer) {
      const container = document.querySelector(selector);
      if (container) return container;
    }
    return document.querySelector('div[role="main"]') || document.body;
  }

  return {
    getMessageElements,
    extractText,
    getPlatformName,
    getMessageContainer
  };
})();
