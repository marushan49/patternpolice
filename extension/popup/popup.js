/**
 * PatternPolice — Popup Script
 * Fetches data from background/content, renders UI
 */

document.addEventListener('DOMContentLoaded', () => {
  // XSS sanitization helper
  function esc(str) {
    const div = document.createElement('div');
    div.textContent = String(str);
    return div.innerHTML;
  }

  initTabs();
  loadPageData();
  loadWeeklyStats();

  document.getElementById('rescanBtn').addEventListener('click', rescan);
});

// --- Tab Navigation ---

function initTabs() {
  const tabs = document.querySelectorAll('.pp-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const panels = document.querySelectorAll('.pp-panel');
      panels.forEach(p => p.classList.add('pp-hidden'));

      const targetId = tab.dataset.tab + 'Panel';
      document.getElementById(targetId).classList.remove('pp-hidden');
    });
  });
}

// --- Load Page Data ---

function loadPageData() {
  chrome.runtime.sendMessage({ type: 'GET_TAB_DATA' }, (response) => {
    if (chrome.runtime.lastError || !response) {
      setEmptyState();
      return;
    }
    renderPageData(response);
  });
}

function renderPageData(data) {
  const { patterns, score, count, hostname } = data;

  // Site name
  document.getElementById('siteName').textContent = hostname || 'Unknown site';

  // Score gauge
  updateGauge(score || 0);

  // Summary counts
  document.getElementById('totalCount').textContent = count || 0;
  const highCount = (patterns || []).filter(p => p.severity >= 8).length;
  document.getElementById('highCount').textContent = highCount;
  const categories = new Set((patterns || []).map(p => p.category));
  document.getElementById('categoriesCount').textContent = categories.size;

  // Score description
  const desc = getScoreDescription(score || 0);
  document.getElementById('scoreDesc').textContent = desc;

  // Pattern list
  renderPatternsList(patterns || []);
}

function updateGauge(score) {
  const circle = document.getElementById('gaugeCircle');
  const valueEl = document.getElementById('scoreValue');
  const circumference = 314; // 2 * PI * 50

  const offset = circumference - (score / 100) * circumference;
  circle.style.strokeDashoffset = offset;

  // Color based on score
  let color;
  if (score === 0) color = '#4CAF50';
  else if (score <= 25) color = '#8BC34A';
  else if (score <= 50) color = '#FF9800';
  else if (score <= 75) color = '#FF5722';
  else color = '#F44336';

  circle.style.stroke = color;
  valueEl.textContent = score;
  valueEl.style.color = color;
}

function getScoreDescription(score) {
  if (score === 0) return 'Clean! No manipulative patterns detected.';
  if (score <= 20) return 'Minor issues. A few subtle persuasion tactics found.';
  if (score <= 40) return 'Moderate. Several manipulative patterns detected.';
  if (score <= 60) return 'Concerning. This site uses multiple dark patterns.';
  if (score <= 80) return 'Highly manipulative. Proceed with extreme caution!';
  return 'Severe! This site is aggressively manipulative.';
}

function renderPatternsList(patterns) {
  const list = document.getElementById('patternsList');

  if (!patterns || patterns.length === 0) {
    list.innerHTML = '<div class="pp-empty">No dark patterns detected on this page. 🎉</div>';
    return;
  }

  // Sort by severity (high first)
  const sorted = [...patterns].sort((a, b) => b.severity - a.severity);

  list.innerHTML = sorted.map(p => {
    const sevClass = p.severity >= 8 ? 'high' : p.severity >= 6 ? 'medium' : 'low';
    return `
      <div class="pp-pattern-item" style="--cat-color: ${p.categoryColor || '#ff4444'}">
        <span class="pp-pattern-icon">${p.categoryIcon || '⚠️'}</span>
        <div class="pp-pattern-info">
          <div class="pp-pattern-name">${escapeHtml(p.ruleName)}</div>
          <div class="pp-pattern-category">${escapeHtml(p.categoryName)}</div>
          <div class="pp-pattern-desc">${escapeHtml(p.description)}</div>
        </div>
        <span class="pp-pattern-severity pp-sev-${sevClass}">${p.severity}/10</span>
      </div>
    `;
  }).join('');
}

// --- Weekly Stats ---

function loadWeeklyStats() {
  chrome.runtime.sendMessage({ type: 'GET_WEEKLY_STATS' }, (response) => {
    if (chrome.runtime.lastError || !response) return;
    renderWeeklyStats(response);
  });
}

function renderWeeklyStats(stats) {
  document.getElementById('weekTotal').textContent = stats.totalPatterns || 0;
  document.getElementById('weekScans').textContent = stats.totalScans || 0;

  // Top categories
  const catContainer = document.getElementById('topCategories');
  const catNames = {
    fake_urgency: '⏰ Fake Urgency',
    confirm_shaming: '😢 Confirm-shaming',
    hidden_costs: '💸 Hidden Costs',
    forced_continuity: '🔄 Forced Continuity',
    misdirection: '🎯 Misdirection',
    trick_questions: '❓ Trick Questions',
    sneak_into_basket: '🛒 Sneak into Basket',
    roach_motel: '🪤 Roach Motel'
  };

  const sortedCats = Object.entries(stats.topCategories || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  if (sortedCats.length === 0) {
    catContainer.innerHTML = '<div class="pp-empty">No data yet</div>';
  } else {
    catContainer.innerHTML = sortedCats.map(([cat, count]) => `
      <div class="pp-cat-item">
        <span class="pp-cat-name">${catNames[cat] || cat}</span>
        <span class="pp-cat-count">${count}</span>
      </div>
    `).join('');
  }

  // Worst sites
  const sitesContainer = document.getElementById('worstSites');
  if (!stats.worstSites || stats.worstSites.length === 0) {
    sitesContainer.innerHTML = '<div class="pp-empty">No data yet</div>';
  } else {
    sitesContainer.innerHTML = stats.worstSites.map(s => `
      <div class="pp-site-item">
        <span class="pp-site-name-stat">${escapeHtml(s.site)}</span>
        <span class="pp-site-score">${s.score}/100</span>
      </div>
    `).join('');
  }

  // Weekly chart
  const chartContainer = document.getElementById('weekChart');
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const scores = stats.dailyScores || [0, 0, 0, 0, 0, 0, 0];
  const maxScore = Math.max(...scores, 1);

  chartContainer.innerHTML = scores.map((s, i) => {
    const height = Math.max((s / maxScore) * 100, 5);
    return `<div class="pp-chart-bar" style="height: ${height}%" data-day="${days[i]}"></div>`;
  }).join('');
}

// --- Actions ---

function rescan() {
  const btn = document.getElementById('rescanBtn');
  btn.textContent = '⏳';
  btn.disabled = true;

  chrome.runtime.sendMessage({ type: 'RESCAN_TAB' }, () => {
    setTimeout(() => {
      btn.textContent = '🔄';
      btn.disabled = false;
      loadPageData();
    }, 1500);
  });
}

// --- Utilities ---

function setEmptyState() {
  document.getElementById('siteName').textContent = 'No page loaded';
  document.getElementById('scoreDesc').textContent = 'Open a webpage to start scanning.';
  updateGauge(0);
}

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
