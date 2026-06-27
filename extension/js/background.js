/**
 * PatternPolice — Background Service Worker
 * Badge management, stats tracking, popup data serving
 */

// Current tab data cache
const tabData = new Map();

// --- Badge Management ---

function updateBadge(tabId, count) {
  const text = count > 0 ? String(count) : '';
  const color = count === 0 ? '#4CAF50' : count <= 3 ? '#FF9800' : '#F44336';

  chrome.action.setBadgeText({ text, tabId });
  chrome.action.setBadgeBackgroundColor({ color, tabId });
}

// --- Message Handling ---

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'PATTERN_REPORT' && sender.tab) {
    const tabId = sender.tab.id;
    const data = msg.data;

    // Cache tab data
    tabData.set(tabId, data);

    // Update badge
    updateBadge(tabId, data.count);

    // Store stats
    storeStats(data);

    sendResponse({ received: true });
    return true;
  }

  if (msg.type === 'GET_TAB_DATA') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        const data = tabData.get(tabs[0].id);
        if (data) {
          sendResponse(data);
        } else {
          // Try to get data from content script
          chrome.tabs.sendMessage(tabs[0].id, { type: 'GET_PAGE_DATA' }, (response) => {
            if (chrome.runtime.lastError) {
              sendResponse({ patterns: [], score: 0, count: 0, url: '', hostname: '' });
            } else {
              sendResponse(response || { patterns: [], score: 0, count: 0, url: '', hostname: '' });
            }
          });
        }
      } else {
        sendResponse({ patterns: [], score: 0, count: 0, url: '', hostname: '' });
      }
    });
    return true;
  }

  if (msg.type === 'GET_WEEKLY_STATS') {
    getWeeklyStats().then(stats => sendResponse(stats));
    return true;
  }

  if (msg.type === 'RESCAN_TAB') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { type: 'RESCAN' }, (response) => {
          sendResponse(response || { success: false });
        });
      }
    });
    return true;
  }
});

// --- Stats Storage ---

async function storeStats(data) {
  if (!data || !data.hostname || data.count === 0) return;

  const today = new Date().toISOString().split('T')[0];
  const key = `stats_${today}`;

  try {
    const result = await chrome.storage.local.get(key);
    const dayStats = result[key] || { sites: {}, totalPatterns: 0, totalScans: 0, categories: {} };

    // Update site stats
    if (!dayStats.sites[data.hostname]) {
      dayStats.sites[data.hostname] = { count: 0, score: 0, visits: 0 };
    }
    dayStats.sites[data.hostname].count = Math.max(dayStats.sites[data.hostname].count, data.count);
    dayStats.sites[data.hostname].score = Math.max(dayStats.sites[data.hostname].score, data.score);
    dayStats.sites[data.hostname].visits++;

    // Update totals
    dayStats.totalPatterns += data.count;
    dayStats.totalScans++;

    // Update category breakdown
    if (data.patterns) {
      data.patterns.forEach(p => {
        if (!dayStats.categories[p.category]) {
          dayStats.categories[p.category] = 0;
        }
        dayStats.categories[p.category]++;
      });
    }

    await chrome.storage.local.set({ [key]: dayStats });
  } catch (e) {
    console.error('PatternPolice: Error storing stats', e);
  }
}

async function getWeeklyStats() {
  const stats = {
    days: [],
    totalPatterns: 0,
    totalScans: 0,
    worstSites: [],
    topCategories: {},
    dailyScores: []
  };

  try {
    const today = new Date();
    const keys = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dayStr = date.toISOString().split('T')[0];
      keys.push(`stats_${dayStr}`);
    }

    const result = await chrome.storage.local.get(keys);

    const siteScores = {};

    keys.forEach(key => {
      const dayData = result[key];
      if (dayData) {
        stats.totalPatterns += dayData.totalPatterns || 0;
        stats.totalScans += dayData.totalScans || 0;
        stats.dailyScores.push(dayData.totalPatterns || 0);

        // Aggregate categories
        Object.entries(dayData.categories || {}).forEach(([cat, count]) => {
          stats.topCategories[cat] = (stats.topCategories[cat] || 0) + count;
        });

        // Track worst sites
        Object.entries(dayData.sites || {}).forEach(([site, data]) => {
          if (!siteScores[site]) siteScores[site] = { score: 0, count: 0 };
          siteScores[site].score = Math.max(siteScores[site].score, data.score);
          siteScores[site].count += data.count;
        });
      } else {
        stats.dailyScores.push(0);
      }
    });

    // Top 5 worst sites
    stats.worstSites = Object.entries(siteScores)
      .map(([site, data]) => ({ site, ...data }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

  } catch (e) {
    console.error('PatternPolice: Error getting stats', e);
  }

  return stats;
}

// --- Tab Lifecycle ---

chrome.tabs.onRemoved.addListener((tabId) => {
  tabData.delete(tabId);
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === 'loading') {
    tabData.delete(tabId);
    updateBadge(tabId, 0);
  }
});

// --- Install Handler ---

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    chrome.storage.local.set({
      settings: {
        enabled: true,
        showTooltips: true,
        highlightStyle: 'border',
        sensitivity: 'medium'
      }
    });
  }
});
