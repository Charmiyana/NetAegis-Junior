/**
 * NetAegis Junior Guardian - Mock Detector
 * Runs on all URLs to simulate detecting suspicious domains or fake login pages.
 */

(() => {
  const mockSuspiciousDomains = [
    'demo-phishing.com',
    'demo-malware.com',
    'unsecured-gambling-site.com',
    'login-verify-security.com'
  ];

  function init() {
    const currentHost = window.location.hostname;
    
    // Check if we are on a mock malicious domain
    const isMalicious = mockSuspiciousDomains.some(domain => currentHost.includes(domain));
    
    if (isMalicious) {
      console.warn('[NetAegis] Mock Malicious Domain Detected!');
      
      let threatType = 'Unsafe Website';
      let riskLevel = 'high';
      
      if (currentHost.includes('phishing') || currentHost.includes('login')) {
        threatType = 'Phishing Attempt';
        riskLevel = 'critical';
      } else if (currentHost.includes('malware')) {
        threatType = 'Malware Download';
      }

      chrome.runtime.sendMessage({
        type: 'REPORT_INCIDENT',
        data: {
          text: `User visited known suspicious domain: ${currentHost}`,
          platform: window.location.href,
          threatType: threatType,
          riskLevel: riskLevel
        }
      });
      
      // Inject a warning banner
      const banner = document.createElement('div');
      banner.style.position = 'fixed';
      banner.style.top = '0';
      banner.style.left = '0';
      banner.style.width = '100%';
      banner.style.backgroundColor = '#dc2626';
      banner.style.color = '#fff';
      banner.style.padding = '16px';
      banner.style.textAlign = 'center';
      banner.style.zIndex = '999999';
      banner.style.fontFamily = 'sans-serif';
      banner.style.fontWeight = 'bold';
      banner.innerHTML = `⚠️ NetAegis Junior Guardian: Suspicious Domain Detected (${threatType}). Alert sent to parent.`;
      
      document.body.appendChild(banner);
    }
  }

  // Delay slightly to ensure page load
  setTimeout(init, 1000);
})();
