/**
 * CACTS Pune - Light Editorial Social Post & Visual Card Engine
 * Filename: js/social-share-engine.js
 * Description: Client-side social content & graphic generator producing calm,
 *              light pastel multi-tone editorial cards with rotating color palettes,
 *              question-first 4-part social posts (Question + Value + URL + Hashtags),
 *              and multi-platform syndication controls.
 */

window.CactsSocialShareEngine = (function () {
  'use strict';

  const BASE_CANONICAL_DOMAIN = 'https://cactslearn.github.io';
  const NO_HASHTAG_PLATFORMS = ['whatsapp-chat', 'whatsapp-enroll', 'gbp-post', 'reddit-post'];

  const FORMAT_SPECS = {
    '1080x1080': { width: 1080, height: 1080, label: '1080x1080 Square' },
    '1200x630':  { width: 1200, height: 630,  label: '1200x630 Banner' },
    '1080x1920': { width: 1080, height: 1920, label: '1080x1920 Story' },
    '1200x900':  { width: 1200, height: 900,  label: '1200x900 GBP' }
  };

  const PLATFORM_FORMATS = {
    'linkedin-feed':   '1080x1080',
    'instagram-story': '1080x1920',
    'twitter-tweet':   '1080x1080',
    'bluesky-post':    '1080x1080',
    'whatsapp-chat':   '1080x1080',
    'whatsapp-enroll': '1080x1080',
    'facebook-feed':   '1200x630',
    'gbp-post':        '1200x900',
    'reddit-post':     '1200x630',
    'native-os-share': '1080x1080'
  };

  // 8 Curated Light Pastel Multi-Tone Editorial Themes (never dark, always high contrast)
  const LIGHT_EDITORIAL_THEMES = [
    {
      name: 'Warm Cream & Amber',
      bgBase: '#fef3c7',
      bgSweep: '#f8fafc',
      cornerTint: '#e0f2fe',
      cornerPos: 'bottom-right',
      kickerStyle: 'text',
      primaryAccent: '#d97706',
      accents: ['#16a34a', '#0284c7', '#7c3aed', '#d97706'],
      pillBg: '#fef3c7',
      pillText: '#92400e',
      ctaBg: '#d97706',
      ctaText: '#ffffff',
      divider: 'rgba(217, 119, 6, 0.25)'
    },
    {
      name: 'Ice Sky & Cobalt',
      bgBase: '#e0f2fe',
      bgSweep: '#f8fafc',
      cornerTint: '#ede9fe',
      cornerPos: 'bottom-right',
      kickerStyle: 'text',
      primaryAccent: '#0284c7',
      accents: ['#16a34a', '#0284c7', '#7c3aed', '#0ea5e9'],
      pillBg: '#e0f2fe',
      pillText: '#075985',
      ctaBg: '#eab308',
      ctaText: '#0f172a',
      divider: 'rgba(2, 132, 199, 0.22)'
    },
    {
      name: 'Soft Lavender & Violet',
      bgBase: '#ede9fe',
      bgSweep: '#ffffff',
      cornerTint: '#fce7f3',
      cornerPos: 'top-left-amber',
      kickerStyle: 'pill',
      primaryAccent: '#7c3aed',
      accents: ['#0284c7', '#0d9488', '#7c3aed', '#16a34a'],
      pillBg: '#ede9fe',
      pillText: '#3b0764',
      ctaBg: '#f59e0b',
      ctaText: '#ffffff',
      divider: 'rgba(124, 58, 237, 0.2)'
    },
    {
      name: 'Mint Sage & Emerald',
      bgBase: '#d1fae5',
      bgSweep: '#f8fafc',
      cornerTint: '#e0f2fe',
      cornerPos: 'bottom-right',
      kickerStyle: 'text',
      primaryAccent: '#059669',
      accents: ['#059669', '#0284c7', '#7c3aed', '#d97706'],
      pillBg: '#d1fae5',
      pillText: '#065f46',
      ctaBg: '#059669',
      ctaText: '#ffffff',
      divider: 'rgba(5, 150, 105, 0.22)'
    },
    {
      name: 'Warm Peach & Coral',
      bgBase: '#ffedd5',
      bgSweep: '#fffbeb',
      cornerTint: '#fce7f3',
      cornerPos: 'bottom-right',
      kickerStyle: 'pill',
      primaryAccent: '#ea580c',
      accents: ['#ea580c', '#0284c7', '#7c3aed', '#16a34a'],
      pillBg: '#ffedd5',
      pillText: '#9a3412',
      ctaBg: '#ea580c',
      ctaText: '#ffffff',
      divider: 'rgba(234, 88, 12, 0.22)'
    },
    {
      name: 'Powder Cyan & Indigo',
      bgBase: '#cffafe',
      bgSweep: '#f8fafc',
      cornerTint: '#e0e7ff',
      cornerPos: 'top-left-amber',
      kickerStyle: 'text',
      primaryAccent: '#4f46e5',
      accents: ['#4f46e5', '#0891b2', '#16a34a', '#d97706'],
      pillBg: '#e0e7ff',
      pillText: '#312e81',
      ctaBg: '#4f46e5',
      ctaText: '#ffffff',
      divider: 'rgba(79, 70, 229, 0.2)'
    },
    {
      name: 'Soft Rose & Plum',
      bgBase: '#ffe4e6',
      bgSweep: '#fff1f2',
      cornerTint: '#fef3c7',
      cornerPos: 'bottom-right',
      kickerStyle: 'pill',
      primaryAccent: '#e11d48',
      accents: ['#e11d48', '#7c3aed', '#0284c7', '#059669'],
      pillBg: '#ffe4e6',
      pillText: '#881337',
      ctaBg: '#e11d48',
      ctaText: '#ffffff',
      divider: 'rgba(225, 29, 72, 0.2)'
    },
    {
      name: 'Champagne Sand & Teal',
      bgBase: '#fef9c3',
      bgSweep: '#f8fafc',
      cornerTint: '#ccfbf1',
      cornerPos: 'bottom-right',
      kickerStyle: 'text',
      primaryAccent: '#0d9488',
      accents: ['#0d9488', '#2563eb', '#7c3aed', '#d97706'],
      pillBg: '#ccfbf1',
      pillText: '#115e59',
      ctaBg: '#0d9488',
      ctaText: '#ffffff',
      divider: 'rgba(13, 148, 136, 0.22)'
    }
  ];

  const COURSE_TECH_HASHTAGS = {
    'ai-ml': ['#AIML', '#PyTorch', '#MachineLearning', '#CACTS'],
    'ai-red-teaming': ['#AIRedTeaming', '#LLMSecurity', '#AISafety', '#CACTS'],
    'blockchain': ['#Web3', '#Solidity', '#Blockchain', '#CACTS'],
    'cloud': ['#AWS', '#Azure', '#CloudArchitect', '#CACTS'],
    'cybersecurity': ['#Cybersecurity', '#SOCAnalyst', '#InfoSec', '#CACTS'],
    'data-engineering': ['#DataEngineering', '#PySpark', '#Snowflake', '#CACTS'],
    'data-science': ['#DataScience', '#Python', '#Analytics', '#CACTS'],
    'devops': ['#DevOps', '#Kubernetes', '#Docker', '#CACTS'],
    'full-stack': ['#FullStack', '#MERN', '#WebDev', '#CACTS'],
    'java-fullstack': ['#JavaFullstack', '#SpringBoot', '#Microservices', '#CACTS'],
    'power-bi': ['#PowerBI', '#DataAnalytics', '#BI', '#CACTS'],
    'python': ['#Python', '#FastAPI', '#Django', '#CACTS'],
    'react-js': ['#ReactJS', '#TypeScript', '#Frontend', '#CACTS'],
    'react-native': ['#ReactNative', '#MobileDev', '#AppDev', '#CACTS'],
    'software-architect': ['#SystemDesign', '#Architecture', '#Microservices', '#CACTS'],
    'software-testing': ['#QAAutomation', '#Selenium', '#Playwright', '#CACTS'],
    'academic-projects': ['#EngineeringProjects', '#FinalYearProject', '#SoftwareEngineering', '#CACTS'],
    'ojt-internship': ['#CollegeOJT', '#SoftwareInternship', '#GitWorkflows', '#CACTS']
  };

  const JOB_ROLE_HASHTAGS = {
    'cybersecurity-analyst-trainee': ['#CybersecurityJobs', '#SOCAnalyst', '#PuneIT', '#CACTS'],
    'devops-trainee': ['#DevOpsJobs', '#CloudJobs', '#PuneIT', '#CACTS'],
    'data-science-intern': ['#DataScienceJobs', '#AIJobs', '#PuneIT', '#CACTS'],
    'software-testing-intern': ['#QAJobs', '#SDET', '#PuneIT', '#CACTS'],
    'full-stack-developer-intern': ['#FullStackJobs', '#WebDev', '#PuneIT', '#CACTS'],
    'java-backend-developer-trainee': ['#JavaJobs', '#SpringBoot', '#PuneIT', '#CACTS'],
    'python-developer-apprentice': ['#PythonJobs', '#BackendDev', '#PuneIT', '#CACTS'],
    'ai-engineer-trainee': ['#AIJobs', '#MachineLearning', '#PuneIT', '#CACTS'],
    'blockchain-developer-intern': ['#Web3Jobs', '#Solidity', '#PuneIT', '#CACTS'],
    'cloud-infrastructure-trainee': ['#CloudJobs', '#AWS', '#PuneIT', '#CACTS'],
    'power-bi-analytics-trainee': ['#PowerBIJobs', '#DataAnalyst', '#PuneIT', '#CACTS'],
    'data-engineering-intern': ['#DataEngineer', '#BigData', '#PuneIT', '#CACTS'],
    'react-frontend-developer-intern': ['#ReactJobs', '#FrontendDev', '#PuneIT', '#CACTS'],
    'react-native-developer-trainee': ['#ReactNative', '#MobileJobs', '#PuneIT', '#CACTS'],
    'software-architect-apprentice': ['#SoftwareArchitect', '#SystemDesign', '#PuneIT', '#CACTS'],
    'human-resource-intern': ['#HRJobs', '#TalentOps', '#Careers', '#CACTS'],
    'seo-intern': ['#SEOJobs', '#GrowthMarketing', '#PuneJobs', '#CACTS']
  };

  const LIGHT_BG_STYLES = [
    { id: 'diagonal-sweep', label: 'Diagonal Sweep' },
    { id: 'corner-ribbon', label: 'Corner Ribbon' },
    { id: 'aurora-blooms', label: 'Aurora Blooms' },
    { id: 'dot-wave', label: 'Dot Wave' },
    { id: 'arched-frame', label: 'Arched Frame' },
    { id: 'curved-swave', label: 'Curved Horizon' },
    { id: 'arch-grid', label: 'Blueprint Grid' },
    { id: 'geometric-facets', label: 'Soft Facets' },
    { id: 'concentric-rings', label: 'Concentric Halo' },
    { id: 'diagonal-stripes', label: 'Soft Stripes' },
    { id: 'split-duotone-panel', label: 'Split Panel' },
    { id: 'isometric-dots-arch', label: 'Window Arch' }
  ];

  // State
  let currentMetadata = null;
  let activePlatformId = 'linkedin-feed';
  let activeFormat = '1080x1080';
  let currentBlob = null;
  let currentObjectUrl = null;
  let isLightFeed = true;
  let captionDebounceTimer = null;
  let activeThemeIdx = 0;
  let activeBgStyleIdx = 0;
  let activeLayoutVariant = 0;
  let activeHookVariant = 0;
  let visualShuffleCount = 0;

  function pickNextStyle(seedHint = null, forceVisual = null) {
    if (forceVisual && typeof forceVisual.theme_idx === 'number' && typeof forceVisual.bg_style_idx === 'number') {
      activeThemeIdx = Math.abs(forceVisual.theme_idx) % LIGHT_EDITORIAL_THEMES.length;
      activeBgStyleIdx = Math.abs(forceVisual.bg_style_idx) % LIGHT_BG_STYLES.length;
      activeLayoutVariant = (activeThemeIdx + activeBgStyleIdx) % 10;
      try {
        sessionStorage.setItem('cacts_last_theme_idx', String(activeThemeIdx));
        sessionStorage.setItem('cacts_last_bg_style_idx', String(activeBgStyleIdx));
      } catch (e) {}
      return;
    }

    let prevTheme = -1;
    let prevBgStyle = -1;
    try {
      const storedT = sessionStorage.getItem('cacts_last_theme_idx');
      const storedB = sessionStorage.getItem('cacts_last_bg_style_idx');
      if (storedT !== null) prevTheme = parseInt(storedT, 10);
      if (storedB !== null) prevBgStyle = parseInt(storedB, 10);
    } catch (e) {}

    const pickDifferent = (len, prev, hintOffset, cycleShift = 0) => {
      if (typeof seedHint === 'number' && seedHint >= 0) {
        let candidate = (seedHint + hintOffset + cycleShift) % len;
        if (candidate === prev) candidate = (candidate + 1) % len;
        return candidate;
      }
      const pool = [];
      for (let i = 0; i < len; i++) {
        if (i !== prev) pool.push(i);
      }
      return pool[Math.floor(Math.random() * pool.length)];
    };

    activeThemeIdx = pickDifferent(LIGHT_EDITORIAL_THEMES.length, prevTheme, 0, 0);
    const bgCycleShift = typeof seedHint === 'number' ? Math.floor(seedHint / LIGHT_EDITORIAL_THEMES.length) : 0;
    activeBgStyleIdx = pickDifferent(LIGHT_BG_STYLES.length, prevBgStyle, 3, bgCycleShift);
    activeLayoutVariant = (activeThemeIdx + activeBgStyleIdx) % 10;

    try {
      sessionStorage.setItem('cacts_last_theme_idx', String(activeThemeIdx));
      sessionStorage.setItem('cacts_last_bg_style_idx', String(activeBgStyleIdx));
    } catch (e) {}
  }

  function ensureFullAbsoluteUrl(urlStr) {
    if (!urlStr) return `${BASE_CANONICAL_DOMAIN}/`;
    try {
      if (urlStr.startsWith('http://') || urlStr.startsWith('https://')) {
        const u = new URL(urlStr);
        if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') {
          return `${BASE_CANONICAL_DOMAIN}${u.pathname}${u.search}${u.hash}`;
        }
        return u.href;
      }
      const cleanPath = urlStr.startsWith('/') ? urlStr : '/' + urlStr;
      return new URL(cleanPath, BASE_CANONICAL_DOMAIN).href;
    } catch (e) {
      return urlStr;
    }
  }

  function getSameOriginAssetUrl(relPath) {
    try {
      if (typeof window !== 'undefined' && window.location && window.location.protocol.startsWith('http')) {
        const clean = relPath.startsWith('/') ? relPath : '/' + relPath;
        return new URL(clean, window.location.origin).href;
      }
    } catch (e) {}
    return ensureFullAbsoluteUrl(relPath);
  }

  function truncateText(str, maxLen) {
    if (!str) return '';
    const clean = String(str).replace(/\s+/g, ' ').trim();
    if (clean.length <= maxLen) return clean;
    for (const sep of ['. ', '; ', ': ', ' — ', ' – ']) {
      const idx = clean.lastIndexOf(sep, maxLen);
      if (idx >= 12) return clean.slice(0, idx).trim();
    }
    let cut = clean.slice(0, maxLen);
    const sp = cut.lastIndexOf(' ');
    if (sp > 10) cut = cut.slice(0, sp);
    if (cut.includes('(') && !cut.includes(')')) {
      cut = cut.slice(0, cut.lastIndexOf('(')).trim();
    }
    const stopWords = new Set(['and', 'or', 'for', 'with', 'in', 'on', 'of', 'to', 'by', 'from', 'into', 'using', 'across', 'via', '&', '-', '–', 'the', 'a', 'an']);
    const words = cut.split(/\s+/);
    while (words.length > 2 && stopWords.has(words[words.length - 1].toLowerCase().replace(/[.,;:]/g, ''))) {
      words.pop();
    }
    return words.join(' ').replace(/[.,;:–—(-]+$/, '').trim();
  }

  function cleanPageTopic(rawTitle) {
    let t = (rawTitle || 'Software Engineering').replace(/\s*[|\-–—:]\s*(?:CACTS(?:\s+Pune|\s+Institute|\s+Training|\s+Careers)?|Centre\s+of\s+Advanced\s+Computer\s+Training\s+and\s+Studies).*$/i, '').trim();
    t = t.replace(/\s*\|\s*.*$/, '').trim();
    t = t.replace(/\s*(?:Training\s+Syllabus.*|Syllabus.*|Course\s+Fees.*|Fees\s*(?:&amp;|&)?\s*Tuition.*|Interview\s+Questions.*|Career\s+Roadmap.*|Roadmap.*|Beginner\s+Guide.*|Certifications.*|Project\s+Ideas.*|Comparison.*|Classes\s+in\s+Pune.*|Course\s+in\s+Pune.*|Training\s+in\s+Pune.*)$/i, '').trim();
    return trimSentenceAtWord(t || 'Software Engineering', 42, '').replace(/\s*[|\-–—:]+\s*$/, '').trim();
  }

  function getTailoredPageHashtags(meta) {
    if (!meta) return ['#SoftwareEngineering', '#1to1Mentorship', '#PuneIT', '#CACTS'];
    const url = (meta.url || '').toLowerCase();

    if (url.includes('/locations/')) {
      const m = url.match(/\/locations\/([a-z0-9-]+)\.html/i);
      const slug = m ? m[1] : 'pune';
      if (slug === 'pune' || slug === 'index') {
        return ['#PuneIT', '#SoftwareTrainingPune', '#1to1Mentorship', '#CACTS'];
      }
      const pascal = slug.split('-').map(p => p.charAt(0).toUpperCase() + p.slice(1)).join('');
      return [`#${pascal}`, '#PuneIT', '#SoftwareTraining', '#CACTS'];
    }

    if (url.includes('/jobs/')) {
      const m = url.match(/\/jobs\/([a-z0-9-]+)\.html/i);
      const slug = m ? m[1] : '';
      return JOB_ROLE_HASHTAGS[slug] || ['#PuneITJobs', '#TechHiring', '#Internship', '#CACTS'];
    }

    if (url.includes('/courses/')) {
      let matchedKey = null;
      for (const k of Object.keys(COURSE_TECH_HASHTAGS)) {
        if (url.includes(`/courses/${k}/`) || url.includes(`courses/${k}`)) {
          matchedKey = k;
          break;
        }
      }
      const baseTags = matchedKey ? [...COURSE_TECH_HASHTAGS[matchedKey]] : ['#SoftwareTraining', '#1to1Mentorship', '#PuneIT', '#CACTS'];
      if (url.includes('fees')) return [baseTags[0], '#CourseFees', '#1to1Mentorship', '#CACTS'];
      if (url.includes('syllabus')) return [baseTags[0], '#Syllabus', '#LiveCoding', '#CACTS'];
      if (url.includes('beginner')) return [baseTags[0], '#LearnToCode', '#Beginners', '#CACTS'];
      if (url.includes('roadmap')) return [baseTags[0], '#CareerRoadmap', '#TechCareer', '#CACTS'];
      if (url.includes('comparison')) return [baseTags[0], '#TechComparison', '#Architecture', '#CACTS'];
      return baseTags.slice(0, 4);
    }

    if (url.includes('academic-projects')) return COURSE_TECH_HASHTAGS['academic-projects'];
    if (url.includes('ojt-internship')) return COURSE_TECH_HASHTAGS['ojt-internship'];
    if (url.includes('verify.html')) return ['#VerifiedSkills', '#TechHiring', '#Credentials', '#CACTS'];
    if (url.includes('reviews.html')) return ['#StudentReviews', '#AlumniSuccess', '#PuneIT', '#CACTS'];
    if (url.includes('salary')) return ['#PuneIT', '#TechSalaries', '#SalaryBenchmark', '#CACTS'];
    if (url.includes('/tools/')) return ['#DevTools', '#CareerTools', '#PuneIT', '#CACTS'];
    if (url.includes('/comparisons/')) return ['#TechComparison', '#SystemDesign', '#Engineering', '#CACTS'];
    if (url.includes('/guides/')) return ['#TechGuide', '#SoftwareEngineering', '#CareerGrowth', '#CACTS'];
    if (url.includes('/showcase/')) return ['#LiveProjects', '#StudentPortfolio', '#GitReviews', '#CACTS'];
    if (url.includes('privacy') || url.includes('terms')) return ['#DataPrivacy', '#Transparency', '#PuneIT', '#CACTS'];

    return ['#1to1Mentorship', '#SoftwareEngineering', '#PuneIT', '#CACTS'];
  }

  function stripVolatileYears(str) {
    if (!str) return '';
    return String(str)
      .replace(/\s*\(?\b202[4-9]\s*(?:[-–—]\s*203\d)?\)?/g, '')
      .replace(/\s{2,}/g, ' ')
      .replace(/\s+([?!.,:])/g, '$1')
      .trim();
  }

  function buildQuestionHookAndValue(meta, variantIdx = 0) {
    const facts = (meta && meta.facts) || null;
    if (meta && meta.preAttachedHook && meta.preAttachedValue && variantIdx === 0) {
      return {
        question: meta.preAttachedHook,
        value: meta.preAttachedValue,
        kicker: (meta.cardVisual && meta.cardVisual.kicker) || meta.kicker || '1-TO-1 ENGINEERING LAB',
        ctaLabel: (meta.cardVisual && meta.cardVisual.cta_label) || meta.ctaLabel || 'EXPLORE MORE'
      };
    }

    const url = (meta.url || '').toLowerCase();
    const topic = stripVolatileYears((facts && facts.topic) || cleanPageTopic(meta.title));
    const skills = (facts && Array.isArray(facts.skills) && facts.skills.length) ? facts.skills : [];
    const sk0 = skills[0] || topic;
    const sk1 = skills[1] || 'Clean Architecture';
    const sal = (facts && (facts.salary_band || facts.stipend)) || '₹4.5–₹12.8 LPA';
    const fee = (facts && facts.fee) || 'transparent 1-to-1 tuition';
    const dur = (facts && facts.duration) || 'guided weekly';
    const qList = (facts && facts.questions) || [];
    const pList = (facts && facts.projects) || [];

    let hooks = [];
    let values = [];
    let kicker = '1-TO-1 ENGINEERING LAB';
    let ctaLabel = 'EXPLORE MORE';

    if (url.includes('verify.html') || meta.presetKey === 'cert') {
      kicker = 'CREDENTIAL TRUST';
      ctaLabel = 'VERIFY RECORD';
      hooks = [
        'Hiring junior engineers and want cryptographic proof of real Git internship work?',
        'Want instant employer validation of a candidate’s ISO 29993 training scope?'
      ];
      values = [
        'Verify official certificate IDs, project scope, and mentor-reviewed code records in 10s.',
        'Screen candidate project repositories and mentor sign-offs with zero login friction.'
      ];
    } else if (url.includes('/jobs/') || meta.presetKey === 'job') {
      kicker = 'CAREER OPPORTUNITY';
      ctaLabel = 'APPLY NOW';
      const roleName = trimSentenceAtWord(meta.jobTitle || topic, 38, '');
      const stip = (facts && facts.stipend) ? ` (${facts.stipend})` : '';
      const resp0 = (facts && facts.job_resps && facts.job_resps[0]) || `Build active ${sk0} modules under direct senior code reviews.`;
      hooks = [
        `Want real staging commits as a ${roleName}${stip}?`,
        `What daily engineering tasks await inside our mentored ${roleName} sprints?`,
        `Ready to move beyond toy assignments into ${sk0} pull requests as a ${roleName}?`
      ];
      values = [
        'Work on live company repositories with 1-to-1 mentor feedback before full-time hiring.',
        trimSentenceAtWord(resp0, 88, '.')
      ];
    } else if (url.includes('fees.html') || meta.presetKey === 'fees') {
      kicker = 'TUITION & ROI';
      ctaLabel = 'VIEW FEES';
      hooks = [
        `${fee} for 1-to-1 ${topic}: what actually justifies technical mentorship cost?`,
        `Evaluating ${topic} tuition against fresher Pune pay bands (${sal})?`
      ];
      values = [
        'Compare flexible installments, private code reviews, and real staging deliverables.',
        `See how ${dur} 1-to-1 labs remove wasted batch months and hidden add-ons.`
      ];
    } else if (url.includes('syllabus.html') || meta.presetKey === 'syllabus') {
      kicker = 'LAB CURRICULUM';
      ctaLabel = 'VIEW SYLLABUS';
      const mod0 = (facts && facts.modules && facts.modules[0]) || `${sk0} foundations`;
      hooks = [
        `Does your ${topic} study plan cover ${trimSentenceAtWord(mod0, 32, '')} and live PRs?`,
        `Which ${topic} syllabus modules actually show up in Pune technical take-home tests?`
      ];
      values = [
        `Follow a code-first syllabus built around ${sk0} & ${sk1} staging workflows.`,
        `Prioritize runnable production exercises over passive lecture slides.`
      ];
    } else if (url.includes('beginner.html') || url.includes('roadmap.html') || meta.presetKey === 'beginner' || meta.presetKey === 'roadmap') {
      kicker = 'SKILL ROADMAP';
      ctaLabel = 'VIEW ROADMAP';
      hooks = [
        `Starting ${topic} cleanly: what should your first 4 engineering milestones cover?`,
        `What separates structured ${topic} progress from random tutorial hopping?`
      ];
      values = [
        `Move step-by-step from ${sk0} fundamentals to reviewed staging deployments.`,
        'Anchor every week around runnable code checkpoints and direct senior debugging.'
      ];
    } else if (url.includes('comparison.html') || url.includes('/comparisons/') || meta.presetKey === 'comparison') {
      kicker = 'STACK TRADE-OFF';
      ctaLabel = 'COMPARE STACKS';
      const pair = (facts && facts.comp_pair && facts.comp_pair.length >= 2) ? facts.comp_pair : [sk0, sk1];
      hooks = [
        `${pair[0]} vs ${pair[1]}: which choice fits your next production architecture?`,
        `Picking between ${pair[0]} and ${pair[1]} for long-term Pune IT career leverage?`
      ];
      values = [
        'Compare learning curve, runtime performance tradeoffs, and real project scenarios.',
        'Evaluate tooling maturity alongside practical engineering demand cleanly.'
      ];
    } else if (url.includes('projects.html') || url.includes('/showcase/') || url.includes('academic-projects') || url.includes('ojt-internship')) {
      kicker = 'PROJECT BLUEPRINT';
      ctaLabel = 'SEE PROJECTS';
      const p0 = pList[0] || `${topic} Production Service`;
      hooks = [
        `Can your portfolio show a working '${trimSentenceAtWord(p0, 34, '')}' instead of clone apps?`,
        `Still listing generic tutorials under ${topic} when panels inspect Git history?`
      ];
      values = [
        `Ship testable ${sk0} repos with multi-branch workflows and mentor PR reviews.`,
        'Build verifiable production projects with clean tests and staging deployment.'
      ];
    } else if (url.includes('certifications.html')) {
      kicker = 'CERTIFICATION MATRIX';
      ctaLabel = 'COMPARE CERTS';
      hooks = [
        `Which ${topic} certifications carry real hiring weight vs. badges teams ignore?`,
        `Pairing ${topic} credentials with live Git repositories — what convinces panels?`
      ];
      values = [
        `Prioritize respected credentials backed by runnable ${sk0} code proof.`,
        'Compare vendor exams alongside verifiable 1-to-1 project deliverables.'
      ];
    } else if (url.includes('interview-questions.html')) {
      kicker = 'INTERVIEW CHECKPOINT';
      ctaLabel = 'PRACTICE Q&A';
      const qPick = qList[Math.abs(variantIdx) % Math.max(1, qList.length)] || `How do teams debug concurrency bottlenecks in ${topic}?`;
      hooks = [
        `Panel check: ${qPick}`,
        `Ready when senior interviewers push past syntax on ${topic} architecture?`
      ];
      values = [
        `Walk through concrete tradeoffs with ${sk0} & ${sk1} debugging examples.`,
        'Practice scenario-based technical rounds used by engineering teams cleanly.'
      ];
    } else if (url.includes('/courses/') || meta.presetKey === 'course') {
      kicker = '1-TO-1 ENGINEERING LAB';
      ctaLabel = 'EXPLORE TRACK';
      hooks = [
        `Building ${topic} services with ${sk0} — why practice directly on Git staging branches?`,
        `What separates a ${sal} ${topic} hire from certificate-only applicants?`,
        `Want to debug ${topic} bottlenecks 1-to-1 with a senior engineer instead of crowded halls?`
      ];
      values = [
        `Pair ${dur} 1-to-1 screenshare labs with live ${sk0} & ${sk1} architecture reviews.`,
        'Write testable production code reviewed line-by-line by experienced engineers.'
      ];
    } else if (url.includes('salary') || meta.presetKey === 'report') {
      kicker = 'SALARY BENCHMARK';
      ctaLabel = 'VIEW REPORT';
      hooks = [
        'Where does your stack sit on Pune’s software compensation curve right now?',
        'How much do code-verified GitHub portfolios raise technical interview conversion?'
      ];
      values = [
        'Benchmark realistic fresher-to-senior Pune pay bands across 16 software stacks.',
        'Compare hiring demand trends and proof-of-work multipliers cleanly.'
      ];
    } else if (url.includes('/tools/') || meta.presetKey === 'tool') {
      kicker = 'FREE UTILITY';
      ctaLabel = 'LAUNCH TOOL';
      hooks = [
        `Ever tested your real numbers with ${topic} before committing to a stack?`,
        `Want instant technical clarity from ${topic} without creating an account?`
      ];
      values = [
        `Run ${topic} directly in your browser with zero signup friction.`,
        'Get instant, practical benchmarks tailored to software career planning.'
      ];
    } else if (url.includes('reviews.html') || meta.presetKey === 'review') {
      kicker = 'ALUMNI PROOF';
      ctaLabel = 'READ REVIEWS';
      hooks = [
        'How do learners move from basics to live production PRs without batch delays?',
        'What does 1-to-1 live debugging mentorship look like across 45+ alumni outcomes?'
      ];
      values = [
        'Read verified Google reviews detailing real code sessions and mentorship support.',
        'Explore authentic career transitions across core Pune engineering tracks.'
      ];
    } else if (url.includes('/locations/') || meta.presetKey === 'location') {
      const area = (facts && facts.area) || topic.replace(/Software Training( Institute)?( in)?/i, '').trim() || 'Pune';
      kicker = `PUNE HUB • ${area.toUpperCase().slice(0, 20)}`;
      ctaLabel = 'EXPLORE HUB';
      hooks = [
        `Searching for 1-to-1 coding mentorship near ${area} without long city commutes?`,
        `Flexible evening and weekend code reviews accessible right from ${area}?`
      ];
      values = [
        `Train live via screenshare from ${area} or visit our Shivane engineering lab.`,
        'Build production repositories aligned to nearby Pune tech corridor hiring.'
      ];
    } else {
      kicker = 'TECHNICAL FIELD GUIDE';
      ctaLabel = 'READ GUIDE';
      const subject = topic.replace(/^(What is|What Does a|How)\s+/i, '').replace(/\?$/, '').trim() || topic;
      hooks = [
        `Where does ${subject} remove manual engineering toil in real production workloads?`,
        `Which architectural detail do teams test first around ${subject}?`
      ];
      values = [
        (facts && facts.takeaways && facts.takeaways[0]) || `Explore concrete architecture workflows and production examples for ${subject}.`,
        `Connect core ${subject} principles straight to practical engineering execution.`
      ];
    }

    const vIdx = Math.abs(variantIdx);
    return {
      question: hooks[vIdx % hooks.length],
      value: values[vIdx % values.length],
      kicker: kicker,
      ctaLabel: ctaLabel
    };
  }

  function trimSentenceAtWord(str, maxLen, suffix) {
    if (!str || str.length <= maxLen) return str;
    const target = Math.max(18, maxLen - suffix.length);
    let cut = str.slice(0, target);
    const lastSpace = cut.lastIndexOf(' ');
    if (lastSpace > 12) cut = cut.slice(0, lastSpace);
    return cut.replace(/[.,;:!?-]+$/, '').trim() + suffix;
  }

  function composeQuestionPost(meta, variantIdx = 0, maxChars = 280) {
    let { question, value } = buildQuestionHookAndValue(meta, variantIdx);
    const url = ensureFullAbsoluteUrl(meta.url);
    let tagsList = getTailoredPageHashtags(meta).slice(0, 4);

    const formatPost = (q, v, tags) => {
      const tagStr = tags.join(' ');
      return tagStr ? `${q}\n\n${v}\n\n${url}\n\n${tagStr}` : `${q}\n\n${v}\n\n${url}`;
    };

    let post = formatPost(question, value, tagsList);
    if (post.length <= maxChars) return post;

    // Step 1: Drop extra hashtags while preserving #CACTS
    while (tagsList.length > 2 && post.length > maxChars) {
      if (tagsList.length > 2) {
        tagsList.splice(tagsList.length - 2, 1);
      }
      post = formatPost(question, value, tagsList);
    }
    if (post.length <= maxChars) return post;

    // Step 2: Trim value line cleanly within remaining character budget
    const fixedTailLen = url.length + tagsList.join(' ').length + 6;
    const availForValue = maxChars - fixedTailLen - question.length;
    if (availForValue >= 28) {
      value = trimSentenceAtWord(value, availForValue, '.');
      post = formatPost(question, value, tagsList);
      if (post.length <= maxChars) return post;
    }

    // Step 3: Proportionally fit question + value within remaining budget
    const totalCopyBudget = Math.max(40, maxChars - fixedTailLen);
    const qBudget = Math.max(24, Math.floor(totalCopyBudget * 0.48));
    const vBudget = Math.max(16, totalCopyBudget - qBudget);
    question = trimSentenceAtWord(question, qBudget, '?');
    value = trimSentenceAtWord(value, vBudget, '.');
    post = formatPost(question, value, tagsList);

    if (post.length > maxChars && tagsList.length > 1) {
      tagsList = ['#CACTS'];
      post = formatPost(question, value, tagsList);
    }
    return post;
  }

  function composeSharingCaption(captionBody, url, hashtagsArray = [], maxChars = 300) {
    let cleanBody = (captionBody || '').trim();
    const cleanUrl = ensureFullAbsoluteUrl(url || '');
    const tagsStr = Array.isArray(hashtagsArray) && hashtagsArray.length > 0
      ? hashtagsArray.filter(t => t && t.startsWith('#')).join(' ')
      : '';

    if (!cleanBody.includes(cleanUrl)) {
      cleanBody = cleanBody ? `${cleanBody}\n\n${cleanUrl}` : cleanUrl;
    }
    if (!tagsStr || cleanBody.includes('#')) {
      return cleanBody.length <= maxChars ? cleanBody : cleanBody.substring(0, maxChars);
    }
    const combined = `${cleanBody}\n\n${tagsStr}`;
    return combined.length <= maxChars ? combined : combined.substring(0, maxChars);
  }

  function extractPageMetadata(htmlDoc = document, targetUrl = window.location.href, pageItemData = null) {
    let fullUrl = ensureFullAbsoluteUrl(targetUrl);
    if (pageItemData && pageItemData.url) {
      fullUrl = ensureFullAbsoluteUrl(pageItemData.url);
    }

    const meta = {
      url: fullUrl,
      title: '',
      description: '',
      customTitle: '',
      customDescription: '',
      canonicalUrl: fullUrl,
      ogImage: `${BASE_CANONICAL_DOMAIN}/images/cacts-logo.png`,
      schemaType: 'WebPage',
      badgeTitle: '1-to-1 Engineering Lab',
      presetKey: 'guide',
      ldCaption: '',
      kicker: '1-TO-1 ENGINEERING LAB',
      ctaLabel: 'EXPLORE MORE',
      facts: (pageItemData && pageItemData.facts) || null,
      cardVisual: (pageItemData && (pageItemData.card_visual || pageItemData.default_visual)) || null,
      preAttachedPost: (pageItemData && (pageItemData.post_text || pageItemData.default_post)) || '',
      preAttachedHook: (pageItemData && (pageItemData.post_hook || pageItemData.default_hook)) || '',
      preAttachedValue: (pageItemData && pageItemData.post_value) || '',
      cardHeadline: '',
      cardSubline: '',
      pageItemData: pageItemData
    };

    if (pageItemData) {
      meta.title = pageItemData.title || '';
      meta.description = pageItemData.description || '';
    } else {
      const titleElem = htmlDoc.querySelector('title');
      meta.title = titleElem ? titleElem.innerText.trim() : 'CACTS Pune Software Training';
      const descElem = htmlDoc.querySelector('meta[name="description"]') || htmlDoc.querySelector('meta[property="og:description"]');
      meta.description = descElem ? descElem.getAttribute('content').trim() : meta.title;
    }

    const u = fullUrl.toLowerCase();
    const schema = (pageItemData && pageItemData.schema_type ? pageItemData.schema_type : '').toLowerCase();

    if (u.includes('verify.html') || schema.includes('credential')) {
      meta.schemaType = 'EducationalOccupationalCredential';
      meta.badgeTitle = 'Credential Verification';
      meta.presetKey = 'cert';
    } else if (u.includes('/jobs/') || schema.includes('job')) {
      meta.schemaType = 'JobPosting';
      meta.badgeTitle = 'Tech Job Opening';
      meta.presetKey = 'job';
    } else if (u.includes('/courses/') || schema.includes('course')) {
      meta.schemaType = 'Course';
      if (u.includes('fees')) { meta.badgeTitle = 'Course Fees'; meta.presetKey = 'fees'; }
      else if (u.includes('syllabus')) { meta.badgeTitle = 'Course Syllabus'; meta.presetKey = 'syllabus'; }
      else if (u.includes('beginner')) { meta.badgeTitle = 'Beginner Guide'; meta.presetKey = 'beginner'; }
      else if (u.includes('roadmap')) { meta.badgeTitle = 'Career Roadmap'; meta.presetKey = 'roadmap'; }
      else if (u.includes('comparison')) { meta.badgeTitle = 'Tech Comparison'; meta.presetKey = 'comparison'; }
      else { meta.badgeTitle = '1-to-1 Course'; meta.presetKey = 'course'; }
    } else if (u.includes('salary') || schema.includes('report')) {
      meta.schemaType = 'Report';
      meta.badgeTitle = 'Salary Report';
      meta.presetKey = 'report';
    } else if (u.includes('/tools/') || schema.includes('webapplication')) {
      meta.schemaType = 'WebApplication';
      meta.badgeTitle = 'Developer Tool';
      meta.presetKey = 'tool';
    } else if (u.includes('reviews.html') || schema.includes('review')) {
      meta.schemaType = 'StudentReviews';
      meta.badgeTitle = 'Alumni Reviews';
      meta.presetKey = 'review';
    } else if (u.includes('/locations/') || schema.includes('localbusiness')) {
      meta.schemaType = 'LocalBusiness';
      meta.badgeTitle = 'Pune Location Hub';
      meta.presetKey = 'location';
    } else if (u.includes('/comparisons/')) {
      meta.schemaType = 'Article';
      meta.badgeTitle = 'Tech Comparison';
      meta.presetKey = 'comparison';
    } else if (u.includes('/guides/') || schema.includes('article')) {
      meta.schemaType = 'Article';
      meta.badgeTitle = 'Engineering Guide';
      meta.presetKey = 'guide';
    }

    const qv = buildQuestionHookAndValue(meta, activeHookVariant);
    meta.customTitle = qv.question;
    meta.customDescription = qv.value;
    meta.kicker = (meta.cardVisual && meta.cardVisual.kicker) || qv.kicker;
    meta.ctaLabel = (meta.cardVisual && meta.cardVisual.cta_label) || qv.ctaLabel;
    meta.cardHeadline = (meta.cardVisual && meta.cardVisual.headline) || '';
    meta.cardSubline = (meta.cardVisual && meta.cardVisual.subline) || '';
    meta.ldCaption = meta.preAttachedPost || composeQuestionPost(meta, activeHookVariant);
    return meta;
  }

  function extractMetricSigs(txt) {
    const sigs = new Set();
    if (!txt) return sigs;
    const str = String(txt);
    const low = str.toLowerCase();
    (str.match(/₹\s*[\d,]+(?:\.\d+)?/g) || []).forEach(m => sigs.add('fee:' + m.replace(/\s+/g, '').toLowerCase()));
    (low.match(/\b(\d+)\s*(?:weeks?|wks|months?)\b/g) || []).forEach(m => sigs.add('dur:' + m.replace(/[^0-9]/g, '')));
    (low.match(/[\d.]+\s*[–-]\s*₹?\s*[\d.]+\s*lpa/g) || []).forEach(m => sigs.add('sal:' + m.replace(/[₹\s]+/g, '')));
    return sigs;
  }

  function dedupeVisualPayload(vis, facts) {
    const seenSigs = new Set();
    const seenLower = new Set();
    const register = t => {
      if (!t) return;
      extractMetricSigs(t).forEach(s => seenSigs.add(s));
      seenLower.add(String(t).trim().toLowerCase());
    };
    register(vis.headline);
    register(vis.subline);

    const layout = vis.layout_mode || 'metric-trio-modules';
    if (layout === 'metric-trio-modules' || layout === 'benchmark-scorecard') {
      const fbStats = [
        { val: '1-to-1', label: 'Mentor Pairing', icon: 'bolt' },
        { val: 'Staging', label: 'Git PR Reviews', icon: 'code' },
        { val: 'Zero', label: 'Batch Lag', icon: 'shield' }
      ];
      vis.stats = (vis.stats || []).map(st => {
        const sigs = extractMetricSigs(`${st.val} ${st.label}`);
        const dupSig = Array.from(sigs).some(s => seenSigs.has(s));
        if (dupSig || seenLower.has(String(st.val || '').trim().toLowerCase())) {
          const rep = fbStats.find(f => !seenLower.has(f.val.toLowerCase()));
          if (rep) st = rep;
        }
        register(st.val);
        return st;
      });
    }

    const skills = Array.isArray(facts && facts.skills) ? facts.skills : [];
    const altPool = skills.filter(s => s.length <= 28 && !seenLower.has(s.toLowerCase())).concat([
      '1-to-1 Code Reviews', 'Live Git Staging', 'Zero Crowd Batches', 'Mock Tech Rounds', 'Production Testing', 'Architecture Audits'
    ]);
    const cleanPills = [];
    for (const rawP of (vis.pills || [])) {
      let p = (rawP || '').trim();
      const pSigs = extractMetricSigs(p);
      const dupSig = Array.from(pSigs).some(s => seenSigs.has(s));
      if (!p || dupSig || seenLower.has(p.toLowerCase())) {
        p = altPool.find(a => !seenLower.has(a.toLowerCase()) && !Array.from(extractMetricSigs(a)).some(s => seenSigs.has(s)) && !cleanPills.includes(a)) || '';
      }
      if (p) {
        register(p);
        cleanPills.push(p);
      }
    }
    while (cleanPills.length < 3) {
      const nxt = altPool.find(a => !cleanPills.includes(a) && !seenLower.has(a.toLowerCase()));
      if (!nxt) break;
      cleanPills.push(nxt);
      register(nxt);
    }
    vis.pills = cleanPills.slice(0, 3);
    return vis;
  }

  function buildDynamicVisualFromFacts(meta, variantSeed = 0) {
    const facts = meta.facts || {};
    const topic = stripVolatileYears(facts.topic || cleanPageTopic(meta.title));
    const skills = Array.isArray(facts.skills) ? facts.skills : [];
    const modules = Array.isArray(facts.modules) ? facts.modules : [];
    const modDetails = Array.isArray(facts.module_details) ? facts.module_details : [];
    const questions = Array.isArray(facts.questions) ? facts.questions : [];
    const projects = Array.isArray(facts.projects) ? facts.projects : [];
    const headings = Array.isArray(facts.headings) ? facts.headings : [];
    const sk0 = skills[0] || topic;
    const sk1 = skills[1] || 'Clean Architecture';
    const sk2 = skills[2] || 'Git Workflows';

    const modSub = (idx, fb) => {
      if (modDetails[idx] && Array.isArray(modDetails[idx].topics) && modDetails[idx].topics.length) {
        const tps = modDetails[idx].topics;
        if (tps.length >= 2 && tps[0].length + tps[1].length + 3 <= 92) {
          return `${tps[0]} • ${tps[1]}`;
        }
        return truncateText(tps[0], 92);
      }
      return fb;
    };

    const stats = [];
    if (facts.duration) stats.push({ val: facts.duration.replace(/Weeks?/i, 'Wks'), label: 'Duration', icon: 'bolt' });
    if (facts.fee) stats.push({ val: facts.fee, label: '1-to-1 Tuition', icon: 'check' });
    else if (facts.stipend) stats.push({ val: facts.stipend.split('-')[0].trim(), label: 'Monthly Stipend', icon: 'check' });
    if (facts.salary_band) stats.push({ val: facts.salary_band.replace(/\s*LPA/i, ''), label: 'Pune LPA Band', icon: 'chart' });
    const fbStats = [
      { val: '1-to-1', label: 'Mentor Pairing', icon: 'bolt' },
      { val: 'Staging', label: 'Git PR Reviews', icon: 'code' },
      { val: 'Zero', label: 'Batch Lag', icon: 'shield' }
    ];
    const usedStatVals = new Set(stats.map(s => s.val.toLowerCase()));
    for (const fb of fbStats) {
      if (stats.length >= 3) break;
      if (!usedStatVals.has(fb.val.toLowerCase())) {
        stats.push(fb);
        usedStatVals.add(fb.val.toLowerCase());
      }
    }

    const availableModes = [
      'metric-trio-modules',
      'milestone-timeline',
      'project-blueprint',
      'benchmark-scorecard',
      'spotlight-pillar-grid',
      'triple-column-tracks',
      'callout-numbered-strip',
      'stack-matrix-badges'
    ];
    if (facts.comp_rows && facts.comp_rows.length) availableModes.unshift('comparison-split');
    if (questions.length >= 2) availableModes.unshift('interview-qa-cards');

    const chosenMode = availableModes[Math.abs(variantSeed) % availableModes.length];
    const items = [];
    let headline = `${topic}: Engineering Track`;
    let subline = skills.length ? `Stack: ${skills.slice(0, 4).join(' • ')}` : stripVolatileYears(meta.description);
    let columns = [];

    if (chosenMode === 'comparison-split') {
      const pair = (facts.comp_pair && facts.comp_pair.length >= 2) ? facts.comp_pair : [sk0, sk1];
      columns = [pair[0], pair[1]];
      headline = `${pair[0]} vs ${pair[1]}`;
      subline = 'Side-by-side architecture, performance & hiring breakdown';
      (facts.comp_rows || []).slice(0, 3).forEach(r => items.push({ dim: r.dim, left: r.left, right: r.right }));
    } else if (chosenMode === 'interview-qa-cards') {
      headline = `${topic}: Interview Prompts`;
      subline = `Key technical checks across ${sk0} & ${sk1}`;
      questions.slice(0, 3).forEach((q, idx) => items.push({ title: `Checkpoint 0${idx + 1}`, text: truncateText(q, 96) }));
    } else if (chosenMode === 'project-blueprint') {
      headline = `${topic}: Portfolio Builds`;
      const pSrc = projects.length ? projects : (modules.length ? modules : headings);
      [0, 1, 2].forEach(i => items.push({
        num: `0${i + 1}`,
        title: truncateText(pSrc[i] || `${topic} Production Module ${i + 1}`, 56),
        tag: truncateText(skills[i] || topic, 22)
      }));
    } else if (chosenMode === 'milestone-timeline') {
      headline = `${topic}: 4-Stage Path`;
      const mSrc = (facts.milestones && facts.milestones.length ? facts.milestones : (modules.length ? modules : headings));
      [0, 1, 2, 3].forEach(i => items.push({
        step: `0${i + 1}`,
        title: truncateText(mSrc[i] || `Stage ${i + 1}: ${skills[i % skills.length] || topic}`, 56),
        sub: modSub(i, i < 3 ? `Hands-on mastery in ${skills[i % Math.max(1, skills.length)] || topic}` : 'Live staging deployment & mock rounds')
      }));
    } else if (chosenMode === 'triple-column-tracks') {
      headline = `${topic}: 3-Stage Blueprint`;
      columns = ['Foundations', 'Staging Lab', 'Outcome Proof'];
      const pSrc = modules.length ? modules : headings;
      items.push(
        { col: 'Foundations', points: [truncateText(sk0, 26), truncateText(pSrc[0] || 'Core Mechanics', 30), '1-to-1 Dynamic Pace'] },
        { col: 'Staging Lab', points: [truncateText(sk1, 26), truncateText(pSrc[1] || 'Git PR Workflow', 30), 'Senior Reviews'] },
        { col: 'Outcome Proof', points: ['System Architecture', truncateText(sk2, 26), 'Live Portfolio'] }
      );
    } else if (chosenMode === 'callout-numbered-strip') {
      headline = `${topic}: Key Architectural Highlights`;
      const cSrc = (facts.takeaways && facts.takeaways.length ? facts.takeaways : (modules.length ? modules : headings));
      [0, 1, 2].forEach(i => items.push({
        title: truncateText(cSrc[i] || `${topic} Highlight ${i + 1}`, 56),
        sub: modSub(i, `Verified practice using ${skills[i % Math.max(1, skills.length)] || topic}`),
        icon: ['bolt', 'code', 'check'][i]
      }));
    } else if (chosenMode === 'stack-matrix-badges') {
      headline = `${topic}: Core Tooling & Flow`;
      const mSrc = modules.length ? modules : headings;
      [0, 1].forEach(i => items.push({
        title: truncateText(mSrc[i] || `Core Workflow 0${i + 1}`, 56),
        sub: modSub(i, `Practical implementation with ${skills[i % Math.max(1, skills.length)] || topic}`),
        icon: ['code', 'rocket'][i]
      }));
    } else if (chosenMode === 'spotlight-pillar-grid') {
      headline = `${topic}: Four Engineering Pillars`;
    } else if (chosenMode === 'benchmark-scorecard') {
      headline = `${topic} • Benchmark Proof`;
      const bSrc = (facts.job_resps && facts.job_resps.length) ? facts.job_resps : (facts.takeaways && facts.takeaways.length ? facts.takeaways : headings);
      [0, 1, 2].forEach(i => items.push({
        title: `Key Focus 0${i + 1}`,
        sub: truncateText(bSrc[i] || modSub(i, `Applied practice with ${skills[i % Math.max(1, skills.length)] || topic}`), 76),
        icon: ['code', 'bolt', 'check'][i]
      }));
    }

    const pills = [facts.duration, facts.fee || facts.stipend, facts.salary_band].filter(Boolean).slice(0, 3);
    const gridTiles = [
      { title: truncateText(sk0, 30), sub: modSub(0, truncateText(modules[0] || headings[0] || 'Core engineering concepts', 54)), icon: 'code' },
      { title: truncateText(sk1, 30), sub: modSub(1, truncateText(modules[1] || headings[1] || 'Practical system design', 54)), icon: 'bolt' },
      { title: truncateText(sk2, 30), sub: 'Git staging branches & automated test suites', icon: 'shield' },
      { title: 'Career Proof', sub: 'Live portfolio repositories & mock rounds', icon: 'rocket' }
    ];

    return dedupeVisualPayload({
      layout_mode: chosenMode,
      headline: truncateText(headline, 64),
      subline: truncateText(subline, 106),
      stats: stats.slice(0, 3),
      rows: [
        { title: truncateText(modules[0] || headings[0] || `Core ${sk0} Architecture`, 56), sub: modSub(0, `Hands-on code drills in ${sk0} & ${sk1}`), icon: 'code' },
        { title: truncateText(modules[1] || headings[1] || `Production ${sk2} Delivery`, 56), sub: modSub(1, 'Direct senior pull-request reviews & debugging'), icon: 'rocket' }
      ],
      items,
      grid: gridTiles,
      badges: skills.length ? skills.slice(0, 6) : [sk0, sk1, sk2, 'Clean Code', 'Git PRs', 'Staging'],
      callout: truncateText((facts.takeaways && facts.takeaways[0]) || facts.summary || subline, 126),
      columns,
      pills
    }, facts);
  }

  function getCardVisualData(meta) {
    if (meta && meta.cardVisual && meta.cardVisual.layout_mode && visualShuffleCount === 0) {
      return dedupeVisualPayload(Object.assign({}, meta.cardVisual), meta.facts || {});
    }
    if (meta && meta.facts) {
      return buildDynamicVisualFromFacts(meta, visualShuffleCount + activeThemeIdx + activeBgStyleIdx);
    }
    // Live-page DOM fallback when invoked outside planner
    const h2Texts = Array.from(document.querySelectorAll('main h2, main h3'))
      .map(el => (el.innerText || '').trim())
      .filter(t => t.length > 8 && t.length < 70 && !/apply for a seat|success stories|connect with|phone|hours/i.test(t));
    const synthFacts = {
      topic: cleanPageTopic(meta.title),
      headings: h2Texts.slice(0, 5),
      skills: [],
      modules: h2Texts.slice(0, 4)
    };
    return buildDynamicVisualFromFacts({ ...meta, facts: synthFacts }, visualShuffleCount + activeThemeIdx + activeBgStyleIdx);
  }

  /* ==========================================================================
     MODULE B: Platform Suitability & Intent Composer
     ========================================================================== */
  function getPlatformSuitability(meta) {
    const targetUrl = ensureFullAbsoluteUrl(meta.url);
    const captionElem = document.getElementById('socialCaptionText');
    const liveCaption = captionElem ? captionElem.value : (meta.ldCaption || meta.title);
    const encUrl = encodeURIComponent(targetUrl);
    const encTitle = encodeURIComponent(meta.customTitle || meta.title);
    const encFullCaption = encodeURIComponent(liveCaption);

    const allPlatforms = [
      { id: 'linkedin-feed', name: 'LinkedIn', icon: 'IN', color: '#0a66c2', formatTag: '1080x1080 Card', actionType: 'intent', intentUrl: `https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}`, actionLabel: 'Copy Post & Open LinkedIn' },
      { id: 'twitter-tweet', name: 'X (Twitter)', icon: 'X', color: '#475569', formatTag: '1080x1080 Post', actionType: 'intent', intentUrl: `https://twitter.com/intent/tweet?text=${encFullCaption}`, actionLabel: 'Post on X (Twitter)' },
      { id: 'instagram-story', name: 'Instagram', icon: 'IG', color: '#e1306c', formatTag: '1080x1920 Story', actionType: 'intent', actionLabel: 'Copy Post & Download Story' },
      { id: 'bluesky-post', name: 'Bluesky', icon: 'BS', color: '#0284c7', formatTag: '1080x1080 Post', actionType: 'intent', intentUrl: `https://bsky.app/intent/compose?text=${encFullCaption}`, actionLabel: 'Post on Bluesky' },
      { id: 'whatsapp-chat', name: 'WhatsApp', icon: 'WA', color: '#16a34a', formatTag: 'Clean Share', actionType: 'intent', intentUrl: `https://api.whatsapp.com/send?text=${encFullCaption}`, actionLabel: 'Share on WhatsApp' },
      { id: 'facebook-feed', name: 'Facebook', icon: 'FB', color: '#1877f2', formatTag: '1200x630 Banner', actionType: 'intent', intentUrl: `https://www.facebook.com/sharer/sharer.php?u=${encUrl}`, actionLabel: 'Copy Post & Open Facebook' },
      { id: 'gbp-post', name: 'Google Business', icon: 'G', color: '#ea4335', formatTag: '1200x900 Card', actionType: 'intent', actionLabel: 'Copy Post for Google Business' },
      { id: 'reddit-post', name: 'Reddit', icon: 'RD', color: '#ea580c', formatTag: 'Discussion Link', actionType: 'intent', intentUrl: `https://www.reddit.com/submit?url=${encUrl}&title=${encTitle}`, actionLabel: 'Post on Reddit' }
    ];

    if (navigator.share) {
      allPlatforms.unshift({ id: 'native-os-share', name: 'Share Sheet', icon: 'OS', color: '#7c3aed', formatTag: 'Native Share', actionType: 'native-share', actionLabel: 'Share via Device' });
    }
    return allPlatforms;
  }

  /* ==========================================================================
     MODULE C: Light Editorial Canvas Graphic Renderer (Reference Style)
     ========================================================================== */
  function drawCrispIcon(ctx, type, cx, cy, r, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = Math.max(2, r * 0.11);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const s = r * 0.45;
    if (type === 'bolt') {
      ctx.beginPath();
      ctx.moveTo(cx + s * 0.1, cy - s * 0.95);
      ctx.lineTo(cx - s * 0.55, cy + s * 0.1);
      ctx.lineTo(cx + s * 0.05, cy + s * 0.1);
      ctx.lineTo(cx - s * 0.15, cy + s * 0.95);
      ctx.lineTo(cx + s * 0.55, cy - s * 0.1);
      ctx.lineTo(cx - s * 0.05, cy - s * 0.1);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'check') {
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.85, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.38, cy);
      ctx.lineTo(cx - s * 0.08, cy + s * 0.32);
      ctx.lineTo(cx + s * 0.42, cy - s * 0.28);
      ctx.stroke();
    } else if (type === 'code') {
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.25, cy - s * 0.45);
      ctx.lineTo(cx - s * 0.72, cy);
      ctx.lineTo(cx - s * 0.25, cy + s * 0.45);
      ctx.moveTo(cx + s * 0.25, cy - s * 0.45);
      ctx.lineTo(cx + s * 0.72, cy);
      ctx.lineTo(cx + s * 0.25, cy + s * 0.45);
      ctx.stroke();
    } else if (type === 'shield') {
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 0.85);
      ctx.lineTo(cx + s * 0.68, cy - s * 0.52);
      ctx.lineTo(cx + s * 0.68, cy + s * 0.05);
      ctx.quadraticCurveTo(cx + s * 0.68, cy + s * 0.62, cx, cy + s * 0.9);
      ctx.quadraticCurveTo(cx - s * 0.68, cy + s * 0.62, cx - s * 0.68, cy + s * 0.05);
      ctx.lineTo(cx - s * 0.68, cy - s * 0.52);
      ctx.closePath();
      ctx.stroke();
    } else if (type === 'rocket') {
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 0.85);
      ctx.quadraticCurveTo(cx + s * 0.55, cy - s * 0.2, cx + s * 0.32, cy + s * 0.45);
      ctx.lineTo(cx - s * 0.32, cy + s * 0.45);
      ctx.quadraticCurveTo(cx - s * 0.55, cy - s * 0.2, cx, cy - s * 0.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - s * 0.15, s * 0.16, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // chart bars
      ctx.fillRect(cx - s * 0.58, cy + s * 0.05, s * 0.26, s * 0.55);
      ctx.fillRect(cx - s * 0.13, cy - s * 0.35, s * 0.26, s * 0.95);
      ctx.fillRect(cx + s * 0.32, cy - s * 0.65, s * 0.26, s * 1.25);
    }
    ctx.restore();
  }

  function wrapLines(ctx, text, maxWidth, maxLines) {
    if (!text) return [];
    const words = String(text).trim().split(/\s+/);
    const lines = [];
    let current = '';
    for (let i = 0; i < words.length; i++) {
      const test = current ? current + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = words[i];
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    if (maxLines && lines.length > maxLines) {
      // Join overflow onto last allowed line cleanly instead of inserting '...'
      const kept = lines.slice(0, maxLines - 1);
      kept.push(lines.slice(maxLines - 1).join(' '));
      return kept;
    }
    return lines;
  }

  function fitWrappedText(ctx, text, maxWidth, maxLines, fontWeight, initialSize, minSize, fontFamily) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return { lines: [], size: initialSize };
    let size = initialSize;
    let lines = [];
    while (size >= minSize) {
      ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
      const raw = wrapLines(ctx, clean, maxWidth, 0);
      if (raw.length <= maxLines) {
        const widest = raw.reduce((m, l) => Math.max(m, ctx.measureText(l).width), 0);
        if (widest <= maxWidth * 1.01) {
          lines = raw;
          break;
        }
      }
      size -= 2;
    }
    if (!lines.length) {
      size = minSize;
      ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
      lines = wrapLines(ctx, clean, maxWidth, maxLines);
    }
    return { lines, size };
  }

  function drawCardBox(ctx, x, y, w, h, radius) {
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.07)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.07)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.stroke();
    ctx.restore();
  }

  async function loadLogoSafe() {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    try {
      const ok = await Promise.race([
        new Promise((resolve) => {
          img.onload = () => resolve(true);
          img.onerror = () => resolve(false);
          img.src = getSameOriginAssetUrl('images/cacts-logo.png');
        }),
        new Promise(resolve => setTimeout(() => resolve(false), 1200))
      ]);
      return ok ? img : null;
    } catch (e) {
      return null;
    }
  }

  function drawEditorialBackground(ctx, w, h, theme, bgStyleId) {
    ctx.save();
    if (bgStyleId === 'corner-ribbon') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = theme.bgBase;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.22);
      ctx.lineTo(w * 0.45, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = theme.primaryAccent;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w * 0.2, 0);
      ctx.lineTo(0, h * 0.12);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = theme.cornerTint;
      ctx.beginPath();
      ctx.moveTo(w * 0.55, h);
      ctx.lineTo(w, h * 0.68);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    } else if (bgStyleId === 'aurora-blooms') {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);

      const g1 = ctx.createRadialGradient(w * 0.85, h * 0.14, 10, w * 0.85, h * 0.14, w * 0.62);
      g1.addColorStop(0, theme.bgBase);
      g1.addColorStop(1, 'rgba(248, 250, 252, 0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      const g2 = ctx.createRadialGradient(w * 0.14, h * 0.86, 10, w * 0.14, h * 0.86, w * 0.58);
      g2.addColorStop(0, theme.cornerTint);
      g2.addColorStop(1, 'rgba(248, 250, 252, 0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);

      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = theme.primaryAccent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w * 0.88, h * 0.12, w * 0.16, 0, Math.PI * 2);
      ctx.stroke();
    } else if (bgStyleId === 'dot-wave') {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, theme.bgBase);
      grad.addColorStop(0.55, '#ffffff');
      grad.addColorStop(1, theme.cornerTint);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = theme.primaryAccent;
      ctx.globalAlpha = 0.1;
      const step = 30;
      for (let gx = 24; gx < w; gx += step) {
        for (let gy = 24; gy < h * 0.45; gy += step) {
          ctx.beginPath();
          ctx.arc(gx, gy, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 0.85;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.36);
      ctx.quadraticCurveTo(w * 0.48, h * 0.24, w, h * 0.34);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
    } else if (bgStyleId === 'arched-frame') {
      ctx.fillStyle = theme.bgBase;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = theme.cornerTint;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h * 0.45);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = theme.bgSweep;
      ctx.beginPath();
      ctx.roundRect(w * 0.03, h * 0.035, w * 0.94, h * 0.93, 36);
      ctx.fill();

      ctx.fillStyle = theme.bgBase;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.roundRect(w * 0.03, h * 0.035, w * 0.94, h * 0.25, [36, 36, 0, 0]);
      ctx.fill();
    } else if (bgStyleId === 'curved-swave') {
      ctx.fillStyle = theme.bgBase;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.35);
      ctx.bezierCurveTo(w * 0.32, h * 0.22, w * 0.68, h * 0.42, w, h * 0.26);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = theme.cornerTint;
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.arc(w * 0.92, h * 0.88, w * 0.14, 0, Math.PI * 2);
      ctx.fill();
    } else if (bgStyleId === 'arch-grid') {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);

      const glow = ctx.createRadialGradient(w * 0.2, h * 0.15, 10, w * 0.2, h * 0.15, w * 0.65);
      glow.addColorStop(0, theme.bgBase);
      glow.addColorStop(1, 'rgba(248, 250, 252, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = theme.primaryAccent;
      ctx.globalAlpha = 0.065;
      ctx.lineWidth = 1;
      const cell = 48;
      for (let gx = 0; gx <= w; gx += cell) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy <= h; gy += cell) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      ctx.fillStyle = theme.primaryAccent;
      ctx.fillRect(0, 0, w, 10);
    } else if (bgStyleId === 'geometric-facets') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = theme.bgBase;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h * 0.28);
      ctx.lineTo(w * 0.42, h * 0.18);
      ctx.lineTo(0, h * 0.34);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = theme.cornerTint;
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.moveTo(w * 0.42, h * 0.18);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h * 0.32);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, h * 0.78);
      ctx.lineTo(w * 0.3, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
    } else if (bgStyleId === 'concentric-rings') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);

      const gTop = ctx.createRadialGradient(w * 0.86, h * 0.12, 12, w * 0.86, h * 0.12, w * 0.65);
      gTop.addColorStop(0, theme.bgBase);
      gTop.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gTop;
      ctx.fillRect(0, 0, w, h);

      [0.14, 0.24, 0.34, 0.44].forEach((rMul, idx) => {
        ctx.strokeStyle = theme.primaryAccent;
        ctx.globalAlpha = 0.09 - idx * 0.015;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(w * 0.88, h * 0.14, w * rMul, 0, Math.PI * 2);
        ctx.stroke();
      });

      ctx.globalAlpha = 0.6;
      ctx.fillStyle = theme.cornerTint;
      ctx.beginPath();
      ctx.arc(w * 0.08, h * 0.9, w * 0.24, 0, Math.PI * 2);
      ctx.fill();
    } else if (bgStyleId === 'diagonal-stripes') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.rotate(-Math.PI / 6);
      for (let i = -5; i <= 5; i++) {
        ctx.fillStyle = i % 2 === 0 ? theme.bgBase : theme.cornerTint;
        ctx.globalAlpha = i % 2 === 0 ? 0.32 : 0.18;
        ctx.fillRect(-w, i * 160, w * 2, 74);
      }
      ctx.restore();

      ctx.globalAlpha = 0.85;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(w * 0.03, h * 0.035, w * 0.94, h * 0.93, 28);
      ctx.fill();
    } else if (bgStyleId === 'split-duotone-panel') {
      ctx.fillStyle = theme.bgBase;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, h * 0.27, w, h * 0.73);

      ctx.fillStyle = theme.cornerTint;
      ctx.globalAlpha = 0.5;
      ctx.fillRect(w * 0.68, 0, w * 0.32, h * 0.27);

      ctx.globalAlpha = 1;
      ctx.fillStyle = theme.primaryAccent;
      ctx.fillRect(0, h * 0.27 - 3, w, 3);
    } else if (bgStyleId === 'isometric-dots-arch') {
      ctx.fillStyle = theme.bgSweep;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = theme.bgBase;
      ctx.beginPath();
      ctx.roundRect(w * 0.04, h * 0.04, w * 0.92, h * 0.42, 42);
      ctx.fill();

      ctx.fillStyle = theme.primaryAccent;
      ctx.globalAlpha = 0.12;
      for (let gx = Math.round(w * 0.72); gx < w - 30; gx += 26) {
        for (let gy = Math.round(h * 0.74); gy < h - 30; gy += 26) {
          ctx.beginPath();
          ctx.arc(gx, gy, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      // 'diagonal-sweep' (Reference Images 1 & 2)
      ctx.fillStyle = theme.bgBase;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = theme.bgSweep;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.37);
      ctx.lineTo(w, h * 0.2);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = theme.cornerTint;
      ctx.beginPath();
      ctx.moveTo(w * 0.72, h);
      ctx.lineTo(w, h * 0.74);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPillBadge(ctx, x, y, w, h, bgColor, textColor, label, fontSpec, radius = 12, align = 'center') {
    ctx.save();
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
    ctx.fillStyle = textColor;
    ctx.font = fontSpec;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    const textX = align === 'left' ? x + 16 : x + w / 2;
    ctx.fillText(label, textX, y + h / 2 + 1);
    ctx.restore();
  }

  function fitSingleLineText(ctx, text, maxWidth, fontWeight, initialSize, minSize, fontFamily) {
    let size = initialSize;
    const txt = String(text || '').trim();
    ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
    while (ctx.measureText(txt).width > maxWidth && size > minSize) {
      size -= 2;
      ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
    }
    return { text: txt, size };
  }

  async function renderBrandedCanvas(meta, formatKey = '1080x1080') {
    const spec = FORMAT_SPECS[formatKey] || FORMAT_SPECS['1080x1080'];
    const canvas = document.createElement('canvas');
    const scale = 2;
    canvas.width = spec.width * scale;
    canvas.height = spec.height * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    const w = spec.width;
    const h = spec.height;
    const visual = getCardVisualData(meta);
    const themeIdxUse = (typeof meta.forcedThemeIdx === 'number') ? meta.forcedThemeIdx : activeThemeIdx;
    const bgIdxUse = (typeof meta.forcedBgStyleIdx === 'number') ? meta.forcedBgStyleIdx : activeBgStyleIdx;
    const theme = LIGHT_EDITORIAL_THEMES[Math.abs(themeIdxUse) % LIGHT_EDITORIAL_THEMES.length];
    const bgStyle = LIGHT_BG_STYLES[Math.abs(bgIdxUse) % LIGHT_BG_STYLES.length];
    const layoutMode = visual.layout_mode || 'metric-trio-modules';

    // Keep visual card headline/subline strictly distinct from social post copy
    const headlineText = (meta.userEditedHeadline || visual.headline || meta.cardHeadline || meta.title || '1-to-1 Engineering Lab').trim();
    const sublineText = (meta.userEditedSubline || visual.subline || meta.cardSubline || meta.description || '').trim();
    const kickerText = (visual.kicker || meta.kicker || '1-TO-1 ENGINEERING LAB').toUpperCase();
    const ctaText = `${(visual.cta_label || meta.ctaLabel || 'EXPLORE MORE').toUpperCase()}  ↗`;

    // 1. Distinct Light Multi-Tone Geometric Background Style
    drawEditorialBackground(ctx, w, h, theme, bgStyle.id);

    const logoImg = await loadLogoSafe();

    // Layout geometry per aspect ratio
    const padX = Math.round(w * 0.055);
    const isLandscapeBanner = formatKey === '1200x630';
    const isStory = formatKey === '1080x1920';
    const footerH = isStory ? 130 : (isLandscapeBanner ? 84 : 108);
    const footerY = h - footerH;

    // 2. Top Kicker & Brand Mark
    const topY = isStory ? 84 : (isLandscapeBanner ? 44 : 58);
    const topLogoSize = isStory ? 64 : (isLandscapeBanner ? 44 : 52);

    function drawFittedPill(px, py, pw, ph, bgColor, textColor, label, weight, initSize, minSize, radius = 12) {
      const lbl = String(label || '').trim();
      let sz = initSize;
      ctx.font = `${weight} ${sz}px Inter, Montserrat, sans-serif`;
      while (ctx.measureText(lbl).width > pw - 22 && sz > minSize) {
        sz -= 1;
        ctx.font = `${weight} ${sz}px Inter, Montserrat, sans-serif`;
      }
      if (ctx.measureText(lbl).width <= pw - 16) {
        drawPillBadge(ctx, px, py, pw, ph, bgColor, textColor, lbl, ctx.font, radius);
      } else {
        // Wrap cleanly onto 2 lines centered inside tall pill instead of cutting with '...'
        ctx.save();
        ctx.fillStyle = bgColor;
        ctx.beginPath();
        ctx.roundRect(px, py, pw, ph, radius);
        ctx.fill();
        ctx.fillStyle = textColor;
        const lns = wrapLines(ctx, lbl, pw - 20, 2);
        const lh = sz + 4;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        const baseY = py + (ph - (lns.length - 1) * lh) / 2 + sz * 0.34;
        lns.forEach((ln, li) => ctx.fillText(ln, px + pw / 2, baseY + li * lh));
        ctx.restore();
      }
    }

    function drawCenteredCardContent(tx, boxTop, boxH, maxW, title, sub, tInit, tMin, sInit, sMin) {
      const tFit = fitWrappedText(ctx, title, maxW, 2, 800, tInit, tMin, 'Outfit, Montserrat, sans-serif');
      const sFit = sub ? fitWrappedText(ctx, sub, maxW, isStory ? 3 : 2, 500, sInit, sMin, 'Inter, sans-serif') : { lines: [], size: sInit };
      const tLH = Math.round(tFit.size * 1.2);
      const sLH = Math.round(sFit.size * 1.32);
      const gapTS = sFit.lines.length ? Math.round(tFit.size * 0.34) : 0;
      const totalH = (tFit.lines.length * tLH) + gapTS + (sFit.lines.length * sLH);
      const startY = boxTop + Math.max(16, (boxH - totalH) / 2) + tFit.size * 0.84;

      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#0f172a';
      ctx.font = `800 ${tFit.size}px Outfit, Montserrat, sans-serif`;
      tFit.lines.forEach((ln, i) => ctx.fillText(ln, tx, startY + i * tLH));

      if (sFit.lines.length) {
        const subY = startY + (tFit.lines.length - 1) * tLH + gapTS + sFit.size * 0.92;
        ctx.fillStyle = '#475569';
        ctx.font = `500 ${sFit.size}px Inter, sans-serif`;
        sFit.lines.forEach((ln, i) => ctx.fillText(ln, tx, subY + i * sLH));
      }
    }

    if (theme.kickerStyle === 'pill') {
      const kFontSize = isStory ? 20 : (isLandscapeBanner ? 15 : 16);
      ctx.font = `700 ${kFontSize}px Montserrat, Inter, sans-serif`;
      const kw = ctx.measureText(kickerText).width + (isStory ? 40 : 32);
      const kh = isStory ? 42 : (isLandscapeBanner ? 32 : 34);
      drawPillBadge(ctx, padX, topY - 4, kw, kh, theme.primaryAccent, '#ffffff', kickerText, ctx.font, kh / 2, 'left');
    } else {
      ctx.fillStyle = theme.primaryAccent;
      ctx.font = `800 ${isStory ? 22 : (isLandscapeBanner ? 16 : 18)}px Montserrat, Inter, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(kickerText, padX, topY + (isStory ? 24 : 20));
    }

    // Top-right logo mark
    const topLogoX = w - padX - topLogoSize;
    if (logoImg) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(topLogoX, topY - 8, topLogoSize, topLogoSize, 12);
      ctx.clip();
      ctx.drawImage(logoImg, topLogoX, topY - 8, topLogoSize, topLogoSize);
      ctx.restore();
    } else {
      ctx.fillStyle = theme.primaryAccent;
      ctx.beginPath();
      ctx.arc(topLogoX + topLogoSize / 2, topY + topLogoSize / 2 - 8, topLogoSize / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = `800 ${Math.round(topLogoSize * 0.45)}px Montserrat, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('C', topLogoX + topLogoSize / 2, topY + topLogoSize / 2 - 7);
    }

    const pillsList = (visual.pills && visual.pills.length ? visual.pills : ['1-to-1 Code Reviews', 'Live Git Staging', 'Architecture Audits']).slice(0, 3);

    // 3. Visual Headline & Distinct Visual Content Zone (10 Responsive Layouts, Zero Ellipsis)
    if (isLandscapeBanner) {
      // Compact 2-column layout for 1200x630 with balanced lower-left highlight strip
      const leftW = Math.round(w * 0.44);
      const rightX = padX + leftW + 36;
      const rightW = w - rightX - padX;

      const hFit = fitWrappedText(ctx, headlineText, leftW, 3, 800, 46, 32, 'Outfit, Montserrat, sans-serif');
      const qStartY = 132;
      const qLH = Math.round(hFit.size * 1.15);
      ctx.fillStyle = '#0f172a';
      ctx.font = `800 ${hFit.size}px Outfit, Montserrat, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      hFit.lines.forEach((ln, i) => ctx.fillText(ln, padX, qStartY + i * qLH));

      const subY = qStartY + hFit.lines.length * qLH + 16;
      const vFit = fitWrappedText(ctx, sublineText, leftW - 24, 3, 500, 22, 18, 'Inter, Montserrat, sans-serif');
      const vLH = Math.round(vFit.size * 1.34);
      const barH = Math.max(38, vFit.lines.length * vLH + 4);
      ctx.fillStyle = theme.primaryAccent;
      ctx.beginPath();
      ctx.roundRect(padX, subY - vFit.size + 4, 6, barH, 3);
      ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.font = `500 ${vFit.size}px Inter, Montserrat, sans-serif`;
      vFit.lines.forEach((ln, i) => ctx.fillText(ln, padX + 20, subY + i * vLH));

      // Fill lower-left zone with clean non-duplicate proof chips (or key metrics if layout has them)
      const leftStripTop = Math.max(subY + vFit.lines.length * vLH + 22, footerY - 118);
      const stripAvailH = footerY - leftStripTop - 18;
      if (stripAvailH >= 48) {
        const chipList = (visual.stats && layoutMode === 'metric-trio-modules')
          ? visual.stats.slice(0, 3).map(st => `${st.val} • ${st.label}`)
          : pillsList;
        const cGap = 10;
        const rowPillH = Math.min(52, Math.floor((stripAvailH - cGap) / 2));
        if (rowPillH >= 36 && chipList.length >= 2) {
          const halfW = (leftW - cGap) / 2;
          drawFittedPill(padX, leftStripTop, halfW, rowPillH, theme.pillBg, theme.pillText, chipList[0], 700, 17, 13, 11);
          drawFittedPill(padX + halfW + cGap, leftStripTop, halfW, rowPillH, theme.pillBg, theme.pillText, chipList[1], 700, 17, 13, 11);
          if (chipList[2] && leftStripTop + rowPillH * 2 + cGap <= footerY - 12) {
            drawFittedPill(padX, leftStripTop + rowPillH + cGap, leftW, rowPillH, '#ffffff', theme.primaryAccent, chipList[2], 700, 17, 13, 11);
          }
        } else {
          const cW = (leftW - cGap * (chipList.length - 1)) / chipList.length;
          chipList.forEach((lbl, idx) => {
            drawFittedPill(padX + idx * (cW + cGap), leftStripTop, cW, Math.min(54, stripAvailH), theme.pillBg, theme.pillText, lbl, 700, 16, 12, 11);
          });
        }
      }

      // Right column renders 3 multi-line readable cards cleanly scaled
      let rightItems = [];
      if (layoutMode === 'comparison-split' && visual.items && visual.items.length) {
        rightItems = visual.items.slice(0, 3).map((it, idx) => ({
          title: it.dim || `Criterion ${idx + 1}`,
          sub: `${it.left || ''} vs ${it.right || ''}`,
          icon: ['code', 'bolt', 'check'][idx % 3]
        }));
      } else if (visual.items && visual.items.length >= 2) {
        rightItems = visual.items.slice(0, 3).map((it, idx) => ({
          title: it.title || it.col || `Stage 0${idx + 1}`,
          sub: it.text || it.sub || (it.points ? it.points.join(' • ') : ''),
          icon: it.icon || ['code', 'bolt', 'check'][idx % 3]
        }));
      } else if (visual.rows && visual.rows.length) {
        rightItems = visual.rows.slice(0, 3);
      } else {
        rightItems = (visual.stats || []).slice(0, 3).map(st => ({ title: st.label, sub: st.val, icon: st.icon }));
      }

      const cardGap = 14;
      const cardAreaTop = 98;
      const cardAreaH = footerY - cardAreaTop - 20;
      const cardH = Math.floor((cardAreaH - cardGap * Math.max(0, rightItems.length - 1)) / Math.max(1, rightItems.length));
      rightItems.forEach((it, idx) => {
        const cy = cardAreaTop + idx * (cardH + cardGap);
        drawCardBox(ctx, rightX, cy, rightW, cardH, 16);
        const accent = theme.accents[idx % theme.accents.length];
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.roundRect(rightX, cy + 12, 5, cardH - 24, 3);
        ctx.fill();
        drawCrispIcon(ctx, it.icon || 'code', rightX + 42, cy + cardH / 2, 22, accent);
        drawCenteredCardContent(rightX + 80, cy, cardH, rightW - 98, it.title || '', it.sub || '', 23, 17, 17, 14);
      });
    } else {
      // Portrait Story (1080x1920) / Square (1080x1080) / GBP (1200x900)
      const contentW = w - padX * 2;
      const hFit = fitWrappedText(
        ctx,
        headlineText,
        contentW,
        isStory ? 3 : 2,
        800,
        isStory ? 62 : (formatKey === '1200x900' ? 46 : 48),
        isStory ? 44 : 34,
        'Outfit, Montserrat, sans-serif'
      );

      const qStartY = isStory ? 196 : (formatKey === '1200x900' ? 124 : 144);
      const qLH = Math.round(hFit.size * 1.15);
      ctx.fillStyle = '#0f172a';
      ctx.font = `800 ${hFit.size}px Outfit, Montserrat, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      hFit.lines.forEach((ln, i) => ctx.fillText(ln, padX, qStartY + i * qLH));

      const subStartY = qStartY + hFit.lines.length * qLH + (isStory ? 22 : 12);
      const vFit = fitWrappedText(
        ctx,
        sublineText,
        contentW - 26,
        isStory ? 3 : 2,
        500,
        isStory ? 31 : (formatKey === '1200x900' ? 22 : 24),
        isStory ? 24 : 18,
        'Inter, Montserrat, sans-serif'
      );
      const vLH = Math.round(vFit.size * 1.35);
      const barH = Math.max(vLH + 8, vFit.lines.length * vLH);

      ctx.fillStyle = theme.primaryAccent;
      ctx.beginPath();
      ctx.roundRect(padX, subStartY - vFit.size + 4, isStory ? 7 : 6, barH, 3);
      ctx.fill();

      ctx.fillStyle = '#334155';
      ctx.font = `500 ${vFit.size}px Inter, Montserrat, sans-serif`;
      vFit.lines.forEach((ln, i) => ctx.fillText(ln, padX + 22, subStartY + i * vLH));

      const cardsTop = subStartY + vFit.lines.length * vLH + (isStory ? 38 : 24);
      const cardsAvailH = footerY - cardsTop - (isStory ? 36 : 22);

      if (layoutMode === 'comparison-split') {
        const cols = (visual.columns && visual.columns.length >= 2) ? visual.columns : ['Stack Option A', 'Stack Option B'];
        const cmpItems = (visual.items && visual.items.length) ? visual.items.slice(0, 3) : [
          { dim: 'Architecture', left: cols[0] + ' workflow', right: cols[1] + ' workflow' },
          { dim: 'Learning Curve', left: 'Project-first onboarding', right: 'Structured abstractions' },
          { dim: 'Career Proof', left: 'Git staging repositories', right: 'Production deployments' }
        ];
        const headerH = isStory ? 96 : 64;
        const pillBarH = isStory ? 76 : 50;
        const gapY = isStory ? 24 : 14;
        const rowH = Math.floor((cardsAvailH - headerH - pillBarH - gapY * 4) / 3);
        const colW = (contentW - 60) / 2;

        drawFittedPill(padX, cardsTop, colW, headerH, theme.pillBg, '#0f172a', cols[0], 800, isStory ? 30 : 22, isStory ? 20 : 15, 16);
        drawFittedPill(w - padX - colW, cardsTop, colW, headerH, theme.pillBg, '#0f172a', cols[1], 800, isStory ? 30 : 22, isStory ? 20 : 15, 16);
        const vsR = isStory ? 30 : 22;
        drawPillBadge(ctx, w / 2 - vsR, cardsTop + headerH / 2 - vsR, vsR * 2, vsR * 2, theme.primaryAccent, '#ffffff', 'VS', `800 ${isStory ? 20 : 14}px Montserrat, sans-serif`, vsR);

        cmpItems.forEach((row, idx) => {
          const ry = cardsTop + headerH + gapY + idx * (rowH + gapY);
          drawCardBox(ctx, padX, ry, contentW, rowH, 16);
          const dimW = Math.round(contentW * 0.25);
          const sideW = Math.round((contentW - dimW - 36) / 2);

          ctx.fillStyle = theme.accents[idx % theme.accents.length];
          ctx.beginPath();
          ctx.roundRect(padX + 2, ry + 12, 6, rowH - 24, 3);
          ctx.fill();

          const dFit = fitWrappedText(ctx, row.dim || `Factor ${idx + 1}`, dimW - 22, 2, 800, isStory ? 25 : 18, 13, 'Montserrat, sans-serif');
          ctx.fillStyle = theme.primaryAccent;
          ctx.font = `800 ${dFit.size}px Montserrat, sans-serif`;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'alphabetic';
          const dLH = Math.round(dFit.size * 1.25);
          const dY = ry + (rowH - (dFit.lines.length - 1) * dLH) / 2 + dFit.size * 0.35;
          dFit.lines.forEach((ln, di) => ctx.fillText(ln, padX + 18, dY + di * dLH));

          const leftX = padX + dimW + 14;
          const rightX = leftX + sideW + 16;
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
          ctx.beginPath();
          ctx.moveTo(leftX - 8, ry + 14);
          ctx.lineTo(leftX - 8, ry + rowH - 14);
          ctx.moveTo(rightX - 8, ry + 14);
          ctx.lineTo(rightX - 8, ry + rowH - 14);
          ctx.stroke();

          const lFit = fitWrappedText(ctx, row.left || '-', sideW - 10, isStory ? 3 : 2, 600, isStory ? 26 : 18, 14, 'Inter, sans-serif');
          const lLH = Math.round(lFit.size * 1.26);
          const lY = ry + (rowH - (lFit.lines.length - 1) * lLH) / 2 + lFit.size * 0.35;
          ctx.fillStyle = '#0f172a';
          ctx.font = `600 ${lFit.size}px Inter, sans-serif`;
          lFit.lines.forEach((ln, li) => ctx.fillText(ln, leftX, lY + li * lLH));

          const rFit = fitWrappedText(ctx, row.right || '-', sideW - 10, isStory ? 3 : 2, 600, isStory ? 26 : 18, 14, 'Inter, sans-serif');
          const rLH = Math.round(rFit.size * 1.26);
          const rY = ry + (rowH - (rFit.lines.length - 1) * rLH) / 2 + rFit.size * 0.35;
          ctx.font = `600 ${rFit.size}px Inter, sans-serif`;
          rFit.lines.forEach((ln, ri) => ctx.fillText(ln, rightX, rY + ri * rLH));
        });

        const pillY = cardsTop + headerH + gapY * 4 + rowH * 3;
        const pW = (contentW - 32) / 3;
        pillsList.forEach((pt, idx) => {
          drawFittedPill(padX + idx * (pW + 16), pillY, pW, pillBarH, theme.pillBg, '#0f172a', pt, 700, isStory ? 24 : 17, 13, 12);
        });
      } else if (layoutMode === 'milestone-timeline') {
        const mItems = (visual.items && visual.items.length) ? visual.items.slice(0, 4) : [
          { step: '01', title: 'Core Syntax & Problem Solving', sub: 'Daily logic & clean debugging habits' },
          { step: '02', title: 'Architecture & Data Modeling', sub: 'Modular service design & APIs' },
          { step: '03', title: 'Testing & Security Pipelines', sub: 'Automated suites & PR reviews' },
          { step: '04', title: 'Staging Release & Interviews', sub: 'Live portfolio deployment & mock rounds' }
        ];
        const showBottomBar = isStory && pillsList.length === 3;
        const pillBarH = showBottomBar ? 74 : 0;
        const gap = isStory ? 24 : 14;
        const usableH = showBottomBar ? (cardsAvailH - pillBarH - gap) : cardsAvailH;
        const rowH = Math.floor((usableH - gap * (mItems.length - 1)) / mItems.length);
        const railX = padX + (isStory ? 44 : 32);

        ctx.strokeStyle = theme.divider;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(railX, cardsTop + rowH / 2);
        ctx.lineTo(railX, cardsTop + (mItems.length - 1) * (rowH + gap) + rowH / 2);
        ctx.stroke();

        mItems.forEach((st, idx) => {
          const cy = cardsTop + idx * (rowH + gap);
          const cardX = railX + (isStory ? 50 : 34);
          const cardW = w - padX - cardX;
          const accent = theme.accents[idx % theme.accents.length];

          const r = isStory ? 35 : 23;
          drawPillBadge(ctx, railX - r, cy + rowH / 2 - r, r * 2, r * 2, accent, '#ffffff', st.step || `0${idx + 1}`, `800 ${isStory ? 28 : 18}px Outfit, sans-serif`, r);
          drawCardBox(ctx, cardX, cy, cardW, rowH, 18);
          drawCenteredCardContent(cardX + 26, cy, rowH, cardW - 50, st.title || '', st.sub || '', isStory ? 34 : 23, isStory ? 26 : 17, isStory ? 26 : 18, isStory ? 20 : 14);
        });

        if (showBottomBar) {
          const pillY = cardsTop + usableH + gap;
          const pW = (contentW - 32) / 3;
          pillsList.forEach((pt, idx) => {
            drawFittedPill(padX + idx * (pW + 16), pillY, pW, pillBarH, theme.pillBg, theme.pillText, pt, 700, 23, 15, 14);
          });
        }
      } else if (layoutMode === 'interview-qa-cards') {
        const qItems = (visual.items && visual.items.length) ? visual.items.slice(0, 3) : [
          { title: 'Checkpoint 01', text: 'How do you isolate concurrency or performance bottlenecks under load?' },
          { title: 'Checkpoint 02', text: 'Explain concrete failure recovery and input validation tradeoffs.' },
          { title: 'Checkpoint 03', text: 'Walk through deploying & monitoring staged changes safely.' }
        ];
        const pillBarH = isStory ? 76 : 50;
        const gap = isStory ? 26 : 16;
        const listH = cardsAvailH - pillBarH - gap;
        const cardH = Math.floor((listH - gap * (qItems.length - 1)) / qItems.length);

        qItems.forEach((qi, idx) => {
          const cy = cardsTop + idx * (cardH + gap);
          drawCardBox(ctx, padX, cy, contentW, cardH, 18);
          const accent = theme.accents[idx % theme.accents.length];

          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.roundRect(padX + 2, cy + 14, 6, cardH - 28, 3);
          ctx.fill();

          const bFont = `800 ${isStory ? 21 : 15}px Montserrat, sans-serif`;
          ctx.font = bFont;
          const badgeLbl = (qi.title || `Q0${idx + 1}`).toUpperCase();
          const bw = ctx.measureText(badgeLbl).width + 30;
          const bh = isStory ? 40 : 28;
          drawPillBadge(ctx, padX + 26, cy + (isStory ? 26 : 16), bw, bh, theme.pillBg, theme.pillText, badgeLbl, bFont, 9);

          const qFit = fitWrappedText(ctx, qi.text || qi.sub || '', contentW - 56, 3, 700, isStory ? 34 : 23, isStory ? 25 : 17, 'Outfit, Inter, sans-serif');
          const qTopArea = cy + (isStory ? 26 : 16) + bh + 12;
          const qAvail = (cy + cardH) - qTopArea - 16;
          const qLineH = Math.round(qFit.size * 1.24);
          const textBlockH = qFit.lines.length * qLineH;
          const textStartY = qTopArea + Math.max(0, (qAvail - textBlockH) / 2) + qFit.size * 0.85;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'alphabetic';
          ctx.fillStyle = '#0f172a';
          ctx.font = `700 ${qFit.size}px Outfit, Inter, sans-serif`;
          qFit.lines.forEach((ln, li) => ctx.fillText(ln, padX + 26, textStartY + li * qLineH));
        });

        const pillY = cardsTop + listH + gap;
        const pW = (contentW - 32) / 3;
        pillsList.forEach((pt, idx) => {
          drawFittedPill(padX + idx * (pW + 16), pillY, pW, pillBarH, theme.pillBg, '#0f172a', pt, 700, isStory ? 23 : 17, 13, 12);
        });
      } else if (layoutMode === 'project-blueprint') {
        const bItems = (visual.items && visual.items.length) ? visual.items.slice(0, 3) : [
          { num: '01', title: 'Production API & Auth Service', tag: 'Backend' },
          { num: '02', title: 'Automated CI/CD Release Pipeline', tag: 'DevOps' },
          { num: '03', title: 'Staging Test & Observability Suite', tag: 'QA & Git' }
        ];
        const pillBarH = isStory ? 74 : 50;
        const gap = isStory ? 24 : 16;
        const cardH = Math.floor((cardsAvailH - pillBarH - gap * 3) / 3);

        const pW = (contentW - 32) / 3;
        pillsList.forEach((pt, idx) => {
          drawFittedPill(padX + idx * (pW + 16), cardsTop, pW, pillBarH, theme.pillBg, theme.pillText, pt, 700, isStory ? 23 : 17, 13, 12);
        });

        const listTop = cardsTop + pillBarH + gap;
        bItems.forEach((bi, idx) => {
          const cy = listTop + idx * (cardH + gap);
          drawCardBox(ctx, padX, cy, contentW, cardH, 18);
          const accent = theme.accents[idx % theme.accents.length];

          const boxSize = isStory ? 76 : 54;
          drawPillBadge(ctx, padX + 24, cy + cardH / 2 - boxSize / 2, boxSize, boxSize, accent, '#ffffff', bi.num || `0${idx + 1}`, `800 ${isStory ? 30 : 22}px Outfit, sans-serif`, 14);

          const tagTxt = bi.tag || 'Production';
          const tagW = isStory ? 240 : 185;
          const tagH = isStory ? 52 : 38;
          drawFittedPill(w - padX - 24 - tagW, cy + cardH / 2 - tagH / 2, tagW, tagH, theme.pillBg, theme.pillText, tagTxt, 700, isStory ? 21 : 16, 12, 10);

          const txtX = padX + 24 + boxSize + 22;
          const txtMaxW = contentW - (txtX - padX) - tagW - 44;
          drawCenteredCardContent(txtX, cy, cardH, txtMaxW, bi.title || '', bi.sub || '', isStory ? 34 : 24, isStory ? 25 : 17, isStory ? 24 : 17, 14);
        });
      } else if (layoutMode === 'benchmark-scorecard') {
        const bStats = (visual.stats && visual.stats.length >= 3) ? visual.stats.slice(0, 3) : [
          { val: '1-to-1', label: 'Code Reviews', icon: 'bolt' },
          { val: 'Staging', label: 'Git Repos', icon: 'code' },
          { val: 'Verified', label: 'Career Proof', icon: 'check' }
        ];
        const bItems = (visual.items && visual.items.length) ? visual.items.slice(0, 3) : [
          { title: 'Production Code Standards', sub: 'Practical sprint engineering with senior PR reviews', icon: 'code' },
          { title: 'Structured Architecture', sub: 'System design, clean APIs & test coverage habits', icon: 'rocket' },
          { title: 'Measurable Readiness', sub: 'Direct mentor feedback focused on hiring outcomes', icon: 'check' }
        ];
        const gap = isStory ? 22 : 14;
        const statH = isStory ? Math.round(cardsAvailH * 0.25) : Math.round(cardsAvailH * 0.34);
        const rowH = Math.floor((cardsAvailH - statH - gap * 3) / 3);
        const statW = (contentW - gap * 2) / 3;
        const iconR = isStory ? 36 : (formatKey === '1200x900' ? 22 : 24);

        bStats.forEach((st, idx) => {
          const sx = padX + idx * (statW + gap);
          const sy = cardsTop;
          drawCardBox(ctx, sx, sy, statW, statH, 18);
          const accent = theme.accents[idx % theme.accents.length];
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.roundRect(sx + statW * 0.18, sy + 2, statW * 0.64, 5, 3);
          ctx.fill();

          const fitVal = fitSingleLineText(ctx, st.val, statW - 24, 800, isStory ? 52 : 36, 22, 'Outfit, Montserrat, sans-serif');
          ctx.textAlign = 'center';
          ctx.textBaseline = 'alphabetic';
          ctx.fillStyle = accent;
          ctx.fillText(fitVal.text, sx + statW / 2, sy + Math.round(statH * 0.56));

          const fitLbl = fitSingleLineText(ctx, st.label, statW - 20, 700, isStory ? 24 : 17, 13, 'Inter, sans-serif');
          ctx.fillStyle = '#0f172a';
          ctx.fillText(fitLbl.text, sx + statW / 2, sy + Math.round(statH * 0.82));
        });

        bItems.forEach((bi, idx) => {
          const ry = cardsTop + statH + gap + idx * (rowH + gap);
          drawCardBox(ctx, padX, ry, contentW, rowH, 16);
          const accent = theme.accents[(idx + 1) % theme.accents.length];
          const icX = padX + 28 + iconR;
          const icY = ry + rowH / 2;
          drawCrispIcon(ctx, bi.icon || 'check', icX, icY, iconR, accent);
          const txtX = icX + iconR + 20;
          drawCenteredCardContent(txtX, ry, rowH, contentW - (txtX - padX) - 22, bi.title || '', bi.sub || '', isStory ? 32 : 22, isStory ? 24 : 16, isStory ? 25 : 17, isStory ? 19 : 14);
        });
      } else if (layoutMode === 'spotlight-pillar-grid') {
        const gTiles = (visual.grid && visual.grid.length >= 4) ? visual.grid.slice(0, 4) : [
          { title: '1-to-1 Mentoring', sub: 'Live code reviews & pacing', icon: 'bolt' },
          { title: 'Clean Stack', sub: 'Modern tooling & architecture', icon: 'code' },
          { title: 'Git Workflows', sub: 'Branches, PRs & staging CI', icon: 'shield' },
          { title: 'Career Proof', sub: 'Portfolio & mock rounds', icon: 'rocket' }
        ];
        const pillBarH = isStory ? 76 : 50;
        const gridGap = isStory ? 24 : 16;
        const gridH = cardsAvailH - pillBarH - gridGap * 2;
        const cardW = (contentW - gridGap) / 2;
        const cardH = Math.floor((gridH - gridGap) / 2);
        const iconR = isStory ? 34 : 24;

        gTiles.forEach((g, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const cx = padX + col * (cardW + gridGap);
          const cy = cardsTop + row * (cardH + gridGap);
          drawCardBox(ctx, cx, cy, cardW, cardH, 18);
          const accent = theme.accents[idx % theme.accents.length];
          const icX = cx + 24 + iconR;
          const icY = cy + cardH / 2;
          drawCrispIcon(ctx, g.icon || 'code', icX, icY, iconR, accent);
          const textX = icX + iconR + 18;
          drawCenteredCardContent(textX, cy, cardH, cardW - (textX - cx) - 18, g.title || '', g.sub || '', isStory ? 30 : 22, isStory ? 22 : 16, isStory ? 23 : 17, isStory ? 18 : 13);
        });

        const pillY = cardsTop + cardH * 2 + gridGap * 2;
        const pW = (contentW - 32) / 3;
        pillsList.forEach((pt, idx) => {
          drawFittedPill(padX + idx * (pW + 16), pillY, pW, pillBarH, theme.pillBg, theme.pillText, pt, 700, isStory ? 23 : 17, 13, 12);
        });
      } else if (layoutMode === 'triple-column-tracks') {
        const cols = (visual.items && visual.items.length >= 3 && visual.items[0].points) ? visual.items.slice(0, 3) : [
          { col: 'Foundations', points: ['Core Syntax', 'Data Structures', 'Unit Tests'] },
          { col: 'Staging Lab', points: ['REST & DB APIs', 'Git PR Reviews', 'Deployment'] },
          { col: 'Interview Proof', points: ['System Design', 'Live Portfolio', 'Mock Rounds'] }
        ];
        const showBottomBar = isStory && pillsList.length === 3;
        const pillBarH = showBottomBar ? 74 : 0;
        const colGap = 18;
        const colW = (contentW - colGap * 2) / 3;
        const colH = showBottomBar ? (cardsAvailH - pillBarH - 22) : cardsAvailH;
        const hdrH = isStory ? 80 : 56;

        cols.forEach((cObj, cIdx) => {
          const cx = padX + cIdx * (colW + colGap);
          drawCardBox(ctx, cx, cardsTop, colW, colH, 20);
          const accent = theme.accents[cIdx % theme.accents.length];
          drawFittedPill(cx + 14, cardsTop + 16, colW - 28, hdrH, theme.pillBg, accent, cObj.col || `Stage ${cIdx + 1}`, 800, isStory ? 27 : 19, 14, 12);

          const pts = (cObj.points || []).slice(0, 3);
          const slotH = (colH - hdrH - 44) / 3;
          pts.forEach((pt, pIdx) => {
            const py = cardsTop + hdrH + 30 + pIdx * slotH;
            ctx.fillStyle = accent;
            ctx.beginPath();
            ctx.arc(cx + 26, py + slotH * 0.35, isStory ? 8 : 6, 0, Math.PI * 2);
            ctx.fill();

            const pFit = fitWrappedText(ctx, pt, colW - 56, 3, 700, isStory ? 26 : 19, 14, 'Inter, sans-serif');
            const pLH = Math.round(pFit.size * 1.25);
            ctx.textAlign = 'left';
            ctx.textBaseline = 'alphabetic';
            ctx.fillStyle = '#0f172a';
            ctx.font = `700 ${pFit.size}px Inter, sans-serif`;
            pFit.lines.forEach((ln, li) => ctx.fillText(ln, cx + 44, py + slotH * 0.32 + pFit.size * 0.35 + li * pLH));
          });
        });

        if (showBottomBar) {
          const pillY = cardsTop + colH + 22;
          const pW = (contentW - 32) / 3;
          pillsList.forEach((pt, idx) => {
            drawFittedPill(padX + idx * (pW + 16), pillY, pW, pillBarH, theme.pillBg, theme.pillText, pt, 700, 23, 15, 14);
          });
        }
      } else if (layoutMode === 'callout-numbered-strip') {
        const showBottomBar = isStory && pillsList.length === 3;
        const pillBarH = showBottomBar ? 74 : 0;
        const gap = isStory ? 22 : 14;
        const usableH = showBottomBar ? (cardsAvailH - pillBarH - gap) : cardsAvailH;
        const calloutH = isStory ? Math.round(usableH * 0.22) : Math.round(usableH * 0.28);
        const stripH = Math.floor((usableH - calloutH - gap * 3) / 3);

        ctx.save();
        ctx.fillStyle = theme.pillBg;
        ctx.beginPath();
        ctx.roundRect(padX, cardsTop, contentW, calloutH, 18);
        ctx.fill();
        ctx.fillStyle = theme.primaryAccent;
        ctx.beginPath();
        ctx.roundRect(padX, cardsTop, 8, calloutH, [18, 0, 0, 18]);
        ctx.fill();

        const cFit = fitWrappedText(ctx, visual.callout || sublineText, contentW - 56, 3, 700, isStory ? 30 : 21, 15, 'Outfit, Inter, sans-serif');
        const cLH = Math.round(cFit.size * 1.28);
        const cyStart = cardsTop + (calloutH - (cFit.lines.length - 1) * cLH) / 2 + cFit.size * 0.34;
        ctx.fillStyle = theme.pillText;
        ctx.font = `700 ${cFit.size}px Outfit, Inter, sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        cFit.lines.forEach((ln, li) => ctx.fillText(ln, padX + 28, cyStart + li * cLH));
        ctx.restore();

        const stripItems = (visual.rows && visual.rows.length ? visual.rows : visual.items || []).slice(0, 3);
        while (stripItems.length < 3) stripItems.push({ title: `Engineering Milestone 0${stripItems.length + 1}`, sub: 'Live 1-to-1 code review & staging proof' });

        stripItems.forEach((st, idx) => {
          const sy = cardsTop + calloutH + gap + idx * (stripH + gap);
          drawCardBox(ctx, padX, sy, contentW, stripH, 16);
          const accent = theme.accents[idx % theme.accents.length];
          const numBox = isStory ? 66 : 46;
          drawPillBadge(ctx, padX + 22, sy + stripH / 2 - numBox / 2, numBox, numBox, accent, '#ffffff', `0${idx + 1}`, `800 ${isStory ? 28 : 19}px Outfit, sans-serif`, 12);
          const txtX = padX + 22 + numBox + 20;
          drawCenteredCardContent(txtX, sy, stripH, contentW - (txtX - padX) - 22, st.title || st.text || '', st.sub || '', isStory ? 32 : 22, isStory ? 24 : 16, isStory ? 25 : 17, isStory ? 19 : 14);
        });

        if (showBottomBar) {
          const pillY = cardsTop + usableH + gap;
          const pW = (contentW - 32) / 3;
          pillsList.forEach((pt, idx) => {
            drawFittedPill(padX + idx * (pW + 16), pillY, pW, pillBarH, '#ffffff', theme.primaryAccent, pt, 700, 23, 15, 14);
          });
        }
      } else if (layoutMode === 'stack-matrix-badges') {
        const badges = (visual.badges && visual.badges.length ? visual.badges : ['Production Stack', 'Git Workflows', '1-to-1 Reviews']).slice(0, 6);
        const bCols = 3;
        const bGap = 14;
        const bRows = badges.length > 3 ? 2 : 1;
        const badgeH = isStory ? 76 : 48;
        const badgesBlockH = bRows * badgeH + (bRows - 1) * bGap;
        const badgeW = (contentW - bGap * (bCols - 1)) / bCols;

        badges.forEach((bTxt, idx) => {
          const r = Math.floor(idx / bCols);
          const c = idx % bCols;
          drawFittedPill(padX + c * (badgeW + bGap), cardsTop + r * (badgeH + bGap), badgeW, badgeH, theme.pillBg, theme.pillText, bTxt, 700, isStory ? 23 : 16, 13, 12);
        });

        const remTop = cardsTop + badgesBlockH + (isStory ? 28 : 18);
        const pillBarH = isStory ? 74 : 50;
        const remH = cardsAvailH - badgesBlockH - pillBarH - (isStory ? 52 : 34);
        const rowH = Math.floor((remH - 16) / 2);
        const mItems = (visual.items && visual.items.length >= 2 ? visual.items : visual.rows || []).slice(0, 2);

        mItems.forEach((rw, idx) => {
          const ry = remTop + idx * (rowH + 16);
          drawCardBox(ctx, padX, ry, contentW, rowH, 18);
          const accent = theme.accents[idx % theme.accents.length];
          const rIconR = isStory ? 36 : 24;
          const icX = padX + 30 + rIconR;
          const icY = ry + rowH / 2;
          drawCrispIcon(ctx, rw.icon || 'code', icX, icY, rIconR, accent);
          const txtX = icX + rIconR + 20;
          drawCenteredCardContent(txtX, ry, rowH, contentW - (txtX - padX) - 22, rw.title || '', rw.sub || '', isStory ? 34 : 23, isStory ? 25 : 17, isStory ? 26 : 18, isStory ? 20 : 14);
        });

        const botY = remTop + rowH * 2 + (isStory ? 32 : 24);
        const pW = (contentW - 32) / 3;
        pillsList.forEach((pt, idx) => {
          drawFittedPill(padX + idx * (pW + 16), botY, pW, pillBarH, '#ffffff', theme.primaryAccent, pt, 700, isStory ? 23 : 17, 13, 12);
        });
      } else {
        // Layout 1 (Default): 'metric-trio-modules' — 3 Real Metric Cards + 2 Concrete Module Rows
        const showBottomBar = isStory && pillsList.length === 3;
        const pillBarH = showBottomBar ? 74 : 0;
        const gap = isStory ? 26 : 18;
        const usableH = showBottomBar ? (cardsAvailH - pillBarH - gap) : cardsAvailH;
        const topCardH = isStory ? Math.round(usableH * 0.36) : Math.round(usableH * 0.48);
        const rowH = Math.floor((usableH - topCardH - gap * 2) / 2);
        const statW = (contentW - gap * 2) / 3;
        const iconR = isStory ? 42 : (formatKey === '1200x900' ? 24 : 28);

        (visual.stats || []).slice(0, 3).forEach((st, idx) => {
          const sx = padX + idx * (statW + gap);
          const sy = cardsTop;
          drawCardBox(ctx, sx, sy, statW, topCardH, 20);
          const accent = theme.accents[idx % theme.accents.length];

          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.roundRect(sx + statW * 0.16, sy + 2, statW * 0.68, 5, 3);
          ctx.fill();

          const centerX = sx + statW / 2;
          const icY = sy + Math.round(topCardH * 0.28);
          drawCrispIcon(ctx, st.icon || 'bolt', centerX, icY, iconR, accent);

          const fitVal = fitSingleLineText(ctx, st.val, statW - 24, 800, isStory ? 54 : 40, 22, 'Outfit, Montserrat, sans-serif');
          ctx.textAlign = 'center';
          ctx.textBaseline = 'alphabetic';
          ctx.fillStyle = accent;
          ctx.fillText(fitVal.text, centerX, sy + Math.round(topCardH * 0.67));

          const fitLbl = fitSingleLineText(ctx, st.label, statW - 20, 700, isStory ? 25 : 18, 13, 'Inter, sans-serif');
          ctx.fillStyle = '#0f172a';
          ctx.fillText(fitLbl.text, centerX, sy + Math.round(topCardH * 0.87));
        });

        (visual.rows || []).slice(0, 2).forEach((rw, idx) => {
          const ry = cardsTop + topCardH + gap + idx * (rowH + gap);
          drawCardBox(ctx, padX, ry, contentW, rowH, 18);
          const accent = theme.accents[(idx + 3) % theme.accents.length];

          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.roundRect(padX + 2, ry + 14, 6, rowH - 28, 3);
          ctx.fill();

          const rIconR = isStory ? 38 : (formatKey === '1200x900' ? 23 : 26);
          const icX = padX + 36 + rIconR;
          const icY = ry + rowH / 2;
          drawCrispIcon(ctx, rw.icon || 'code', icX, icY, rIconR, accent);

          const txtX = icX + rIconR + 22;
          drawCenteredCardContent(txtX, ry, rowH, contentW - (txtX - padX) - 24, rw.title || '', rw.sub || '', isStory ? 34 : 24, isStory ? 25 : 17, isStory ? 26 : 18, isStory ? 20 : 14);
        });

        if (showBottomBar) {
          const pillY = cardsTop + usableH + gap;
          const pW = (contentW - 32) / 3;
          pillsList.forEach((pt, idx) => {
            drawFittedPill(padX + idx * (pW + 16), pillY, pW, pillBarH, theme.pillBg, theme.pillText, pt, 700, 23, 15, 14);
          });
        }
      }
    }

    // 4. Clean Bottom Footer Bar (Divider + Logo + Brand/Domain + Pill CTA)
    ctx.strokeStyle = theme.divider;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, footerY);
    ctx.lineTo(w - padX, footerY);
    ctx.stroke();

    const fLogoSize = isStory ? 56 : (isLandscapeBanner ? 40 : 48);
    const fCenterY = footerY + footerH / 2;

    if (logoImg) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(padX, fCenterY - fLogoSize / 2, fLogoSize, fLogoSize, 12);
      ctx.clip();
      ctx.drawImage(logoImg, padX, fCenterY - fLogoSize / 2, fLogoSize, fLogoSize);
      ctx.restore();
    } else {
      ctx.fillStyle = theme.primaryAccent;
      ctx.beginPath();
      ctx.arc(padX + fLogoSize / 2, fCenterY, fLogoSize / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 22px Montserrat, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('C', padX + fLogoSize / 2, fCenterY + 1);
    }

    const brandX = padX + fLogoSize + 16;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#0f172a';
    ctx.font = `800 ${isStory ? 22 : (isLandscapeBanner ? 16 : 19)}px Outfit, Montserrat, sans-serif`;
    ctx.fillText('CACTS PUNE', brandX, fCenterY - 3);
    ctx.fillStyle = theme.primaryAccent;
    ctx.font = `700 ${isStory ? 20 : (isLandscapeBanner ? 15 : 17)}px monospace`;
    ctx.fillText('cactslearn.github.io', brandX, fCenterY + (isStory ? 24 : 20));

    // Pill CTA Button
    ctx.font = `800 ${isStory ? 20 : (isLandscapeBanner ? 14 : 16)}px Montserrat, sans-serif`;
    const ctaW = ctx.measureText(ctaText).width + (isStory ? 56 : 44);
    const ctaH = isStory ? 60 : (isLandscapeBanner ? 44 : 50);
    const ctaX = w - padX - ctaW;
    const ctaY = fCenterY - ctaH / 2;

    ctx.fillStyle = theme.ctaBg;
    ctx.beginPath();
    ctx.roundRect(ctaX, ctaY, ctaW, ctaH, ctaH / 2);
    ctx.fill();

    ctx.fillStyle = theme.ctaText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ctaText, ctaX + ctaW / 2, fCenterY + 1);

    return new Promise((resolve) => {
      canvas.toBlob(blob => resolve(blob), 'image/png');
    });
  }

  /* ==========================================================================
     MODULE D: Calm Light Editorial Modal UI Controller
     ========================================================================== */
  function mountModalUI() {
    if (document.getElementById('cactsSocialModal')) return;

    const modalHtml = `
      <div class="social-modal-overlay" id="cactsSocialModal">
        <div class="social-modal-container">
          <div class="social-modal-header">
            <div class="social-modal-header-left">
              <h3 class="social-modal-title">Create Social Post</h3>
              <span class="social-recognition-badge" id="socialRecBadge">1-to-1 Lab</span>
            </div>
            <button class="social-modal-close" id="socialModalClose" aria-label="Close">&times;</button>
          </div>

          <div class="social-modal-body">
            <div class="social-platforms-bar" id="socialPlatformsBar"></div>

            <div class="social-main-grid">
              <div class="social-canvas-panel">
                <div class="social-step-header">
                  <div class="social-format-tabs" id="socialFormatTabs">
                    <button class="social-format-tab active" data-format="1080x1080">1080×1080</button>
                    <button class="social-format-tab" data-format="1200x630">1200×630</button>
                    <button class="social-format-tab" data-format="1080x1920">1080×1920</button>
                    <button class="social-format-tab" data-format="1200x900">1200×900</button>
                  </div>
                  <button class="social-shuffle-btn" id="socialShuffleBtn" title="Switch light background geometry, palette & card layout (keeps post text unchanged)">
                    ↻ Switch Visual Style
                  </button>
                </div>

                <div class="social-preview-container light-feed" id="socialPreviewBox">
                  <img id="socialCanvasImg" class="social-preview-canvas" alt="Generated CACTS Social Card" />
                </div>

                <div class="social-media-controls">
                  <span class="social-theme-chip" id="socialThemeLabel">Theme: Warm Cream</span>
                  <div class="social-download-group">
                    <button class="social-btn-small social-btn-copy-img" id="socialCopyImgBtn">Copy Image</button>
                    <button class="social-btn-small social-btn-download" id="socialDownloadImgBtn">Download PNG</button>
                  </div>
                </div>
              </div>

              <div class="social-execution-panel">
                <div class="social-caption-box">
                  <div class="social-caption-header">
                    <span class="social-caption-label">Post Copy (Question + Value + Link + Tags)</span>
                    <span class="social-char-counter" id="socialCharCounter">0 / 280</span>
                  </div>

                  <textarea class="social-caption-textarea" id="socialCaptionText" spellcheck="true"></textarea>

                  <div class="social-caption-actions-bar">
                    <button class="social-btn-small social-btn-copy-full" id="socialCopyTextBtn">Copy Full Post</button>
                    <button class="social-btn-small social-btn-copy-text" id="socialCopyTextOnlyBtn">Copy Without Tags</button>
                    <button class="social-btn-small social-btn-copy-tags" id="socialCopyTagsBtn">Copy Tags</button>
                  </div>

                  <div class="social-hashtag-box">
                    <span class="social-hashtag-title" id="socialHashtagTitle">Suggested Tags:</span>
                    <div class="social-hashtag-pills" id="socialHashtagPills"></div>
                  </div>
                </div>

                <button class="social-primary-action-btn" id="socialPrimaryActionBtn">
                  Copy Post &amp; Share
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
    attachModalEvents();
  }

  function syncCanvasFromTextarea() {
    const captionArea = document.getElementById('socialCaptionText');
    if (!captionArea || !currentMetadata) return;
    const paragraphs = captionArea.value
      .split(/\n\s*\n/)
      .map(p => p.trim())
      .filter(p => p.length > 0 && !p.startsWith('http://') && !p.startsWith('https://') && !p.startsWith('#'));

    if (paragraphs.length >= 1) {
      currentMetadata.userEditedHeadline = truncateText(paragraphs[0], 64);
    }
    if (paragraphs.length >= 2) {
      currentMetadata.userEditedSubline = truncateText(paragraphs[1], 98);
    }
  }

  function attachModalEvents() {
    const modal = document.getElementById('cactsSocialModal');
    const closeBtn = document.getElementById('socialModalClose');
    const formatTabs = document.getElementById('socialFormatTabs');
    const shuffleBtn = document.getElementById('socialShuffleBtn');
    const downloadBtn = document.getElementById('socialDownloadImgBtn');
    const copyImgBtn = document.getElementById('socialCopyImgBtn');
    const copyTextOnlyBtn = document.getElementById('socialCopyTextOnlyBtn');
    const copyTextBtn = document.getElementById('socialCopyTextBtn');
    const copyTagsBtn = document.getElementById('socialCopyTagsBtn');
    const captionArea = document.getElementById('socialCaptionText');
    const primaryBtn = document.getElementById('socialPrimaryActionBtn');

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

    formatTabs.addEventListener('click', async e => {
      const tab = e.target.closest('.social-format-tab');
      if (!tab) return;
      formatTabs.querySelectorAll('.social-format-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeFormat = tab.dataset.format;
      await refreshCanvasPreview();
    });

    shuffleBtn.addEventListener('click', async () => {
      if (!currentMetadata) return;
      currentMetadata.userEditedHeadline = '';
      currentMetadata.userEditedSubline = '';
      currentMetadata.forcedThemeIdx = undefined;
      currentMetadata.forcedBgStyleIdx = undefined;
      visualShuffleCount += 1;
      pickNextStyle();
      currentMetadata.cardVisual = buildDynamicVisualFromFacts(currentMetadata, visualShuffleCount + activeThemeIdx + activeBgStyleIdx);
      currentMetadata.cardHeadline = currentMetadata.cardVisual.headline;
      currentMetadata.cardSubline = currentMetadata.cardVisual.subline;
      await refreshCanvasPreview();
    });

    downloadBtn.addEventListener('click', () => {
      if (!currentBlob) return;
      const link = document.createElement('a');
      link.download = `cacts-post-${activeFormat}-${Date.now()}.png`;
      link.href = currentObjectUrl;
      link.click();
      showToast('Downloaded PNG card!');
    });

    copyImgBtn.addEventListener('click', async () => {
      if (!currentBlob) return;
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': currentBlob })]);
        showToast('Card image copied to clipboard!');
      } catch (e) {
        showToast('Clipboard image copy unavailable here — use Download PNG.');
      }
    });

    copyTextOnlyBtn.addEventListener('click', async () => {
      const cleanLines = captionArea.value.split('\n')
        .map(line => line.split(/\s+/).filter(w => !w.startsWith('#')).join(' ').trim())
        .filter((l, idx, arr) => l.length > 0 || (idx > 0 && arr[idx - 1].length > 0));
      try {
        await navigator.clipboard.writeText(cleanLines.join('\n').replace(/\n{3,}/g, '\n\n').trim());
        showToast('Post text & URL copied (without hashtags)!');
      } catch (e) {
        showToast('Failed to copy text.');
      }
    });

    copyTextBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(captionArea.value.trim());
        showToast('Full post copied to clipboard!');
      } catch (e) {
        showToast('Failed to copy post.');
      }
    });

    copyTagsBtn.addEventListener('click', async () => {
      if (NO_HASHTAG_PLATFORMS.includes(activePlatformId)) {
        showToast('Hashtags are hidden for this platform.');
        return;
      }
      const tags = Array.from(document.querySelectorAll('#socialHashtagPills .social-hashtag-pill'))
        .map(p => p.innerText.trim()).join(' ');
      try {
        await navigator.clipboard.writeText(tags);
        showToast('Hashtags copied!');
      } catch (e) {
        showToast('Failed to copy hashtags.');
      }
    });

    captionArea.addEventListener('input', () => {
      updateCharCounter();
      syncCanvasFromTextarea();
      clearTimeout(captionDebounceTimer);
      captionDebounceTimer = setTimeout(async () => {
        await refreshCanvasPreview();
      }, 260);
    });

    primaryBtn.addEventListener('click', async () => {
      const platforms = getPlatformSuitability(currentMetadata);
      const selected = platforms.find(p => p.id === activePlatformId) || platforms[0];
      if (selected) await handlePlatformAction(selected);
    });
  }

  function updateCharCounter() {
    const area = document.getElementById('socialCaptionText');
    const counter = document.getElementById('socialCharCounter');
    if (!area || !counter) return;

    const maxLen = activePlatformId === 'twitter-tweet' ? 280 : 300;
    const totalLen = area.value.trim().length;
    counter.innerText = `${totalLen} / ${maxLen}`;
    counter.className = 'social-char-counter';
    if (totalLen > maxLen) counter.classList.add('danger');
    else if (totalLen > maxLen - 25) counter.classList.add('warning');
  }

  async function openModalForUrl(targetUrl = window.location.href, pageItemData = null) {
    mountModalUI();
    visualShuffleCount = 0;
    const forceVisual = (pageItemData && (pageItemData.card_visual || pageItemData.default_visual)) || null;
    const seedHint = (pageItemData && typeof pageItemData.gridIndex === 'number') ? pageItemData.gridIndex : null;
    pickNextStyle(seedHint, forceVisual);
    activeHookVariant = (pageItemData && (pageItemData.post_text || pageItemData.default_post))
      ? 0
      : (seedHint !== null ? seedHint : Math.floor(Math.random() * 3));

    currentMetadata = extractPageMetadata(document, targetUrl, pageItemData);

    const badge = document.getElementById('socialRecBadge');
    badge.innerText = (pageItemData && pageItemData.date_label)
      ? `${pageItemData.date_label} • ${pageItemData.angle_label || currentMetadata.badgeTitle}`
      : currentMetadata.badgeTitle;

    const captionArea = document.getElementById('socialCaptionText');
    captionArea.value = currentMetadata.ldCaption;

    renderPlatformSelectorBar(currentMetadata);
    const platforms = getPlatformSuitability(currentMetadata);
    if (platforms[0]) {
      await selectPlatform(platforms[0].id);
    }

    document.getElementById('cactsSocialModal').classList.add('active');
  }

  async function renderSlotCardBlob(pageOrSlotData, formatKey = '1080x1080') {
    const tempMeta = extractPageMetadata(document, pageOrSlotData.url, pageOrSlotData);
    const forceVis = pageOrSlotData.card_visual || pageOrSlotData.default_visual || null;
    if (forceVis) {
      if (typeof forceVis.theme_idx === 'number') tempMeta.forcedThemeIdx = forceVis.theme_idx;
      if (typeof forceVis.bg_style_idx === 'number') tempMeta.forcedBgStyleIdx = forceVis.bg_style_idx;
      tempMeta.cardVisual = forceVis;
    }
    const blob = await renderBrandedCanvas(tempMeta, formatKey);
    const th = LIGHT_EDITORIAL_THEMES[Math.abs(tempMeta.forcedThemeIdx || 0) % LIGHT_EDITORIAL_THEMES.length];
    const bg = LIGHT_BG_STYLES[Math.abs(tempMeta.forcedBgStyleIdx || 0) % LIGHT_BG_STYLES.length];
    return {
      blob,
      themeLabel: `${th.name} • ${bg.label}`,
      layoutMode: (tempMeta.cardVisual && tempMeta.cardVisual.layout_mode) || 'metric-trio-modules'
    };
  }

  function renderPlatformSelectorBar(meta) {
    const bar = document.getElementById('socialPlatformsBar');
    const platforms = getPlatformSuitability(meta);

    bar.innerHTML = platforms.map(p => `
      <div class="social-platform-pill ${p.id === activePlatformId ? 'selected' : ''}" data-id="${p.id}">
        <div class="social-pill-icon" style="background: ${p.color}; color: #ffffff;">${p.icon}</div>
        <div class="social-pill-details">
          <div class="social-pill-name">${p.name}</div>
          <div class="social-pill-format">${p.formatTag}</div>
        </div>
      </div>
    `).join('');

    bar.querySelectorAll('.social-platform-pill').forEach(pill => {
      pill.addEventListener('click', async e => {
        await selectPlatform(e.currentTarget.dataset.id);
      });
    });
  }

  async function selectPlatform(platformId) {
    const platforms = getPlatformSuitability(currentMetadata);
    const platform = platforms.find(p => p.id === platformId) || platforms[0];
    if (!platform) return;

    activePlatformId = platform.id;
    document.querySelectorAll('.social-platform-pill').forEach(pill => {
      pill.classList.toggle('selected', pill.dataset.id === activePlatformId);
    });

    activeFormat = PLATFORM_FORMATS[activePlatformId] || '1080x1080';
    document.querySelectorAll('.social-format-tab').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.format === activeFormat);
    });

    renderTailoredHashtags(activePlatformId);

    const primaryBtn = document.getElementById('socialPrimaryActionBtn');
    if (primaryBtn) primaryBtn.innerText = platform.actionLabel;

    updateCharCounter();
    await refreshCanvasPreview();
  }

  function renderTailoredHashtags(platformId) {
    const pillsContainer = document.getElementById('socialHashtagPills');
    const titleElem = document.getElementById('socialHashtagTitle');
    const copyTagsBtn = document.getElementById('socialCopyTagsBtn');

    if (NO_HASHTAG_PLATFORMS.includes(platformId)) {
      if (titleElem) titleElem.innerText = 'Tag Status:';
      if (pillsContainer) {
        pillsContainer.innerHTML = '<span style="font-size: 0.78rem; color: #64748b;">Tags optional/omitted for WhatsApp, Google Business &amp; Reddit.</span>';
      }
      if (copyTagsBtn) copyTagsBtn.style.opacity = '0.5';
      return;
    }

    if (titleElem) titleElem.innerText = 'Hashtags (Click to append):';
    if (copyTagsBtn) copyTagsBtn.style.opacity = '1';

    const tailoredTags = getTailoredPageHashtags(currentMetadata);
    const captionArea = document.getElementById('socialCaptionText');
    pillsContainer.innerHTML = tailoredTags.map(h => `<button class="social-hashtag-pill">${h}</button>`).join('');

    pillsContainer.querySelectorAll('.social-hashtag-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        if (!captionArea.value.includes(pill.innerText)) {
          captionArea.value = captionArea.value.trim() + (captionArea.value.includes('#') ? ' ' : '\n\n') + pill.innerText;
          updateCharCounter();
        }
      });
    });
  }

  async function refreshCanvasPreview() {
    if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl);
    currentBlob = await renderBrandedCanvas(currentMetadata, activeFormat);
    currentObjectUrl = URL.createObjectURL(currentBlob);

    const imgElem = document.getElementById('socialCanvasImg');
    if (imgElem) imgElem.src = currentObjectUrl;

    const themeLabel = document.getElementById('socialThemeLabel');
    if (themeLabel) {
      const th = LIGHT_EDITORIAL_THEMES[activeThemeIdx % LIGHT_EDITORIAL_THEMES.length];
      const bg = LIGHT_BG_STYLES[activeBgStyleIdx % LIGHT_BG_STYLES.length];
      themeLabel.innerText = `${th.name} • ${bg.label}`;
    }
  }

  async function handlePlatformAction(platform) {
    const captionArea = document.getElementById('socialCaptionText');
    let captionText = captionArea ? captionArea.value.trim() : '';

    if (NO_HASHTAG_PLATFORMS.includes(platform.id)) {
      captionText = captionText.split('\n')
        .map(line => line.split(/\s+/).filter(w => !w.startsWith('#')).join(' ').trim())
        .filter((l, i, a) => l.length > 0 || (i > 0 && a[i - 1].length > 0))
        .join('\n').replace(/\n{3,}/g, '\n\n').trim();
    }

    let textCopied = false;
    try {
      await navigator.clipboard.writeText(captionText);
      textCopied = true;
    } catch (e) {}

    let imgCopied = false;
    if (currentBlob && navigator.clipboard && navigator.clipboard.write) {
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': currentBlob })]);
        imgCopied = true;
      } catch (e) {}
    }

    if (platform.actionType === 'native-share' && navigator.share && currentBlob) {
      try {
        const file = new File([currentBlob], 'cacts-post.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: currentMetadata.title, text: captionText, files: [file] });
        } else {
          await navigator.share({ title: currentMetadata.title, text: captionText, url: currentMetadata.url });
        }
        recordShareHistory(currentMetadata.url);
        return;
      } catch (e) {
        showToast('Share sheet closed.');
        return;
      }
    }

    let targetIntentUrl = platform.intentUrl;
    if (platform.id === 'twitter-tweet') {
      targetIntentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(captionText)}`;
    } else if (platform.id === 'bluesky-post') {
      targetIntentUrl = `https://bsky.app/intent/compose?text=${encodeURIComponent(captionText)}`;
    } else if (platform.id === 'whatsapp-chat') {
      targetIntentUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(captionText)}`;
    }

    if (targetIntentUrl) window.open(targetIntentUrl, '_blank');
    recordShareHistory(currentMetadata.url);

    if (textCopied && imgCopied) {
      showToast(`Post & card image copied! Paste directly into ${platform.name}.`);
    } else if (textCopied) {
      showToast(`Post copied! Opening ${platform.name}...`);
    }
  }

  function recordShareHistory(url) {
    try {
      const history = JSON.parse(localStorage.getItem('cacts_share_history') || '[]');
      if (!history.includes(url)) {
        history.push(url);
        localStorage.setItem('cacts_share_history', JSON.stringify(history));
      }
    } catch (e) {}
  }

  function closeModal() {
    const modal = document.getElementById('cactsSocialModal');
    if (modal) modal.classList.remove('active');
    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
      currentObjectUrl = null;
    }
  }

  function showToast(msg, duration = 3500) {
    let toast = document.getElementById('cactsSocialToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'cactsSocialToast';
      toast.className = 'social-toast';
      document.body.appendChild(toast);
    }
    toast.innerText = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), duration);
  }

  function getQuestionPreview(item, variantIdx = 0) {
    const tempMeta = extractPageMetadata(document, item.url, item);
    return buildQuestionHookAndValue(tempMeta, variantIdx);
  }

  return {
    openModalForUrl: openModalForUrl,
    extractPageMetadata: extractPageMetadata,
    renderBrandedCanvas: renderBrandedCanvas,
    renderSlotCardBlob: renderSlotCardBlob,
    ensureFullAbsoluteUrl: ensureFullAbsoluteUrl,
    getTailoredPageHashtags: getTailoredPageHashtags,
    composeSharingCaption: composeSharingCaption,
    getQuestionPreview: getQuestionPreview
  };
})();
