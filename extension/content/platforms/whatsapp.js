/**
 * NetAegis Junior Guardian - WhatsApp Web Platform Adapter
 * Selectors and extraction logic for web.whatsapp.com
 */

window.NetAegisPlatform = (() => {
  const SELECTORS = {
    messageContainer: '#main div[data-tab="8"], #main .copyable-area div[role="application"], #main',
    messageElements: [
      'div.message-in .copyable-text, div.message-out .copyable-text',
      'div[data-pre-plain-text] span.selectable-text',
      'div.message-in span.selectable-text, div.message-out span.selectable-text',
      'div[class*="message-"] div[class*="copyable-text"] span',
      'div[data-id] span.selectable-text'
    ],
    messageBubbles: [
      'div.message-in, div.message-out',
      'div[data-id][class*="message"]',
      'div[class*="message-in"], div[class*="message-out"]'
    ],
    textContent: [
      'span.selectable-text span',
      'span.selectable-text',
      'span[dir="ltr"]',
      'span[dir="auto"]'
    ]
  };

  /**
   * Get message bubble elements from the chat.
   */
  function getMessageElements() {
    for (const selector of SELECTORS.messageBubbles) {
      const elements = document.querySelectorAll(selector);
      if (elements.length > 0) {
        return Array.from(elements).slice(-50); // Last 50 messages
      }
    }
    return [];
  }

  /**
   * Extract text content from a message element.
   */
  function extractText(element) {
    if (!element) return '';

    for (const selector of SELECTORS.textContent) {
      const textEl = element.querySelector(selector);
      if (textEl && textEl.textContent.trim()) {
        return textEl.textContent.trim();
      }
    }

    // Fallback: get direct text content, excluding timestamps and metadata
    const clone = element.cloneNode(true);
    const metaElements = clone.querySelectorAll('span[data-testid="msg-time"], span[data-testid="msg-meta"], div[data-testid="msg-meta"]');
    metaElements.forEach(el => el.remove());

    return clone.textContent.trim();
  }

  /**
   * Get the platform name.
   */
  function getPlatformName() {
    return 'whatsapp';
  }

  /**
   * Get the main message container element.
   */
  function getMessageContainer() {
    const selectors = SELECTORS.messageContainer.split(', ');
    for (const sel of selectors) {
      const container = document.querySelector(sel.trim());
      if (container) return container;
    }
    return document.querySelector('#main') || document.body;
  }

  return {
    getMessageElements,
    extractText,
    getPlatformName,
    getMessageContainer
  };
})();
