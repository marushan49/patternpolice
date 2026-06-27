/**
 * PatternPolice — Content Script
 * Scans page for dark patterns, highlights them, reports to background
 */

(function() {
  'use strict';

  const SCAN_DELAY = 500;
  const MAX_TEXT_LENGTH = 500;
  let detectedPatterns = [];
  let scannedElements = new WeakSet();
  let manipulationScore = 0;

  // --- Main Detection Engine ---

  function getVisibleText(el) {
    const text = el.innerText || el.textContent || '';
    return text.substring(0, MAX_TEXT_LENGTH).trim();
  }

  function isVisible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    const rect = el.getBoundingClientRect();
    const style = window.getComputedStyle(el);
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      style.display !== 'none' &&
      style.visibility !== 'hidden' &&
      style.opacity !== '0'
    );
  }

  function checkTextPatterns(el, rule) {
    const text = getVisibleText(el);
    if (!text || text.length < 3) return false;
    for (const pattern of rule.textPatterns) {
      if (pattern.test(text)) {
        return { match: text.match(pattern)[0], fullText: text.substring(0, 100) };
      }
    }
    return false;
  }

  function checkSelectors(rule) {
    const results = [];
    if (!rule.selectors || rule.selectors.length === 0) return results;
    for (const selector of rule.selectors) {
      try {
        const elements = document.querySelectorAll(selector);
        elements.forEach(el => {
          if (isVisible(el) && !scannedElements.has(el)) {
            results.push({ element: el, matchType: 'selector', selector });
          }
        });
      } catch (e) { /* invalid selector, skip */ }
    }
    return results;
  }

  function checkHeuristics(rule) {
    const results = [];
    if (!rule.heuristic) return results;

    switch (rule.heuristic) {
      case 'button_size_asymmetry': {
        const modals = document.querySelectorAll('[class*="modal"], [class*="popup"], [class*="overlay"], [class*="dialog"]');
        modals.forEach(modal => {
          if (!isVisible(modal)) return;
          const buttons = modal.querySelectorAll('button, a[class*="btn"], [role="button"]');
          if (buttons.length >= 2) {
            const sizes = Array.from(buttons).map(b => {
              const rect = b.getBoundingClientRect();
              return { el: b, area: rect.width * rect.height };
            }).filter(b => b.area > 0);
            if (sizes.length >= 2) {
              sizes.sort((a, b) => b.area - a.area);
              if (sizes[0].area > sizes[sizes.length - 1].area * 2.5) {
                const smallBtn = sizes[sizes.length - 1].el;
                const text = getVisibleText(smallBtn).toLowerCase();
                if (text.includes('no') || text.includes('cancel') || text.includes('decline') || text.includes('skip')) {
                  results.push({ element: smallBtn, matchType: 'heuristic' });
                }
              }
            }
          }
        });
        break;
      }

      case 'button_color_asymmetry': {
        const containers = document.querySelectorAll('[class*="modal"], [class*="popup"], [class*="cta"], [class*="banner"]');
        containers.forEach(container => {
          if (!isVisible(container)) return;
          const buttons = container.querySelectorAll('button, a[class*="btn"], [role="button"]');
          if (buttons.length >= 2) {
            const btnData = Array.from(buttons).map(b => {
              const style = window.getComputedStyle(b);
              return { el: b, bg: style.backgroundColor, color: style.color };
            });
            const hasGrey = btnData.some(b => {
              const text = getVisibleText(b.el).toLowerCase();
              return (b.bg.includes('rgb(204') || b.bg.includes('rgb(153') || b.bg.includes('transparent')) &&
                (text.includes('no') || text.includes('skip') || text.includes('later'));
            });
            if (hasGrey) {
              const greyBtn = btnData.find(b => {
                const text = getVisibleText(b.el).toLowerCase();
                return (text.includes('no') || text.includes('skip') || text.includes('later'));
              });
              if (greyBtn) results.push({ element: greyBtn.el, matchType: 'heuristic' });
            }
          }
        });
        break;
      }

      case 'visual_hierarchy_manipulation': {
        const forms = document.querySelectorAll('form, [class*="consent"], [class*="permission"]');
        forms.forEach(form => {
          if (!isVisible(form)) return;
          const links = form.querySelectorAll('a');
          links.forEach(link => {
            const style = window.getComputedStyle(link);
            const fontSize = parseFloat(style.fontSize);
            const text = getVisibleText(link).toLowerCase();
            if (fontSize < 11 && (text.includes('opt out') || text.includes('unsubscribe') || text.includes('decline'))) {
              results.push({ element: link, matchType: 'heuristic' });
            }
          });
        });
        break;
      }

      case 'tiny_unsubscribe': {
        const links = document.querySelectorAll('a[href*="unsubscribe"], [class*="unsubscribe"]');
        links.forEach(link => {
          if (!isVisible(link)) return;
          const style = window.getComputedStyle(link);
          const fontSize = parseFloat(style.fontSize);
          if (fontSize < 11 || style.opacity < 0.5) {
            results.push({ element: link, matchType: 'heuristic' });
          }
        });
        break;
      }
    }

    return results;
  }

  function scanElement(el) {
    if (scannedElements.has(el)) return;
    if (!isVisible(el)) return;

    const rules = window.DARK_PATTERNS ? window.DARK_PATTERNS.rules : [];

    for (const rule of rules) {
      // Text pattern matching
      if (rule.textPatterns && rule.textPatterns.length > 0) {
        const match = checkTextPatterns(el, rule);
        if (match) {
          flagElement(el, rule, match);
          scannedElements.add(el);
          return;
        }
      }
    }
  }

  function scanPage() {
    const rules = window.DARK_PATTERNS ? window.DARK_PATTERNS.rules : [];
    if (rules.length === 0) return;

    // Text-based scanning on all text-containing elements
    const textElements = document.querySelectorAll(
      'p, span, div, a, button, label, h1, h2, h3, h4, h5, h6, li, td, th, strong, em, b, i, small'
    );
    textElements.forEach(el => scanElement(el));

    // Selector-based scanning
    rules.forEach(rule => {
      const selectorResults = checkSelectors(rule);
      selectorResults.forEach(({ element }) => {
        if (!scannedElements.has(element)) {
          flagElement(element, rule, { match: 'selector match', fullText: getVisibleText(element).substring(0, 100) });
          scannedElements.add(element);
        }
      });

      // Heuristic-based scanning
      const heuristicResults = checkHeuristics(rule);
      heuristicResults.forEach(({ element }) => {
        if (!scannedElements.has(element)) {
          flagElement(element, rule, { match: 'design pattern', fullText: getVisibleText(element).substring(0, 100) });
          scannedElements.add(element);
        }
      });
    });

    updateScore();
    reportToBackground();
  }

  // --- UI Highlighting ---

  function flagElement(el, rule, matchData) {
    const categories = window.DARK_PATTERNS.categories;
    const category = Object.values(categories).find(c => c.id === rule.category);
    if (!category) return;

    // Add highlight class
    el.classList.add('pp-detected');
    el.setAttribute('data-pp-severity', rule.severity >= 8 ? 'high' : rule.severity >= 6 ? 'medium' : 'low');
    el.setAttribute('data-pp-category', rule.category);

    // Create tooltip
    const tooltip = document.createElement('div');
    tooltip.className = 'pp-tooltip';
    tooltip.innerHTML = `
      <div class="pp-tooltip-header">
        <span class="pp-tooltip-icon">${category.icon}</span>
        <span class="pp-tooltip-category" style="color:${category.color}">${category.name}</span>
        <span class="pp-tooltip-severity pp-severity-${rule.severity >= 8 ? 'high' : rule.severity >= 6 ? 'medium' : 'low'}">
          ${rule.severity}/10
        </span>
      </div>
      <div class="pp-tooltip-title">${rule.name}</div>
      <div class="pp-tooltip-desc">${rule.description}</div>
      <div class="pp-tooltip-match">Detected: "${(matchData.match || '').substring(0, 50)}"</div>
    `;

    // Wrap element if not already wrapped
    if (!el.parentElement || !el.parentElement.classList.contains('pp-wrapper')) {
      const wrapper = document.createElement('div');
      wrapper.className = 'pp-wrapper';
      wrapper.style.position = 'relative';
      wrapper.style.display = 'inline-block';
      el.parentNode.insertBefore(wrapper, el);
      wrapper.appendChild(el);
      wrapper.appendChild(tooltip);
    } else {
      el.parentElement.appendChild(tooltip);
    }

    // Store detection
    detectedPatterns.push({
      ruleId: rule.id,
      ruleName: rule.name,
      category: rule.category,
      categoryName: category.name,
      categoryIcon: category.icon,
      categoryColor: category.color,
      severity: rule.severity,
      description: rule.description,
      matchText: (matchData.match || '').substring(0, 80),
      context: (matchData.fullText || '').substring(0, 100),
      timestamp: Date.now()
    });
  }

  function updateScore() {
    if (detectedPatterns.length === 0) {
      manipulationScore = 0;
      return;
    }

    const weights = window.CATEGORY_WEIGHTS || {};
    let totalWeightedSeverity = 0;
    let maxPossible = 0;

    detectedPatterns.forEach(p => {
      const weight = weights[p.category] || 1.0;
      totalWeightedSeverity += p.severity * weight;
      maxPossible += 10 * weight;
    });

    // Scale: few patterns = low score, many high-severity = high score
    const densityFactor = Math.min(detectedPatterns.length / 5, 2.0);
    const rawScore = (totalWeightedSeverity / Math.max(maxPossible, 1)) * 100 * densityFactor;
    manipulationScore = Math.min(Math.round(rawScore), 100);
  }

  // --- Communication with Background ---

  function reportToBackground() {
    try {
      chrome.runtime.sendMessage({
        type: 'PATTERN_REPORT',
        data: {
          url: window.location.href,
          hostname: window.location.hostname,
          patterns: detectedPatterns,
          score: manipulationScore,
          count: detectedPatterns.length,
          timestamp: Date.now()
        }
      });
    } catch (e) {
      // Extension context may be invalidated
    }
  }

  // Listen for requests from popup
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === 'GET_PAGE_DATA') {
      sendResponse({
        patterns: detectedPatterns,
        score: manipulationScore,
        count: detectedPatterns.length,
        url: window.location.href,
        hostname: window.location.hostname
      });
      return true;
    }
    if (msg.type === 'RESCAN') {
      detectedPatterns = [];
      scannedElements = new WeakSet();
      document.querySelectorAll('.pp-detected').forEach(el => {
        el.classList.remove('pp-detected');
        el.removeAttribute('data-pp-severity');
        el.removeAttribute('data-pp-category');
      });
      document.querySelectorAll('.pp-tooltip, .pp-wrapper').forEach(el => el.remove());
      scanPage();
      sendResponse({ success: true });
      return true;
    }
  });

  // --- MutationObserver for Dynamic Content ---

  const observer = new MutationObserver((mutations) => {
    let shouldScan = false;
    for (const mutation of mutations) {
      if (mutation.addedNodes.length > 0) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType === 1 && !node.classList?.contains('pp-tooltip') && !node.classList?.contains('pp-wrapper')) {
            shouldScan = true;
            break;
          }
        }
      }
      if (shouldScan) break;
    }
    if (shouldScan) {
      clearTimeout(window._ppScanTimeout);
      window._ppScanTimeout = setTimeout(scanPage, SCAN_DELAY);
    }
  });

  // --- Initialize ---

  function init() {
    // Initial scan
    setTimeout(scanPage, SCAN_DELAY);

    // Watch for dynamic content
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Periodic re-scan for timer-based content
    setInterval(() => {
      const countdowns = document.querySelectorAll('[class*="countdown"], [class*="timer"], [data-countdown]');
      if (countdowns.length > 0) {
        countdowns.forEach(el => {
          if (!scannedElements.has(el) && isVisible(el)) {
            const rules = window.DARK_PATTERNS.rules.filter(r => r.category === 'fake_urgency');
            rules.forEach(rule => {
              if (rule.selectors) {
                rule.selectors.forEach(sel => {
                  if (el.matches(sel)) {
                    flagElement(el, rule, { match: 'countdown timer', fullText: getVisibleText(el) });
                    scannedElements.add(el);
                  }
                });
              }
            });
          }
        });
      }
    }, 5000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
