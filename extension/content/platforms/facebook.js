/**
 * NetAegis Junior Guardian - Facebook / Messenger Platform Adapter
 * Selectors and extraction logic for facebook.com and messenger.com messages.
 */

window.NetAegisPlatform = (() => {
  const SELECTORS = {
    messageContainer: [
      'div[role="main"] div[aria-label*="Messages"]',
      'div[role="main"] div[class*="__fb-light-mode"]',
      'div[role="main"]',
      'div[data-testid="messenger_chat_window"]',
      'div[aria-label="Messages"]'
    ],
    messageBubbles: [
      'div[role="row"] div[dir="auto"]',
      'div[data-scope="messages_table"] div[dir="auto"]',
      'div[class*="message"] div[dir="auto"]',
      'div[role="gridcell"] div[dir="auto"]',
      'div[aria-label*="Message"] div[dir="auto"]',
      'div[class*="html-div"] div[dir="auto"][class]'
    ],
    textContent: [
      'div[dir="auto"] span',
      'div[dir="auto"]',
      'span[dir="auto"]',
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
    return 'facebook';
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
