/**
 * NetAegis Junior Guardian - Twitter/X Platform Adapter
 * Selectors and extraction logic for twitter.com and x.com DM messages.
 */

window.NetAegisPlatform = (() => {
  const SELECTORS = {
    messageContainer: [
      'section[role="region"] div[data-testid="DmActivityViewport"]',
      'div[data-testid="DmActivityViewport"]',
      'div[data-testid="DMDrawer"]',
      'section[aria-label*="Direct Messages"]',
      'div[aria-label*="Timeline: Messages"]'
    ],
    messageBubbles: [
      'div[data-testid="messageEntry"]',
      'div[data-testid="tweetText"]',
      'div[data-testid="DmMessageBubble"]',
      'div[class*="DirectMessage"] div[dir="auto"]',
      'div[data-testid="dmConversation"] div[dir="auto"]'
    ],
    textContent: [
      'div[data-testid="tweetText"] span',
      'div[data-testid="tweetText"]',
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

    // Exclude link cards, timestamps
    const clone = element.cloneNode(true);
    const exclude = clone.querySelectorAll('time, a[class*="card"], div[data-testid="card"]');
    exclude.forEach(el => el.remove());

    return clone.textContent.trim();
  }

  function getPlatformName() {
    return 'twitter';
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
