/**
 * NetAegis Junior Guardian - Gmail Platform Adapter
 * Selectors and extraction logic for mail.google.com email content.
 */

window.NetAegisPlatform = (() => {
  const SELECTORS = {
    messageContainer: [
      'div[role="main"] div[role="list"]',
      'div.AO',
      'div[role="main"]',
      'div.nH.bkK'
    ],
    messageBubbles: [
      'div.a3s.aiL',
      'div.a3s',
      'div[data-message-id] div.a3s',
      'div.gs div.a3s',
      'div.ii.gt div.a3s',
      'div[class*="gmail_default"]'
    ],
    textContent: [
      'div[dir="ltr"]',
      'div.gmail_default',
      'div[dir="auto"]',
      'span',
      'p'
    ]
  };

  function getMessageElements() {
    for (const selector of SELECTORS.messageBubbles) {
      const elements = document.querySelectorAll(selector);
      if (elements.length > 0) {
        return Array.from(elements).filter(el => {
          const text = el.textContent.trim();
          return text.length > 0 && text.length < 10000;
        }).slice(-20); // Fewer emails displayed at once
      }
    }
    return [];
  }

  function extractText(element) {
    if (!element) return '';

    // For emails, extract the main body text
    for (const selector of SELECTORS.textContent) {
      const textEl = element.querySelector(selector);
      if (textEl && textEl.textContent.trim()) {
        return textEl.textContent.trim().substring(0, 2000);
      }
    }

    // Exclude signatures and quoted text
    const clone = element.cloneNode(true);
    const exclude = clone.querySelectorAll(
      'div.gmail_quote, div[class*="signature"], div.gmail_extra, blockquote'
    );
    exclude.forEach(el => el.remove());

    return clone.textContent.trim().substring(0, 2000);
  }

  function getPlatformName() {
    return 'gmail';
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
