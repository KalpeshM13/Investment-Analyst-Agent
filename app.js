(() => {
  'use strict';

  const WXO_ALLOWED_ORIGIN = 'https://au-syd.watson-orchestrate.cloud.ibm.com';
  const WXO_LOADER_PATH = '/wxochat/wxoLoader.js?embed=true';
  const WXO_LOAD_TIMEOUT_MS = 9000;
  const RETRY_COOLDOWN_MS = 3000;
  const MAX_TICKER_LENGTH = 50;

  // Public client-side embed configuration required by IBM watsonx Orchestrate.
  // Do NOT store secrets or API keys here. For sensitive or personalized workflows,
  // enable RS256 JWT authentication in watsonx Orchestrate backed by a server.
  const WXO_CONFIG = {
    orchestrationID: '7190342aeba54df1b49d4dfccc03bfbf_83292fbb-0b4c-4231-985d-a8733fbe187e',
    hostURL: WXO_ALLOWED_ORIGIN,
    rootElementID: 'root',
    deploymentPlatform: 'ibmcloud',
    crn: 'crn:v1:bluemix:public:watsonx-orchestrate:au-syd:a/7190342aeba54df1b49d4dfccc03bfbf:83292fbb-0b4c-4231-985d-a8733fbe187e::',
    chatOptions: {
      agentId: '67660983-e2a4-4502-bdc8-5216683276e4',
    },
  };

  window.wxOConfiguration = WXO_CONFIG;

  let agentState = 'loading';
  let loadTimer = null;
  let retryCooldownTimer = null;
  let isRetryCoolingDown = false;
  let toastTimer = null;

  function buildValidatedLoaderUrl(hostUrl) {
    const url = new URL(WXO_LOADER_PATH, hostUrl);
    if (url.protocol !== 'https:' || url.origin !== WXO_ALLOWED_ORIGIN) {
      throw new Error('Blocked untrusted assistant script origin.');
    }
    return url.toString();
  }

  function getSavedTheme() {
    try {
      const value = window.localStorage.getItem('theme');
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }

  function saveTheme(theme) {
    if (theme !== 'light' && theme !== 'dark') return;
    try {
      window.localStorage.setItem('theme', theme);
    } catch {
      // Ignore storage errors in restricted contexts (e.g., private mode).
    }
  }

  function setRetryButtonDisabled(disabled) {
    const retryBtn = document.getElementById('retry-agent-btn');
    if (retryBtn instanceof HTMLButtonElement) {
      retryBtn.disabled = disabled;
    }
  }

  function setAgentState(state, message) {
    agentState = state;
    const statusEl = document.getElementById('agent-status');
    const statusText = document.getElementById('agent-status-text');
    const noticeEl = document.getElementById('agent-notice');

    if (statusEl) {
      statusEl.setAttribute('data-state', state);
    }
    if (statusText && message) {
      statusText.textContent = message;
    }
    if (noticeEl) {
      if (state === 'blocked') {
        noticeEl.hidden = false;
      } else if (state === 'ready') {
        noticeEl.hidden = true;
      }
    }

    if (state !== 'loading' && !isRetryCoolingDown) {
      setRetryButtonDisabled(false);
    }
  }

  function startRetryCooldown() {
    isRetryCoolingDown = true;
    setRetryButtonDisabled(true);
    if (retryCooldownTimer) {
      clearTimeout(retryCooldownTimer);
    }
    retryCooldownTimer = setTimeout(() => {
      isRetryCoolingDown = false;
      if (agentState !== 'loading') {
        setRetryButtonDisabled(false);
      }
    }, RETRY_COOLDOWN_MS);
  }

  function loadWxoAgent(isRetry) {
    if (isRetry && (agentState === 'loading' || isRetryCoolingDown)) {
      return;
    }

    if (loadTimer) {
      clearTimeout(loadTimer);
    }

    const existing = document.getElementById('wxo-loader-script');
    if (existing) {
      existing.remove();
    }

    let loaderUrl;
    try {
      loaderUrl = buildValidatedLoaderUrl(WXO_ALLOWED_ORIGIN);
    } catch {
      setAgentState('blocked', 'Assistant script URL failed security validation.');
      return;
    }

    if (isRetry) {
      startRetryCooldown();
    }

    setAgentState(
      'loading',
      isRetry ? 'Retrying connection to assistant…' : 'Connecting to Investment Analyst AI…'
    );

    const script = document.createElement('script');
    script.id = 'wxo-loader-script';
    script.src = loaderUrl;
    script.async = true;
    script.referrerPolicy = 'no-referrer';

    script.addEventListener('load', () => {
      if (loadTimer) {
        clearTimeout(loadTimer);
      }
      try {
        if (typeof window.wxoLoader !== 'undefined' && typeof window.wxoLoader.init === 'function') {
          window.wxoLoader.init();
          setAgentState('ready', 'Assistant widget ready (bottom-right)');
        } else {
          setAgentState('blocked', 'Assistant script loaded unexpectedly — try reloading.');
        }
      } catch {
        setAgentState('blocked', 'Assistant widget could not initialize.');
      }
    });

    script.addEventListener('error', () => {
      if (loadTimer) {
        clearTimeout(loadTimer);
      }
      setAgentState('blocked', 'Assistant widget blocked or unreachable');
    });

    loadTimer = setTimeout(() => {
      if (agentState === 'loading') {
        setAgentState('blocked', 'Assistant widget is taking longer than expected');
      }
    }, WXO_LOAD_TIMEOUT_MS);

    document.head.appendChild(script);
  }

  // On-scroll fade-in animations
  const fadeElements = document.querySelectorAll('.fade');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('show');
          }
        });
      },
      { threshold: 0.15 }
    );
    fadeElements.forEach((el) => observer.observe(el));
  } else {
    fadeElements.forEach((el) => el.classList.add('show'));
  }

  // Theme toggle and system preference listener
  const themeToggleBtn = document.getElementById('theme-toggle');
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      document.body.classList.toggle('light-theme');
      saveTheme(document.body.classList.contains('light-theme') ? 'light' : 'dark');
    });
  }

  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
      if (!getSavedTheme()) {
        document.body.classList.toggle('light-theme', e.matches);
      }
    });
  }

  // Quick-Start Prompts
  const PROMPT_TEMPLATES = Object.freeze([
    Object.freeze({
      category: 'company',
      tag: 'Company Analysis',
      title: 'Fundamental Deep-Dive',
      template:
        'Give me a structured fundamental analysis of {COMPANY} covering business model, revenue streams, competitive moat, and growth drivers.',
    }),
    Object.freeze({
      category: 'company',
      tag: 'Company Analysis',
      title: 'Competitive Positioning',
      template:
        'Compare {COMPANY} against its top 3 industry competitors across market share, margins, pricing power, and strategic risks.',
    }),
    Object.freeze({
      category: 'financials',
      tag: 'Financial Statements',
      title: '3-Year Statement Audit',
      template:
        "Review {COMPANY}'s income statement, balance sheet, and cash flow trends over the past 3 years. Highlight key margin, liquidity, and debt shifts.",
    }),
    Object.freeze({
      category: 'valuation',
      tag: 'Valuation',
      title: 'DCF Fair Value Framework',
      template:
        'Outline a DCF valuation framework for {COMPANY} with explicit bull, base, and bear assumptions for revenue growth, operating margins, and discount rate.',
    }),
    Object.freeze({
      category: 'valuation',
      tag: 'Valuation',
      title: 'Peer Multiples Check',
      template:
        "Evaluate {COMPANY}'s current valuation multiples versus its historical average and sector peers, and note what expectations are priced in.",
    }),
    Object.freeze({
      category: 'portfolio',
      tag: 'Portfolio Review',
      title: 'Diversification & Exposure',
      template:
        'Assess a sample portfolio holding {COMPANY} alongside broad tech and S&P 500 exposure. Identify concentration, sector, and beta risks.',
    }),
    Object.freeze({
      category: 'risk',
      tag: 'Risk Assessment',
      title: 'Bull vs. Bear Risk Matrix',
      template:
        'Build a balanced bull case and bear case for {COMPANY}, separating verified facts from assumptions and listing top execution and macro risks.',
    }),
    Object.freeze({
      category: 'risk',
      tag: 'News & Sentiment',
      title: 'Earnings Signal vs. Noise',
      template:
        "Summarize the key takeaways from {COMPANY}'s most recent earnings and guidance, distinguishing durable financial signals from short-term market noise.",
    }),
  ]);

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 3400);
  }

  function fallbackCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    try {
      area.select();
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      area.remove();
    }
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard
        .writeText(text)
        .then(() => true)
        .catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function sanitizeTicker(raw) {
    return raw
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .replace(/[^A-Za-z0-9 .,&'()-]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, MAX_TICKER_LENGTH);
  }

  function resolveCompanyName() {
    const input = document.getElementById('ticker-input');
    if (!(input instanceof HTMLInputElement)) {
      return '[Company / Ticker]';
    }
    const sanitized = sanitizeTicker(input.value);
    return sanitized || '[Company / Ticker]';
  }

  function renderPrompts() {
    const grid = document.getElementById('prompts-grid');
    if (!grid) return;

    const company = resolveCompanyName();
    const activePill = document.querySelector('.filter-pill.active');
    const activeFilter = activePill instanceof HTMLElement ? activePill.dataset.filter : 'all';

    grid.replaceChildren();

    PROMPT_TEMPLATES.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'prompt-card';
      card.dataset.category = item.category;
      card.hidden = activeFilter !== 'all' && item.category !== activeFilter;

      const promptBody = item.template.replaceAll('{COMPANY}', company);

      const meta = document.createElement('div');
      meta.className = 'prompt-meta';
      const tag = document.createElement('span');
      tag.className = 'prompt-tag';
      tag.textContent = item.tag;
      meta.appendChild(tag);

      const title = document.createElement('h3');
      title.textContent = item.title;

      const text = document.createElement('p');
      text.className = 'prompt-text';
      text.textContent = promptBody;

      const actions = document.createElement('div');
      actions.className = 'prompt-actions';

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'prompt-btn';
      copyBtn.textContent = 'Copy Prompt';
      copyBtn.addEventListener('click', () => {
        copyText(promptBody).then((ok) => {
          if (!ok) {
            showToast('Could not copy automatically—select the prompt text manually.');
            return;
          }
          copyBtn.textContent = 'Copied!';
          copyBtn.classList.add('copied');
          showToast('Prompt copied! Paste it into the chat assistant.');
          setTimeout(() => {
            copyBtn.textContent = 'Copy Prompt';
            copyBtn.classList.remove('copied');
          }, 1800);
        });
      });

      const askBtn = document.createElement('button');
      askBtn.type = 'button';
      askBtn.className = 'prompt-btn primary-action';
      askBtn.textContent = 'Copy & Launch';
      askBtn.addEventListener('click', () => {
        copyText(promptBody).then((ok) => {
          openOrFocusAgent(ok ? 'Prompt copied! ' : 'Copy failed—paste manually. ');
        });
      });

      actions.appendChild(copyBtn);
      actions.appendChild(askBtn);

      card.appendChild(meta);
      card.appendChild(title);
      card.appendChild(text);
      card.appendChild(actions);

      grid.appendChild(card);
    });
  }

  function openOrFocusAgent(prefix) {
    const msgPrefix = prefix || '';
    const root = document.getElementById('root');
    const launcher = root
      ? root.querySelector(
          'button[aria-label*="chat" i], button[aria-label*="assistant" i], button[aria-label*="open" i], button'
        )
      : null;

    if (launcher instanceof HTMLElement && typeof launcher.click === 'function') {
      launcher.click();
      showToast(`${msgPrefix}Opening Investment Analyst AI chat.`);
      return;
    }

    if (agentState === 'blocked') {
      const noticeEl = document.getElementById('agent-notice');
      if (noticeEl) {
        noticeEl.hidden = false;
        noticeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      showToast(`${msgPrefix}Chat widget is blocked or unreachable—check the notice above.`);
      return;
    }

    if (agentState === 'ready') {
      showToast(`${msgPrefix}Click the chat icon in the bottom-right corner to start.`);
      return;
    }

    showToast(`${msgPrefix}Assistant is still connecting—try again in a moment.`);
  }

  document.querySelectorAll('.filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.filter-pill').forEach((p) => {
        p.classList.remove('active');
        p.setAttribute('aria-selected', 'false');
      });
      pill.classList.add('active');
      pill.setAttribute('aria-selected', 'true');
      renderPrompts();
    });
  });

  const tickerInput = document.getElementById('ticker-input');
  if (tickerInput instanceof HTMLInputElement) {
    tickerInput.addEventListener('input', () => {
      const sanitized = sanitizeTicker(tickerInput.value);
      if (tickerInput.value !== sanitized && tickerInput.value.trim() !== sanitized) {
        tickerInput.value = sanitized;
      }
      renderPrompts();
    });
  }

  const launchBtn = document.getElementById('launch-agent');
  if (launchBtn) {
    launchBtn.addEventListener('click', () => openOrFocusAgent(''));
  }

  const retryBtn = document.getElementById('retry-agent-btn');
  if (retryBtn) {
    retryBtn.addEventListener('click', () => loadWxoAgent(true));
  }

  const dismissBtn = document.getElementById('dismiss-notice-btn');
  if (dismissBtn) {
    dismissBtn.addEventListener('click', () => {
      const noticeEl = document.getElementById('agent-notice');
      if (noticeEl) {
        noticeEl.hidden = true;
      }
    });
  }

  renderPrompts();

  setTimeout(() => {
    loadWxoAgent(false);
  }, 0);
})();
