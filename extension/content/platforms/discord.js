/**
 * NetAegis Junior Guardian - Discord Platform Adapter
 * Selectors and extraction logic for discord.com message content.
 */

window.NetAegisPlatform = (() => {
  const SELECTORS = {
    messageContainer: [
      'ol[data-list-id="chat-messages"]',
      'div[class*="chatContent"]',
      'div[class*="chat-"] main',
      'main[class*="chatContent"]'
    ],
    messageBubbles: [
      'li[id^="chat-messages-"] div[id^="message-content-"]',
      'div[class*="messageContent"]',
      'div[id^="message-content-"]',
      'li[class*="messageListItem"] div[class*="messageContent"]'
    ],
    textContent: [
      'div[class*="markup"] span',
      'div[class*="markup"]',
      'div[class*="messageContent"] span',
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

    // Exclude embeds, reactions, timestamps
    const clone = element.cloneNode(true);
    const exclude = clone.querySelectorAll('time, div[class*="embed"], div[class*="reaction"], div[class*="timestamp"]');
    exclude.forEach(el => el.remove());

    return clone.textContent.trim();
  }

  function getPlatformName() {
    return 'discord';
  }

  function getMessageContainer() {
    for (const selector of SELECTORS.messageContainer) {
      const container = document.querySelector(selector);
      if (container) return container;
    }
    return document.querySelector('main') || document.body;
  }

  return {
    getMessageElements,
    extractText,
    getPlatformName,
    getMessageContainer
  };
})();
