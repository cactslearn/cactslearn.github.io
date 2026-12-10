/**
 * CACTS Pune - 365-Day Evergreen Calendar & Content Library Engine
 * Filename: js/planner-engine.js
 * Description: Loads pre-built js/annual-calendar-365.json (366 MM-DD repeatable slots) and
 *              js/content-index.json (246 enriched pages), renders the Selected Day Spotlight
 *              (defaulting to today's MM-DD date with live card graphic preview & pre-attached post),
 *              12-month calendar views, full-library filters, and 365-day annual CSV/JSON exports.
 */

window.CactsPlannerEngine = (function () {
  'use strict';

  const MONTH_NAMES = [
    '', 'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  let annualCalendar = null;
  let calendarDaysMap = {};
  let calendarDaysList = [];
  let rawContentIndex = [];
  let urgentQueue = [];
  let evergreenQueue = [];

  let activeMode = 'calendar'; // 'calendar' | 'library'
  let activeMonth = 12;
  let selectedMonthDay = '';
  let todayMonthDay = '';

  let currentFilter = 'ALL';
  let currentDayFilter = 'ALL';
  let searchQuery = '';

  let spotlightBlob = null;
  let spotlightObjectUrl = null;

  document.addEventListener('DOMContentLoaded', () => {
    initPlannerEngine();
  });

  function formatMmDd(monthNum, dayNum) {
    return `${String(monthNum).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
  }

  function getTodayLocalInfo() {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const d = now.getDate();
    return {
      isoDate: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      mmDd: formatMmDd(m, d),
      month: m,
      day: d
    };
  }

  function resolveMmDdFromDateString(isoStr) {
    if (!isoStr || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) return null;
    const parts = isoStr.split('-');
    return `${parts[1]}-${parts[2]}`;
  }

  async function initPlannerEngine() {
    try {
      const [calResp, idxResp] = await Promise.all([
        fetch('js/annual-calendar-365.json'),
        fetch('js/content-index.json')
      ]);

      if (!calResp.ok || !idxResp.ok) {
        throw new Error('Failed to load annual calendar or content index');
      }

      annualCalendar = await calResp.json();
      rawContentIndex = await idxResp.json();

      calendarDaysMap = (annualCalendar && annualCalendar.days) || {};
      calendarDaysList = Object.keys(calendarDaysMap)
        .sort()
        .map(k => calendarDaysMap[k]);

      const todayInfo = getTodayLocalInfo();
      todayMonthDay = calendarDaysMap[todayInfo.mmDd] ? todayInfo.mmDd : '12-07';
      selectedMonthDay = todayMonthDay;
      activeMonth = parseInt(selectedMonthDay.split('-')[0], 10) || 12;

      const dateInput = document.getElementById('plannerDateInput');
      if (dateInput) dateInput.value = todayInfo.isoDate;

      processQueues();
      bindEvents();
      setupKeyboardShortcuts();
      highlightTodayDayCard();

      await selectCalendarDay(selectedMonthDay);
      renderWorkspace();
    } catch (e) {
      console.error('Planner initialization error:', e);
      const grid = document.getElementById('calendarMonthGrid');
      if (grid) {
        grid.innerHTML = '<div class="planner-error-msg">Failed to load 365-day calendar data. Run scripts/build.py first.</div>';
      }
    }
  }

  function highlightTodayDayCard() {
    const daysMap = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const todayKey = daysMap[new Date().getDay()];
    const todayCard = document.querySelector(`.planner-schedule-day-card[data-day="${todayKey}"]`);
    if (todayCard) {
      todayCard.classList.add('is-today');
      const nameElem = todayCard.querySelector('.planner-day-name');
      if (nameElem && !nameElem.querySelector('.planner-today-pill')) {
        nameElem.innerHTML += ' <span class="planner-today-pill">TODAY</span>';
      }
    }
  }

  function isExcludedFromPlanner(item) {
    const urlLower = (item.url || '').toLowerCase();
    const schema = (item.schema_type || '').toUpperCase();
    if (schema.includes('JOB') || urlLower.startsWith('/jobs/')) return true;
    if (
      urlLower === '/privacy-policy.html' ||
      urlLower === '/terms-conditions.html' ||
      urlLower === '/sitemap.html' ||
      urlLower === '/contact.html' ||
      urlLower === '/about.html' ||
      urlLower === '/feeds/index.html'
    ) {
      return true;
    }
    if (urlLower.startsWith('/locations/') && urlLower !== '/locations/pune.html') return true;
    return false;
  }

  function processQueues() {
    urgentQueue = [];
    evergreenQueue = [];
    const recommendedItems = rawContentIndex.filter(it => !isExcludedFromPlanner(it));

    recommendedItems.forEach((item, idx) => {
      item.gridIndex = idx;
      const schema = (item.schema_type || '').toUpperCase();
      const urlLower = (item.url || '').toLowerCase();
      const isRecommendedHero =
        schema.includes('CREDENTIAL') ||
        schema.includes('ACADEMIC') ||
        schema.includes('OJT') ||
        schema.includes('REPORT') ||
        schema.includes('SHOWCASE') ||
        schema.includes('REVIEW') ||
        schema.includes('WEBAPPLICATION') ||
        urlLower.endsWith('/index.html') ||
        urlLower.includes('/comparisons/') ||
        urlLower.includes('verify.html') ||
        urlLower.includes('reviews.html') ||
        urlLower.includes('academic-projects.html') ||
        urlLower.includes('ojt-internship.html') ||
        item.is_new;

      if (isRecommendedHero) urgentQueue.push(item);
      else evergreenQueue.push(item);
    });
  }

  function bindEvents() {
    const dateInput = document.getElementById('plannerDateInput');
    const jumpTodayBtn = document.getElementById('jumpToTodayBtn');
    const modeCalendarBtn = document.getElementById('modeCalendarBtn');
    const modeLibraryBtn = document.getElementById('modeLibraryBtn');
    const searchInput = document.getElementById('plannerSearchInput');
    const monthTabs = document.querySelectorAll('.planner-month-tab');
    const filterPills = document.querySelectorAll('.planner-filter-pill');
    const dayCards = document.querySelectorAll('.planner-schedule-day-card');

    if (dateInput) {
      dateInput.addEventListener('change', async e => {
        const mmDd = resolveMmDdFromDateString(e.target.value);
        if (mmDd && calendarDaysMap[mmDd]) {
          activeMonth = parseInt(mmDd.split('-')[0], 10);
          await selectCalendarDay(mmDd);
          renderCalendarGrid();
        }
      });
    }

    if (jumpTodayBtn) {
      jumpTodayBtn.addEventListener('click', async () => {
        const todayInfo = getTodayLocalInfo();
        if (dateInput) dateInput.value = todayInfo.isoDate;
        activeMonth = parseInt(todayMonthDay.split('-')[0], 10);
        await selectCalendarDay(todayMonthDay);
        renderCalendarGrid();
      });
    }

    if (modeCalendarBtn && modeLibraryBtn) {
      modeCalendarBtn.addEventListener('click', () => switchMode('calendar'));
      modeLibraryBtn.addEventListener('click', () => switchMode('library'));
    }

    monthTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        activeMonth = parseInt(tab.dataset.month || '1', 10);
        renderCalendarGrid();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', e => {
        searchQuery = e.target.value.toLowerCase().trim();
        renderWorkspace();
      });
    }

    filterPills.forEach(pill => {
      pill.addEventListener('click', e => {
        filterPills.forEach(p => p.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter || 'ALL';
        dayCards.forEach(dc => dc.classList.remove('active'));
        currentDayFilter = 'ALL';
        renderLibrary();
      });
    });

    dayCards.forEach(dayCard => {
      dayCard.addEventListener('click', e => {
        const clicked = e.currentTarget;
        const targetDay = clicked.dataset.day || 'ALL';
        if (clicked.classList.contains('active')) {
          clicked.classList.remove('active');
          currentDayFilter = 'ALL';
        } else {
          dayCards.forEach(dc => dc.classList.remove('active'));
          clicked.classList.add('active');
          currentDayFilter = targetDay;
        }
        filterPills.forEach(p => p.classList.remove('active'));
        const allPill = document.querySelector('.planner-filter-pill[data-filter="ALL"]');
        if (allPill) allPill.classList.add('active');
        currentFilter = 'ALL';
        renderLibrary();
      });
    });

    // Spotlight actions
    const postArea = document.getElementById('spotlightPostText');
    if (postArea) {
      postArea.addEventListener('input', updateSpotlightCharBadge);
    }

    const copyFullBtn = document.getElementById('spotlightCopyFullBtn');
    if (copyFullBtn) {
      copyFullBtn.addEventListener('click', async () => {
        const text = (postArea && postArea.value.trim()) || '';
        await copyTextWithFeedback(copyFullBtn, text, 'Copied!');
      });
    }

    const copyNoTagsBtn = document.getElementById('spotlightCopyNoTagsBtn');
    if (copyNoTagsBtn) {
      copyNoTagsBtn.addEventListener('click', async () => {
        const raw = (postArea && postArea.value) || '';
        const stripped = raw.split('\n')
          .map(ln => ln.split(/\s+/).filter(w => !w.startsWith('#')).join(' ').trim())
          .filter((ln, i, arr) => ln.length > 0 || (i > 0 && arr[i - 1].length > 0))
          .join('\n')
          .replace(/\n{3,}/g, '\n\n')
          .trim();
        await copyTextWithFeedback(copyNoTagsBtn, stripped, 'Copied Text + URL!');
      });
    }

    const markSharedBtn = document.getElementById('spotlightMarkSharedBtn');
    if (markSharedBtn) {
      markSharedBtn.addEventListener('click', () => {
        const slot = calendarDaysMap[selectedMonthDay];
        if (!slot) return;
        markUrlShared(slot.canonical_url);
        markSharedBtn.innerText = 'Marked Shared ✓';
        setTimeout(() => { markSharedBtn.innerText = 'Mark Shared'; }, 1800);
        updateCoverageStats();
        renderWorkspace();
      });
    }

    const dlBtn = document.getElementById('spotlightDownloadBtn');
    if (dlBtn) {
      dlBtn.addEventListener('click', () => {
        if (!spotlightBlob) return;
        const a = document.createElement('a');
        a.href = spotlightObjectUrl;
        a.download = `cacts-${selectedMonthDay}-card.png`;
        a.click();
      });
    }

    const openStudioBtn = document.getElementById('spotlightOpenStudioBtn');
    if (openStudioBtn) {
      openStudioBtn.addEventListener('click', () => {
        const slot = calendarDaysMap[selectedMonthDay];
        if (!slot || !window.CactsSocialShareEngine) return;
        const payload = {
          ...slot,
          post_text: (postArea && postArea.value.trim()) || slot.post_text
        };
        window.CactsSocialShareEngine.openModalForUrl(slot.url, payload);
      });
    }

    // Exports
    const csvBtn = document.getElementById('exportAnnualCsvBtn');
    const jsonBtn = document.getElementById('exportAnnualJsonBtn');
    const histBtn = document.getElementById('exportHistoryBtn');
    if (csvBtn) csvBtn.addEventListener('click', exportAnnualCsv);
    if (jsonBtn) jsonBtn.addEventListener('click', exportAnnualJson);
    if (histBtn) histBtn.addEventListener('click', exportShareHistoryCsv);
  }

  function switchMode(mode) {
    activeMode = mode === 'library' ? 'library' : 'calendar';
    document.getElementById('modeCalendarBtn')?.classList.toggle('active', activeMode === 'calendar');
    document.getElementById('modeLibraryBtn')?.classList.toggle('active', activeMode === 'library');

    const calCtrl = document.getElementById('calendarControlsPanel');
    const libCtrl = document.getElementById('libraryControlsPanel');
    const calView = document.getElementById('calendarViewSection');
    const libView = document.getElementById('libraryViewSection');

    if (calCtrl) calCtrl.style.display = activeMode === 'calendar' ? 'block' : 'none';
    if (calView) calView.style.display = activeMode === 'calendar' ? 'block' : 'none';
    if (libCtrl) libCtrl.style.display = activeMode === 'library' ? 'block' : 'none';
    if (libView) libView.style.display = activeMode === 'library' ? 'block' : 'none';

    renderWorkspace();
  }

  function setupKeyboardShortcuts() {
    document.addEventListener('keydown', e => {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        const searchInput = document.getElementById('plannerSearchInput');
        if (searchInput) searchInput.focus();
      }
      if (e.key === 'Escape') {
        const modal = document.getElementById('cactsSocialModal');
        if (modal && modal.classList.contains('active')) {
          modal.classList.remove('active');
        }
      }
    });
  }

  async function selectCalendarDay(mmDd) {
    const slot = calendarDaysMap[mmDd] || calendarDaysList[0];
    if (!slot) return;
    selectedMonthDay = slot.month_day;

    const isToday = selectedMonthDay === todayMonthDay;
    const dayMetaEl = document.getElementById('spotlightDayMeta');
    const pillarEl = document.getElementById('spotlightPillarBadge');
    const angleEl = document.getElementById('spotlightAngleBadge');
    const titleEl = document.getElementById('spotlightDateTitle');
    const linkEl = document.getElementById('spotlightTargetLink');
    const postEl = document.getElementById('spotlightPostText');
    const visHeadEl = document.getElementById('spotlightVisualHeadline');
    const visMetaEl = document.getElementById('spotlightVisualMeta');
    const imgEl = document.getElementById('spotlightCardPreview');

    if (dayMetaEl) {
      const leapTxt = slot.is_leap_bonus ? 'Leap Bonus' : `Day ${slot.day_of_year} / 365`;
      dayMetaEl.innerText = `${isToday ? 'TODAY • ' : ''}${leapTxt} • Repeats Yearly (${slot.month_day})`;
    }
    if (pillarEl) pillarEl.innerText = slot.pillar;
    if (angleEl) angleEl.innerText = `${slot.angle_label}${slot.angle_pass === 2 ? ' (Pass 2 Angle)' : ''}`;
    if (titleEl) titleEl.innerText = `${slot.date_label} — Pre-Attached Post & Card`;
    if (linkEl) {
      linkEl.href = slot.url;
      linkEl.innerText = `${slot.title} (${slot.url}) ↗`;
    }
    if (postEl) {
      postEl.value = slot.post_text;
      updateSpotlightCharBadge();
    }
    if (visHeadEl && slot.card_visual) {
      visHeadEl.innerText = `${slot.card_visual.headline} — [${slot.card_visual.layout_mode}]`;
    }

    if (window.CactsSocialShareEngine && typeof window.CactsSocialShareEngine.renderSlotCardBlob === 'function') {
      try {
        const res = await window.CactsSocialShareEngine.renderSlotCardBlob(slot, '1080x1080');
        if (spotlightObjectUrl) URL.revokeObjectURL(spotlightObjectUrl);
        spotlightBlob = res.blob;
        spotlightObjectUrl = URL.createObjectURL(res.blob);
        if (imgEl) imgEl.src = spotlightObjectUrl;
        if (visMetaEl) visMetaEl.innerText = `${res.themeLabel} • Layout: ${res.layoutMode}`;
      } catch (err) {
        console.error('Spotlight render failed:', err);
      }
    }
  }

  function updateSpotlightCharBadge() {
    const postEl = document.getElementById('spotlightPostText');
    const badgeEl = document.getElementById('spotlightCharBadge');
    if (!postEl || !badgeEl) return;
    const len = postEl.value.trim().length;
    badgeEl.innerText = `${len} / 280`;
    badgeEl.classList.toggle('over', len > 280);
  }

  function updateCoverageStats() {
    const totalCountElem = document.getElementById('totalIndexedCount');
    const totalCalElem = document.getElementById('totalCalendarCount');
    const coverageTextElem = document.getElementById('syndicatedCoverageText');
    const progressBarElem = document.getElementById('syndicatedProgressBar');

    if (totalCountElem) totalCountElem.innerText = rawContentIndex.length;
    if (totalCalElem) totalCalElem.innerText = calendarDaysList.length;

    const recommendedPool = rawContentIndex.filter(it => !isExcludedFromPlanner(it));
    const shareHistory = getShareHistory();
    const totalCount = recommendedPool.length;
    if (totalCountElem) totalCountElem.innerText = totalCount;
    const sharedSet = new Set(shareHistory.filter(url => recommendedPool.some(item => item.url === url || item.canonical_url === url)));
    const sharedCount = sharedSet.size;
    const pct = totalCount > 0 ? Math.round((sharedCount / totalCount) * 100) : 0;

    if (coverageTextElem) coverageTextElem.innerText = `${sharedCount} / ${totalCount} (${pct}%)`;
    if (progressBarElem) progressBarElem.style.width = `${pct}%`;
  }

  function renderWorkspace() {
    updateCoverageStats();
    if (activeMode === 'calendar') renderCalendarGrid();
    else renderLibrary();
  }

  function renderCalendarGrid() {
    const grid = document.getElementById('calendarMonthGrid');
    const heading = document.getElementById('calendarMonthHeading');
    const hint = document.getElementById('calendarMonthHint');
    const countBadge = document.getElementById('searchResultCount');
    if (!grid) return;

    document.querySelectorAll('.planner-month-tab').forEach(tab => {
      tab.classList.toggle('active', parseInt(tab.dataset.month || '0', 10) === activeMonth && !searchQuery);
    });

    const matches = calendarDaysList.filter(slot => {
      if (searchQuery) {
        const hay = `${slot.date_label} ${slot.month_day} ${slot.title} ${slot.topic} ${slot.pillar} ${slot.angle_label} ${slot.post_text} ${slot.url}`.toLowerCase();
        return hay.includes(searchQuery);
      }
      return slot.month === activeMonth;
    });

    if (heading) {
      heading.innerText = searchQuery
        ? `Calendar Search Across All ${calendarDaysList.length} Days`
        : `${MONTH_NAMES[activeMonth]} Schedule (${matches.length} Days • Repeats Every Year)`;
    }
    if (hint) {
      hint.innerText = searchQuery
        ? 'Showing matching calendar slots from Jan 1 – Dec 31'
        : 'Click any day to preview & edit its pre-attached post and card graphic above';
    }
    if (countBadge) {
      countBadge.innerText = `Showing ${matches.length} days`;
    }

    if (matches.length === 0) {
      grid.innerHTML = '<div class="planner-empty-msg">No scheduled days match your search query.</div>';
      return;
    }

    const shareHistory = getShareHistory();
    grid.innerHTML = matches.map(slot => {
      const isSelected = slot.month_day === selectedMonthDay;
      const isToday = slot.month_day === todayMonthDay;
      const isShared = shareHistory.includes(slot.url) || shareHistory.includes(slot.canonical_url);
      const visHeadline = (slot.card_visual && slot.card_visual.headline) || slot.title;

      return `
        <div class="planner-card planner-calendar-day-card ${isSelected ? 'is-selected' : ''} ${isToday ? 'is-today-day' : ''}" data-mmdd="${slot.month_day}">
          <div class="planner-card-header">
            <div class="planner-badge-group">
              <span class="planner-badge planner-day-pill-num">${slot.date_label}</span>
              ${isToday ? '<span class="planner-badge urgent-badge">Today</span>' : ''}
              ${isShared ? '<span class="planner-badge shared-badge">Shared</span>' : ''}
            </div>
            <span class="planner-card-date">Day ${slot.day_of_year}</span>
          </div>

          <h4 class="planner-card-title">${slot.topic || slot.title}</h4>
          <p class="planner-question-preview">${slot.post_hook || ''}</p>
          <p class="planner-card-visual-note"><strong>Card:</strong> ${visHeadline}</p>

          <div class="planner-card-footer">
            <span class="planner-view-link">${slot.angle_label}</span>
            <button type="button" class="planner-share-btn calendar-open-studio-btn" data-mmdd="${slot.month_day}">
              Open Studio
            </button>
          </div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('.planner-calendar-day-card').forEach(card => {
      card.addEventListener('click', async e => {
        if (e.target.closest('.calendar-open-studio-btn')) return;
        const mmDd = card.dataset.mmdd;
        if (!mmDd) return;
        const dateInput = document.getElementById('plannerDateInput');
        if (dateInput) {
          const year = (dateInput.value || '').split('-')[0] || String(new Date().getFullYear());
          dateInput.value = `${year}-${mmDd}`;
        }
        await selectCalendarDay(mmDd);
        renderCalendarGrid();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    grid.querySelectorAll('.calendar-open-studio-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const slot = calendarDaysMap[btn.dataset.mmdd];
        if (slot && window.CactsSocialShareEngine) {
          window.CactsSocialShareEngine.openModalForUrl(slot.url, slot);
        }
      });
    });
  }

  function renderLibrary() {
    const urgentContainer = document.getElementById('urgentCardsGrid');
    const evergreenContainer = document.getElementById('evergreenCardsGrid');
    const urgentHeader = document.getElementById('urgentSectionHeader');
    const evergreenHeader = document.getElementById('evergreenSectionHeader');
    const searchResultCountElem = document.getElementById('searchResultCount');

    const shareHistory = getShareHistory();
    const filteredUrgent = filterItems(urgentQueue);
    const filteredEvergreen = filterItems(evergreenQueue);
    const totalMatching = filteredUrgent.length + filteredEvergreen.length;

    if (searchResultCountElem) {
      searchResultCountElem.innerText = `Showing ${totalMatching} pages`;
    }

    if (totalMatching === 0) {
      if (urgentHeader) urgentHeader.style.display = 'block';
      if (evergreenHeader) evergreenHeader.style.display = 'none';
      if (urgentContainer) {
        urgentContainer.style.display = 'grid';
        urgentContainer.innerHTML = '<div class="planner-empty-msg">No content items match your current filter selection.</div>';
      }
      if (evergreenContainer) {
        evergreenContainer.style.display = 'none';
        evergreenContainer.innerHTML = '';
      }
      return;
    }

    if (urgentContainer) {
      if (filteredUrgent.length === 0) {
        if (urgentHeader) urgentHeader.style.display = 'none';
        urgentContainer.style.display = 'none';
        urgentContainer.innerHTML = '';
      } else {
        if (urgentHeader) urgentHeader.style.display = 'block';
        urgentContainer.style.display = 'grid';
        urgentContainer.innerHTML = filteredUrgent.map((item, idx) => renderContentCard(item, 'URGENT', shareHistory, idx)).join('');
      }
    }

    if (evergreenContainer) {
      if (filteredEvergreen.length === 0) {
        if (evergreenHeader) evergreenHeader.style.display = 'none';
        evergreenContainer.style.display = 'none';
        evergreenContainer.innerHTML = '';
      } else {
        if (evergreenHeader) evergreenHeader.style.display = 'block';
        evergreenContainer.style.display = 'grid';
        evergreenContainer.innerHTML = filteredEvergreen.map((item, idx) => renderContentCard(item, 'EVERGREEN', shareHistory, idx + filteredUrgent.length)).join('');
      }
    }

    attachCardShareEvents();
  }

  function filterItems(items) {
    const shareHistory = getShareHistory();
    return items.filter(item => {
      const itemSchema = (item.schema_type || '').toUpperCase();
      const urlLower = (item.url || '').toLowerCase();

      if (currentDayFilter !== 'ALL') {
        const isCourseOrCred = itemSchema.includes('CREDENTIAL') || urlLower.includes('verify.html') || urlLower.includes('certifications.html') || (urlLower.includes('/courses/') && urlLower.endsWith('/index.html'));
        const isFeeOrCourseHub = urlLower.includes('fees.html') || urlLower.includes('/fees/') || urlLower.includes('/projects.html') || urlLower.includes('/showcase/') || urlLower.includes('academic-projects') || urlLower.includes('ojt-internship');
        const isSyllabusOrComparison = urlLower.includes('syllabus.html') || urlLower.includes('/syllabus/') || urlLower.includes('comparison.html') || urlLower.includes('/comparisons/');
        const isBeginnerOrTool = urlLower.includes('beginner.html') || itemSchema.includes('WEBAPPLICATION') || itemSchema.includes('TOOL') || urlLower.includes('/tools/');
        const isGuideOrHub = urlLower.includes('/guides/') || urlLower === '/locations/pune.html' || urlLower === '/faqs.html';
        const isReview = itemSchema.includes('STUDENTREVIEWS') || urlLower.includes('reviews.html');
        const isRoadmapOrReport = urlLower.includes('roadmap.html') || itemSchema.includes('REPORT') || urlLower.includes('report') || urlLower.includes('interview-questions.html');

        if (currentDayFilter === 'MONDAY' && !isCourseOrCred) return false;
        if (currentDayFilter === 'TUESDAY' && (!isFeeOrCourseHub || isBeginnerOrTool || isRoadmapOrReport || isSyllabusOrComparison)) return false;
        if (currentDayFilter === 'WEDNESDAY' && !isSyllabusOrComparison) return false;
        if (currentDayFilter === 'THURSDAY' && !isBeginnerOrTool) return false;
        if (currentDayFilter === 'FRIDAY' && !isGuideOrHub) return false;
        if (currentDayFilter === 'SATURDAY' && !isReview) return false;
        if (currentDayFilter === 'SUNDAY' && !isRoadmapOrReport) return false;
      }

      if (currentFilter !== 'ALL') {
        if (currentFilter === 'UNSHARED') {
          if (shareHistory.includes(item.url) || shareHistory.includes(item.canonical_url)) return false;
        } else if (currentFilter === 'COURSE' && !itemSchema.includes('COURSE') && !itemSchema.includes('ACADEMIC') && !itemSchema.includes('OJT') && !urlLower.includes('/courses/') && !urlLower.includes('academic-projects') && !urlLower.includes('ojt-internship')) return false;
        else if (currentFilter === 'CREDENTIAL' && !itemSchema.includes('CREDENTIAL') && !urlLower.includes('verify.html')) return false;
        else if (currentFilter === 'TOOL' && (!itemSchema.includes('WEBAPPLICATION') && !itemSchema.includes('TOOL')) && !urlLower.includes('/tools/')) return false;
        else if (currentFilter === 'REPORT' && !itemSchema.includes('REPORT') && !urlLower.includes('report')) return false;
        else if (currentFilter === 'REVIEW' && !itemSchema.includes('STUDENTREVIEWS') && !urlLower.includes('reviews.html')) return false;
        else if (currentFilter === 'GUIDE' && !itemSchema.includes('ARTICLE') && !urlLower.includes('/guides/') && !urlLower.includes('/comparisons/') && !urlLower.includes('/showcase/')) return false;
      }

      if (searchQuery) {
        const hay = `${item.title} ${item.url} ${item.description} ${(item.default_hook || '')} ${(item.facts && (item.facts.skills || []).join(' ')) || ''}`.toLowerCase();
        if (!hay.includes(searchQuery)) return false;
      }

      return true;
    });
  }

  function renderContentCard(item, queueType, shareHistory, gridIndex = 0) {
    const isShared = shareHistory.includes(item.url) || shareHistory.includes(item.canonical_url);
    const badgeLabel = queueType === 'URGENT' ? 'Recommended' : 'Deep Dive';
    const badgeClass = queueType === 'URGENT' ? 'urgent-badge' : 'evergreen-badge';
    let hookPreview = item.default_hook || '';
    if (!hookPreview && window.CactsSocialShareEngine && typeof window.CactsSocialShareEngine.getQuestionPreview === 'function') {
      hookPreview = window.CactsSocialShareEngine.getQuestionPreview(item, gridIndex).question;
    }
    const visHead = (item.default_visual && item.default_visual.headline) || item.title;

    return `
      <div class="planner-card" data-url="${item.url}">
        <div class="planner-card-header">
          <div class="planner-badge-group">
            <span class="planner-badge ${badgeClass}">${badgeLabel}</span>
            ${isShared ? '<span class="planner-badge shared-badge">Shared</span>' : ''}
          </div>
          <span class="planner-card-date">${item.date || 'Recently'}</span>
        </div>

        <h4 class="planner-card-title">${item.title}</h4>
        <p class="planner-question-preview">${hookPreview}</p>
        <p class="planner-card-visual-note"><strong>Card:</strong> ${visHead}</p>

        <div class="planner-card-footer">
          <a href="${item.url}" target="_blank" class="planner-view-link">Open Page ↗</a>
          <button type="button" class="planner-share-btn" data-url="${item.url}" data-index="${gridIndex}">
            Open Studio
          </button>
        </div>
      </div>
    `;
  }

  function attachCardShareEvents() {
    document.querySelectorAll('.planner-share-btn[data-url]').forEach(btn => {
      btn.addEventListener('click', e => {
        const targetUrl = e.target.dataset.url;
        const gridIdx = parseInt(e.target.dataset.index || '0', 10);
        const matchedItem = rawContentIndex.find(i => i.url === targetUrl);
        const pageItemData = matchedItem ? { ...matchedItem, gridIndex: gridIdx } : { gridIndex: gridIdx };
        if (window.CactsSocialShareEngine) {
          window.CactsSocialShareEngine.openModalForUrl(targetUrl, pageItemData);
        }
      });
    });
  }

  function getShareHistory() {
    try {
      return JSON.parse(localStorage.getItem('cacts_share_history') || '[]');
    } catch (e) {
      return [];
    }
  }

  function markUrlShared(url) {
    if (!url) return;
    const history = getShareHistory();
    if (!history.includes(url)) {
      history.push(url);
      try {
        localStorage.setItem('cacts_share_history', JSON.stringify(history));
      } catch (e) {}
    }
  }

  async function copyTextWithFeedback(btn, text, okLabel) {
    const orig = btn.innerText;
    try {
      await navigator.clipboard.writeText(text);
      btn.innerText = okLabel;
    } catch (e) {
      btn.innerText = 'Copy Failed';
    }
    setTimeout(() => { btn.innerText = orig; }, 1800);
  }

  function truncateText(str, maxLen) {
    if (!str || str.length <= maxLen) return str || '';
    return str.substring(0, maxLen - 3) + '...';
  }

  function csvEscape(val) {
    return `"${String(val || '').replace(/"/g, '""')}"`;
  }

  function exportAnnualCsv() {
    let csvStr = 'MonthDay,DayOfYear,DateLabel,Pillar,Angle,LayoutMode,CardHeadline,PostText,CanonicalURL\n';
    calendarDaysList.forEach(slot => {
      csvStr += [
        csvEscape(slot.month_day),
        csvEscape(slot.day_of_year),
        csvEscape(slot.date_label),
        csvEscape(slot.pillar),
        csvEscape(slot.angle_label),
        csvEscape(slot.card_visual && slot.card_visual.layout_mode),
        csvEscape(slot.card_visual && slot.card_visual.headline),
        csvEscape(slot.post_text),
        csvEscape(slot.canonical_url)
      ].join(',') + '\n';
    });
    downloadBlob(new Blob([csvStr], { type: 'text/csv' }), `cacts-365-day-evergreen-plan.csv`);
  }

  function exportAnnualJson() {
    const jsonStr = JSON.stringify(annualCalendar || calendarDaysList, null, 2);
    downloadBlob(new Blob([jsonStr], { type: 'application/json' }), `cacts-365-day-evergreen-plan.json`);
  }

  function exportShareHistoryCsv() {
    const history = getShareHistory();
    let csvStr = 'URL,SharedDate\n';
    history.forEach(url => {
      csvStr += `${csvEscape(url)},"Recorded"\n`;
    });
    downloadBlob(new Blob([csvStr], { type: 'text/csv' }), `cacts-share-history.csv`);
  }

  function downloadBlob(blob, filename) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return {
    resolveMmDdFromDateString: resolveMmDdFromDateString,
    selectCalendarDay: selectCalendarDay
  };
})();
