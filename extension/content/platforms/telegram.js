/**
 * NetAegis Junior Guardian - Telegram Web Platform Adapter
 * Selectors and extraction logic for web.telegram.org messages.
 */

window.NetAegisPlatform = (() => {
  const SELECTORS = {
    messageContainer: [
      'div.bubbles-inner',
      'div[class*="bubbles"]',
      'div.chat-input + div',
      'div[class*="messages-container"]',
      'div#column-center'
    ],
    messageBubbles: [
      'div.bubble div.message',
      'div.bubble-content div.message',
      'div[class*="bubble"] div[class*="message"]',
      'div.message',
      'div.bubble'
    ],
    textContent: [
      'span.translatable-message',
      'div.message span',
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

    // Exclude time and status indicators
    const clone = element.cloneNode(true);
    const exclude = clone.querySelectorAll('span.time, span[class*="time"], i[class*="check"], span.inner');
    exclude.forEach(el => el.remove());

    return clone.textContent.trim();
  }

  function getPlatformName() {
    return 'telegram';
  }

  function getMessageContainer() {
    for (const selector of SELECTORS.messageContainer) {
      const container = document.querySelector(selector);
      if (container) return container;
    }
    return document.getElementById('column-center') || document.body;
  }

  return {
    getMessageElements,
    extractText,
    getPlatformName,
    getMessageContainer
  };
})();
