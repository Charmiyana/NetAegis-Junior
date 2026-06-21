/**
 * NetAegis Junior Guardian - Instagram Platform Adapter
 * Selectors and extraction logic for instagram.com DM messages.
 */

window.NetAegisPlatform = (() => {
  const SELECTORS = {
    messageContainer: [
      'div[role="main"] section > div > div > div > div > div',
      'div[role="main"]',
      'section main'
    ],
    messageBubbles: [
      'div[role="main"] div[class] > div > div > div > div > div > div > span',
      'div[role="listbox"] div[role="row"]',
      'div[role="presentation"] div[dir="auto"]',
      'div[class*="x1lliihq"] div[dir="auto"]',
      'div[role="row"] div[dir="auto"]'
    ],
    textContent: [
      'span[dir="auto"]',
      'div[dir="auto"]',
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

    return element.textContent.trim();
  }

  function getPlatformName() {
    return 'instagram';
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
