/**
 * Card Deck Theme — Interactive Card System
 *
 * Core interactions:
 * - Personal card fan-out → settle
 * - Nav deck: top (desktop deck) → bottom (hand) on scroll
 * - Article card scroll reveal
 * - Card draw animation (click → fly to center → navigate)
 * - Page reveal (new page load from card draw)
 * - Return animation (back navigation)
 * - Home shuffle
 */

(function () {
  'use strict';

  // ── Config ────────────────────────────────────────────
  var CFG = window.THEME_CONFIG || {};
  function cfg(path, fallback) {
    var keys = path.split('.');
    var v = CFG;
    for (var i = 0; i < keys.length; i++) {
      if (v == null) return fallback;
      v = v[keys[i]];
    }
    return v != null ? v : fallback;
  }

  // ── DOM refs ──────────────────────────────────────────
  const navTop = document.getElementById('nav-deck-top');
  const navBottom = document.getElementById('nav-deck-bottom');
  const personalDeck = document.getElementById('personal-deck-section');
  const mainContent = document.getElementById('main-content');
  const isHome = !!personalDeck;

  // ── Shared score helpers (used by chip flip + personal card flip) ──
  function getScore() {
    var el = document.getElementById('chip-score-value');
    return el ? parseInt(el.textContent, 10) || 0 : 0;
  }

  function setScore(val) {
    var el = document.getElementById('chip-score-value');
    if (el) {
      el.textContent = val;
      el.classList.remove('chip-score__value--bump');
      void el.offsetWidth;
      el.classList.add('chip-score__value--bump');
    }
  }

  function addScore(pts) {
    setScore(getScore() + pts);
  }

  // ── State ─────────────────────────────────────────────
  let navVisible = true;
  let personalCardsSettled = false;

  // ── Personal Cards Fan-Out ────────────────────────────
  function setupPersonalCards() {
    if (!personalDeck) return;

    var cards = personalDeck.querySelectorAll('.personal-card');
    var cardsContainer = personalDeck.querySelector('.personal-deck__cards');

    if (!cards.length) return;

    // Let fan-out animation complete and STAY in fan position
    // (no settled grid — cards remain fanned out permanently)
    var totalAnimationTime = (cards.length - 1) * 100 + 800; // delay + duration
    setTimeout(function () {
      personalCardsSettled = true;

      // Animate divider in
      var divider = personalDeck.querySelector('.personal-deck__divider');
      if (divider) {
        divider.style.animation = 'fadeIn 0.6s ease forwards';
      }
    }, totalAnimationTime + 200);
  }

  // ── Nav Deck: Top → Bottom Transition ─────────────────
  function setupNavScroll() {
    if (!navBottom) return;

    // On non-home pages: keep top nav, hide bottom nav (no hand position)
    if (!isHome) {
      navBottom.style.display = 'none';
      return;
    }

    // Homepage: staged reveal based on scroll
    var homePage = document.getElementById('home-page');
    var articlesStage = homePage ? homePage.querySelector('.home-stage--articles') : null;
    var scrollHost = homePage && document.body.classList.contains('home-locked') ? homePage : window;
    var ticking = false;

    function updateNavVisibility() {
      var homeScroll = homePage ? homePage.scrollTop : 0;
      var windowHeight = window.innerHeight;

      if (homeScroll > windowHeight * 0.6) {
        // At stage 2: bottom nav, top hidden
        if (navTop) navTop.classList.add('nav-deck--hidden');
        navBottom.classList.add('nav-deck--visible');
      } else {
        // At stage 1: top nav, bottom hidden
        if (navTop) navTop.classList.remove('nav-deck--hidden');
        navBottom.classList.remove('nav-deck--visible');
      }

      ticking = false;
    }

    scrollHost.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(updateNavVisibility);
        ticking = true;
      }
    }, { passive: true });

    // Also listen on article stage internal scroll
    if (articlesStage) {
      articlesStage.addEventListener('scroll', function () {
        if (!ticking) {
          requestAnimationFrame(updateNavVisibility);
          ticking = true;
        }
      }, { passive: true });
    }

    updateNavVisibility();
  }

  // Mark active nav item on both top and bottom
  function syncActiveNav() {
    var currentPath = window.location.pathname;
    if (currentPath !== '/') currentPath = currentPath.replace(/\/$/, '');

    var isPagination = /^\/page\/\d+$/.test(currentPath);
    var isRoot = currentPath === '/';

    // Detect current stage from scroll position (source of truth)
    var homePage = document.getElementById('home-page');
    var atStage2 = homePage && homePage.scrollTop > window.innerHeight * 0.3;

    var allNavLinks = document.querySelectorAll('.nav-card__link');
    allNavLinks.forEach(function (link) {
      var href = link.getAttribute('href');
      var navVal = link.getAttribute('data-nav');
      var card = link.closest('.nav-card');
      if (!card) return;

      var match;
      var onHome = isRoot || isPagination;
      if (navVal === '首页') {
        // 首页 card active at stage 1
        match = onHome && !atStage2;
      } else if (navVal === '文章') {
        // 文章 card active at stage 2 (scroll position decides)
        match = onHome && atStage2;
      } else if (href === '/' && onHome) {
        // Other home links (e.g. logo)
        match = true;
      } else if (href === currentPath) {
        match = true;
      } else if (href !== '/' && currentPath.indexOf(href) === 0) {
        match = true;
      } else {
        match = false;
      }

      if (match) {
        card.classList.add('nav-card--active');
      } else {
        card.classList.remove('nav-card--active');
      }
    });

    // On homepage: bottom nav's 首页 should NOT be picked up unless at stage 1
    // 文章 should be picked up at stage 2 — handled by the link matching above
    if (isHome && navBottom && !atStage2) {
      var btmHome = navBottom.querySelector('.nav-card__link[data-nav="首页"]');
      if (btmHome) {
        var btmHomeCard = btmHome.closest('.nav-card');
        if (btmHomeCard) btmHomeCard.classList.remove('nav-card--active');
      }
    }
  }

  // ── Scroll Reveal ─────────────────────────────────────
  function setupScrollReveal() {
    if (!('IntersectionObserver' in window)) return;

    var revealables = document.querySelectorAll(
      '.article-card, .archive-year, .category-item, .tag-cloud-item'
    );

    if (!revealables.length) return;

    // Assign stagger index to each element, resetting per container
    var staggerIndex = 0;
    var lastContainer = null;
    revealables.forEach(function (el) {
      var container = el.closest('.article-deck__grid, .archive-page__list, .categories-page__list, .tags-page__cloud');
      if (container !== lastContainer) {
        staggerIndex = 0;
        lastContainer = container;
      }
      // Tag cloud items appear faster (15ms stagger), others 50ms
      var delay = el.classList.contains('tag-cloud-item') ? staggerIndex * 15 : staggerIndex * 50;
      el.style.setProperty('--reveal-delay', delay + 'ms');
      el.classList.add('scroll-reveal');
      staggerIndex++;
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var el = entry.target;
            el.classList.add('scroll-reveal--visible');
            observer.unobserve(el);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -20px 0px',
      }
    );

    revealables.forEach(function (el) {
      observer.observe(el);
    });
  }

  // ── Card Draw Animation ───────────────────────────────
  function setupCardDraw() {
    // Intercept ALL internal link clicks → card draw animation
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a');
      if (!link) return;

      var href = link.getAttribute('href');
      if (!href || href === '#' || href.startsWith('javascript:') || href.startsWith('mailto:')) return;

      // Only intercept internal links (same origin)
      if (href.startsWith('http') && href.indexOf(location.hostname) === -1) return;

      // Don't intercept anchor links on same page
      if (href.startsWith('#') || (href.indexOf('#') > -1 && href.indexOf(location.pathname) === 0)) return;

      // Don't intercept if already on that page
      var linkPath = href.replace(location.origin, '').split('#')[0];
      if (linkPath === location.pathname) return;

      e.preventDefault();

      // Find the closest card-like element for the animation origin
      var sourceEl = link.closest('.article-card, .nav-card, .category-item, .archive-item, .tag-cloud-item') || link;
      var rect = sourceEl.getBoundingClientRect();

      try {
        sessionStorage.setItem('cardInFlight', JSON.stringify({
          href: href,
          rect: { top: rect.top, left: rect.left, width: rect.width, height: rect.height },
          scrollY: window.scrollY,
        }));
        sessionStorage.setItem('cardStack', JSON.stringify(
          (JSON.parse(sessionStorage.getItem('cardStack') || '[]')).concat([{
            href: href,
            rect: { top: rect.top, left: rect.left, width: rect.width, height: rect.height },
          }])
        ));
      } catch (_) {}

      createCardDrawAnimation(sourceEl, rect, function () {
        window.location.href = href;
      });
    });
  }

  function randomPlayingCard() {
    var suits = [
      { symbol: '&#9824;', color: '#2D2A26' },  // ♠
      { symbol: '&#9829;', color: '#D64045' },  // ♥
      { symbol: '&#9830;', color: '#D64045' },  // ♦
      { symbol: '&#9827;', color: '#2D2A26' },  // ♣
    ];
    var ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    var suit = suits[Math.floor(Math.random() * 4)];
    var rank = ranks[Math.floor(Math.random() * 13)];

    // 5% chance of Joker
    if (Math.random() < 0.05) {
      return { rank: '&#9730;', suit: { symbol: '&#9730;', color: '#E8783B' }, isJoker: true };
    }

    return { rank: rank, suit: suit, isJoker: false };
  }

  function createCardDrawAnimation(sourceEl, rect, onComplete) {
    // Overlay
    var overlay = document.createElement('div');
    overlay.className = 'card-draw-overlay';
    overlay.style.position = 'fixed';
    overlay.style.inset = '0';
    overlay.style.zIndex = '200';
    overlay.style.background = 'rgba(45,42,38,0)';
    overlay.style.transition = 'background 0.5s ease';
    overlay.style.pointerEvents = 'none';
    document.body.appendChild(overlay);

    // Pick random playing card
    var card = randomPlayingCard();
    var cardW = 260;
    var cardH = 370;

    // Render clean playing card face
    var rankHTML = '<div style="font-size:1.8rem;font-weight:700;color:' + card.suit.color + ';line-height:1;">' +
      card.rank + '</div>' +
      '<div style="font-size:1.6rem;color:' + card.suit.color + ';line-height:1;">' +
      card.suit.symbol + '</div>';
    var faceHTML =
      '<div style="display:flex;flex-direction:column;height:100%;padding:12px;box-sizing:border-box;' +
      'font-family:Georgia,serif;">' +
      '<div>' + rankHTML + '</div>' +
      '<div style="flex:1;display:flex;align-items:center;justify-content:center;font-size:5rem;' +
      'color:' + card.suit.color + ';opacity:0.7;">' +
      card.suit.symbol + '</div>' +
      '<div style="align-self:flex-end;transform:rotate(180deg);">' + rankHTML + '</div>' +
      '</div>';

    // Flying card proxy
    var proxy = document.createElement('div');
    proxy.style.position = 'fixed';
    proxy.style.top = (rect.top + rect.height / 2 - cardH / 2) + 'px';
    proxy.style.left = (rect.left + rect.width / 2 - cardW / 2) + 'px';
    proxy.style.width = cardW + 'px';
    proxy.style.height = cardH + 'px';
    proxy.style.borderRadius = '10px';
    proxy.style.background = '#fff';
    proxy.style.border = '1px solid #E8E4DE';
    proxy.style.boxShadow = '0 20px 60px rgba(45,42,38,0.18)';
    proxy.style.zIndex = '201';
    proxy.style.overflow = 'hidden';
    proxy.style.opacity = '1';
    proxy.style.transition =
      'top 0.45s cubic-bezier(0.34,1.56,0.64,1), ' +
      'left 0.45s cubic-bezier(0.34,1.56,0.64,1), ' +
      'width 0.4s cubic-bezier(0.4,0,0.2,1) 0.5s, ' +
      'height 0.4s cubic-bezier(0.4,0,0.2,1) 0.5s, ' +
      'border-radius 0.4s ease 0.5s, ' +
      'opacity 0.35s ease 1.0s';
    proxy.innerHTML = faceHTML;
    overlay.appendChild(proxy);

    // Force layout
    proxy.offsetHeight;

    // Phase 1: fly to center
    var centerTop = window.innerHeight / 2 - cardH / 2;
    var centerLeft = window.innerWidth / 2 - cardW / 2;

    requestAnimationFrame(function () {
      proxy.style.top = centerTop + 'px';
      proxy.style.left = centerLeft + 'px';
      overlay.style.background = 'rgba(45,42,38,0.12)';
    });

    // Phase 2: expand proportionally past short edge until long edge touches
    // Short edge touch → fade starts. Long edge touch → fully transparent.
    var viewW = window.innerWidth;
    var viewH = window.innerHeight;
    var scaleW = viewW / cardW;
    var scaleH = viewH / cardH;
    var scaleShort = Math.min(scaleW, scaleH);
    var scaleLong = Math.max(scaleW, scaleH);

    // Final card size: long edge fills viewport (other edge extends beyond, clipped by overlay)
    var finalW = cardW * scaleLong;
    var finalH = cardH * scaleLong;
    var finalTop = (viewH - finalH) / 2;
    var finalLeft = (viewW - finalW) / 2;

    // Fraction of expansion where short edge touches → fade starts there
    var expandDuration = 750; // ms for full expansion
    var fadeDelay = expandDuration * ((scaleShort - 1) / (scaleLong - 1));
    var fadeDuration = expandDuration - fadeDelay;

    // Save fade timing for page reveal on target side
    try {
      sessionStorage.setItem('cardFadeStart', JSON.stringify({ delay: 500 + fadeDelay, duration: fadeDuration }));
    } catch (_) {}

    setTimeout(function () {
      proxy.style.top = finalTop + 'px';
      proxy.style.left = finalLeft + 'px';
      proxy.style.width = finalW + 'px';
      proxy.style.height = finalH + 'px';
      proxy.style.borderRadius = '0';
      proxy.style.transition =
        'top ' + expandDuration + 'ms cubic-bezier(0.4,0,0.2,1), ' +
        'left ' + expandDuration + 'ms cubic-bezier(0.4,0,0.2,1), ' +
        'width ' + expandDuration + 'ms cubic-bezier(0.4,0,0.2,1), ' +
        'height ' + expandDuration + 'ms cubic-bezier(0.4,0,0.2,1), ' +
        'border-radius ' + expandDuration + 'ms ease, ' +
        'opacity ' + fadeDuration + 'ms ease ' + fadeDelay + 'ms';
      overlay.style.background = 'rgba(45,42,38,0.22)';

      // Trigger opacity fade: set target to 0, transition delay handles timing
      proxy.style.opacity = '0';
    }, 500);

    // Navigate after card fully fades, show loading card for network delay
    var totalMs = 500 + expandDuration + 100;
    setTimeout(function () {
      // Create loading card indicator
      var loadOverlay = document.createElement('div');
      loadOverlay.style.cssText =
        'position:fixed;inset:0;z-index:300;display:flex;align-items:center;justify-content:center;' +
        'background:rgba(45,42,38,0.15);pointer-events:none;';
      var loadCard = document.createElement('div');
      loadCard.className = 'card-loading';
      loadCard.innerHTML = '<div class="card-loading__inner"><span class="card-loading__suit">&#9830;</span></div>';
      loadOverlay.appendChild(loadCard);
      document.body.appendChild(loadOverlay);

      // Navigate shortly after showing loading
      setTimeout(function () {
        if (onComplete) onComplete();
      }, 80);
    }, totalMs);
  }

  // ── Page Reveal (on load from card draw) ──────────────
  function checkCardInFlight() {
    var cardData, fadeTiming;
    try {
      cardData = JSON.parse(sessionStorage.getItem('cardInFlight'));
      fadeTiming = JSON.parse(sessionStorage.getItem('cardFadeStart'));
      sessionStorage.removeItem('cardInFlight');
      sessionStorage.removeItem('cardFadeStart');
    } catch (_) {
      return;
    }

    if (!cardData) return;

    // Don't play reveal on home page (the fan-out already handles it)
    if (isHome) return;

    // Coordinate: page fades in as the flying card fades out
    // The card starts fading at `fadeTiming.delay` ms (relative to its start)
    // We're already on the new page, so calculate remaining delay
    var pageFadeDelay = Math.max(0, fadeTiming ? fadeTiming.delay - 200 : 0);
    var pageFadeDuration = fadeTiming ? fadeTiming.duration : 500;

    if (mainContent) {
      mainContent.style.opacity = '0';
      mainContent.style.transform = 'scale(0.98)';
      mainContent.style.transition = 'none';
      mainContent.offsetHeight;

      setTimeout(function () {
        mainContent.style.transition =
          'opacity ' + pageFadeDuration + 'ms cubic-bezier(0.4,0,0.2,1), ' +
          'transform ' + pageFadeDuration + 'ms cubic-bezier(0.4,0,0.2,1)';
        mainContent.style.opacity = '1';
        mainContent.style.transform = 'scale(1)';
      }, pageFadeDelay);
    }
  }

  // ── Return Animation (back navigation) ────────────────
  function setupReturnDetection() {
    // Detect back/forward navigation
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) {
        // Coming back via bfcache — the "return card" experience
        var cardStack;
        try {
          cardStack = JSON.parse(sessionStorage.getItem('cardStack') || '[]');
        } catch (_) {
          cardStack = [];
        }

        if (cardStack.length > 0) {
          // Pop the last entry (we're returning from it)
          cardStack.pop();
          try {
            sessionStorage.setItem('cardStack', JSON.stringify(cardStack));
          } catch (_) {}
        }

        // Brief return animation
        if (mainContent) {
          mainContent.style.opacity = '0';
          mainContent.style.transform = 'scale(0.95)';
          mainContent.style.transition = 'none';
          mainContent.offsetHeight;
          requestAnimationFrame(function () {
            mainContent.style.transition =
              'opacity 0.4s cubic-bezier(0.19,1,0.22,1), transform 0.4s cubic-bezier(0.19,1,0.22,1)';
            mainContent.style.opacity = '1';
            mainContent.style.transform = 'scale(1)';
          });
        }
      }
    });
  }

  // ── Home Shuffle (clicking "Home" or logo) ────────────
  function setupShuffle() {
    document.addEventListener('click', function (e) {
      var homeLink = e.target.closest('[data-nav="首页"], [data-nav="文章"], .nav-deck__logo, .back-home-btn');
      if (!homeLink) return;

      var navVal = homeLink.getAttribute('data-nav') || '';
      var wantStage2 = navVal === '文章';
      var wantStage1 = navVal === '首页';

      var isHomePage = window.location.pathname === '/' || window.location.pathname === '';

      if (isHomePage) {
        var homePageEl = document.getElementById('home-page');
        var atStage1 = homePageEl ? homePageEl.scrollTop < window.innerHeight * 0.3 : window.scrollY < window.innerHeight * 0.3;

        // Already at the desired stage — do nothing
        if (wantStage1 && atStage1) return;
        if (wantStage2 && !atStage1) return;

        e.preventDefault();

        if (wantStage2) {
          var divider = homePageEl.querySelector('.personal-deck__divider');
          if (divider) divider.click();
        } else if (wantStage1) {
          var upBtn = homePageEl.querySelector('.scroll-up-divider');
          if (upBtn) upBtn.click();
        } else {
          // Logo / back-home-btn: shuffle if at stage 2, nothing if at stage 1
          if (atStage1) return;
          triggerShuffle();
        }
      } else {
        // Navigate from another page — set correct stage before leaving
        if (wantStage2) {
          try { sessionStorage.setItem('blog_current_stage', 'articles'); } catch (_) {}
        } else if (wantStage1) {
          try { sessionStorage.setItem('blog_current_stage', 'home'); } catch (_) {}
        }
        // Let card draw navigation handle it
      }
    });
  }

  function triggerShuffle() {
    var cards = document.querySelectorAll('.article-card');
    if (!cards.length) return;

    // Clear card stack for fresh home state
    try {
      sessionStorage.removeItem('cardStack');
    } catch (_) {}

    // Play shuffle: each card does a quick shake, then we scroll to top
    cards.forEach(function (card, i) {
      card.style.animation =
        'cardShuffle 0.5s ' +
        'cubic-bezier(0.4, 0, 0.2, 1) ' +
        i * 0.03 +
        's both';
    });

    // Scroll to top to see personal cards again
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Re-trigger personal card fan-out
    if (personalDeck && personalCardsSettled) {
      var personalCards = personalDeck.querySelectorAll('.personal-card');
      personalCards.forEach(function (card) {
        card.style.animation = 'none';
        card.offsetHeight; // force reflow
        card.style.animation =
          'cardFanOut 0.8s cubic-bezier(0.19,1,0.22,1) forwards';
        card.style.animationDelay = 'calc(var(--fan-index) * 0.1s)';
      });
    }

    // Clear article card animations after shuffle
    setTimeout(function () {
      cards.forEach(function (card) {
        card.style.animation = '';
      });
    }, 800);
  }

  // ── Reset personal cards on scroll back to top ────────
  function setupFanReset() {
    if (!personalDeck) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && personalCardsSettled) {
            // Personal deck is visible again — could re-fan here
            // For now, keep settled state
          }
        });
      },
      { threshold: 0.5 }
    );

    observer.observe(personalDeck);
  }

  // ── Stage Switch with Nav Fly Animation ────────────────
  function setupStageButtons() {
    var homePage = document.getElementById('home-page');
    if (!homePage) return;

    document.body.classList.add('home-locked');

    var STAGE_KEY = 'blog_current_stage';
    var savedStage = null;
    try { savedStage = sessionStorage.getItem(STAGE_KEY); } catch (_) {}

    var isPagination = /\/page\/\d+\//.test(window.location.pathname);
    if (savedStage === 'articles' || isPagination) {
      homePage.scrollTop = window.innerHeight;
    }

    var busyStage = false;
    var viewH = window.innerHeight;

    function setStage(stage) {
      try { sessionStorage.setItem(STAGE_KEY, stage); } catch (_) {}
    }

    function animateNavPile(dir) {
      var fromNav = document.getElementById(dir === 'down' ? 'nav-deck-top' : 'nav-deck-bottom');
      var toNav = document.getElementById(dir === 'down' ? 'nav-deck-bottom' : 'nav-deck-top');
      if (!fromNav || !toNav) return;

      var fromInner = fromNav.querySelector('.nav-deck__inner');
      var fromRect = fromInner.getBoundingClientRect();
      var toInner = toNav.querySelector('.nav-deck__inner');
      var toRect = getTargetRect(toNav, toInner);
      var viewW = window.innerWidth;

      // Pile position: right side of the screen, a visible card stack
      var pileW = 72;
      var pileH = 100;
      var pileX = viewW - pileW - 36;
      var pileY = fromRect.top + (fromRect.height - pileH) / 2;

      // Create pile proxy
      var pile = document.createElement('div');
      pile.style.cssText =
        'position:fixed;z-index:300;pointer-events:none;' +
        'left:' + fromRect.left + 'px;top:' + fromRect.top + 'px;' +
        'width:' + fromRect.width + 'px;height:' + fromRect.height + 'px;' +
        'transition:all 0.35s cubic-bezier(0.4,0,0.2,1);';
      document.body.appendChild(pile);

      // Stacked card layers with better styling
      var suits = ['&#9824;', '&#9829;', '&#9830;', '&#9827;'];
      var colors = ['#2D2A26', '#D64045', '#D64045', '#2D2A26'];
      for (var l = 0; l < 4; l++) {
        var card = document.createElement('div');
        card.style.cssText =
          'position:absolute;' +
          'left:' + (l * 5) + 'px;top:' + (l * 3) + 'px;' +
          'width:' + (pileW - l * 5) + 'px;height:' + (pileH - l * 3) + 'px;' +
          'background:#fff;' +
          'border:2px solid ' + (l === 3 ? '#E8783B' : '#E8E4DE') + ';' +
          'border-radius:6px;' +
          'display:flex;align-items:center;justify-content:center;' +
          'font-size:1.6rem;color:' + colors[l] + ';' +
          'box-shadow:0 2px 8px rgba(45,42,38,' + (0.08 + l * 0.03) + '), 0 0 0 1px rgba(0,0,0,0.03);' +
          'transition:all 0.35s cubic-bezier(0.4,0,0.2,1);';
        card.innerHTML = suits[l];
        pile.appendChild(card);
      }

      // Hide both source AND target during animation
      fromInner.style.opacity = '0';
      fromInner.style.transition = 'opacity 0.2s ease';
      toInner.style.opacity = '0';

      // Phase 1: pack into a visible card stack on the right
      requestAnimationFrame(function () {
        pile.style.left = pileX + 'px';
        pile.style.top = pileY + 'px';
        pile.style.width = pileW + 'px';
        pile.style.height = pileH + 'px';
      });

      // Phase 2: pile slides with page — slower, longer
      setTimeout(function () {
        var targetY = toRect.top + (toRect.height - pileH) / 2;
        pile.style.top = targetY + 'px';
        pile.style.transition = 'all 0.55s cubic-bezier(0.33,1,0.68,1)';
      }, 250);

      // Phase 3: expand AFTER scroll completes (scrollDuration=700 + delay=250 = 950ms)
      var innerCards = pile.querySelectorAll('div');
      setTimeout(function () {
        pile.style.left = toRect.left + 'px';
        pile.style.top = toRect.top + 'px';
        pile.style.width = toRect.width + 'px';
        pile.style.height = toRect.height + 'px';
        innerCards.forEach(function (c) { c.style.opacity = '0'; });
      }, 1000);

      // Show real nav after expansion
      setTimeout(function () {
        if (dir === 'down') {
          if (navTop) navTop.classList.add('nav-deck--hidden');
          navBottom.classList.add('nav-deck--visible');
        } else {
          if (navTop) navTop.classList.remove('nav-deck--hidden');
          navBottom.classList.remove('nav-deck--visible');
        }
        fromInner.style.opacity = '';
        toInner.style.opacity = '';
        pile.style.opacity = '0';
        setTimeout(function () { pile.remove(); }, 200);
      }, 1150);
    }

    function getTargetRect(toNav, toInner) {
      var wasHidden = toNav.classList.contains('nav-deck--hidden');
      var wasVisible = toNav.classList.contains('nav-deck--visible');
      toNav.classList.remove('nav-deck--hidden');
      toNav.classList.add('nav-deck--visible');
      toNav.offsetHeight;
      var r = toInner.getBoundingClientRect();
      if (wasHidden) toNav.classList.add('nav-deck--hidden');
      if (!wasVisible) toNav.classList.remove('nav-deck--visible');
      return r;
    }

    function scrollStageTo(targetTop) {
      busyStage = true;
      var startTop = homePage.scrollTop;
      var distance = targetTop - startTop;
      var scrollDuration = 700;
      var startTime = null;

      // Phase 1: pack nav into pile first, THEN scroll
      var dir = targetTop > startTop ? 'down' : 'up';
      animateNavPile(dir);

      // Delay scroll start to let packing complete
      setTimeout(function () {
        function animate(now) {
          if (!startTime) startTime = now;
          var elapsed = now - startTime;
          var progress = Math.min(elapsed / scrollDuration, 1);
          var ease = progress < 0.5 ? 2 * progress * progress : -1 + (4 - 2 * progress) * progress;
          homePage.scrollTop = startTop + distance * ease;
          if (progress < 1) {
            requestAnimationFrame(animate);
          } else {
            busyStage = false;
            syncActiveNav();
          }
        }
        requestAnimationFrame(animate);
      }, 250);
    }

    // Divider click → scroll to articles (stage 2)
    var divider = homePage.querySelector('.personal-deck__divider');
    if (divider) {
      divider.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        setStage('articles');
        scrollStageTo(viewH);
      });
    }

    // Scroll-up button → smoothly back to personal cards (stage 1)
    var upBtn = homePage.querySelector('.scroll-up-divider');
    if (upBtn) {
      upBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        setStage('home');
        scrollStageTo(0);
      });
    }

    // Bottom nav home click (handles 首页 / 文章 cards)
    document.addEventListener('click', function (e) {
      var navHome = e.target.closest('.nav-card__link[data-nav="首页"], .nav-card__link[data-nav="文章"]');
      if (!navHome) return;

      var wantStage2 = navHome.getAttribute('data-nav') === '文章';
      var isPagination = /^\/page\/\d+\//.test(window.location.pathname);
      var isRoot = window.location.pathname === '/' || window.location.pathname === '';

      if (!isPagination && !isRoot) return;

      e.preventDefault();
      e.stopImmediatePropagation();

      if (isPagination) {
        try { sessionStorage.setItem('blog_current_stage', wantStage2 ? 'articles' : 'home'); } catch (_) {}
        var card = navHome.closest('.nav-card');
        var rect = card.getBoundingClientRect();
        createCardDrawAnimation(card, rect, function () {
          window.location.href = '/';
        });
      } else {
        // Already on root homepage
        var homePage = document.getElementById('home-page');
        var atStage1 = homePage ? homePage.scrollTop < window.innerHeight * 0.3 : window.scrollY < window.innerHeight * 0.3;

        // Already at the desired stage — do nothing
        if (wantStage2 && !atStage1) return;
        if (!wantStage2 && atStage1) return;

        setStage(wantStage2 ? 'articles' : 'home');
        scrollStageTo(wantStage2 ? window.innerHeight : 0);
      }
    });
  }

  // ── Search Overlay ─────────────────────────────────────
  function setupSearch() {
    var overlay = document.getElementById('search-overlay');
    var input = document.getElementById('search-overlay-input');
    var resultsEl = document.getElementById('search-overlay-results');
    var closeBtn = document.getElementById('search-close');
    var toggles = document.querySelectorAll('.nav-search__toggle');

    if (!overlay || !input) return;

    var searchData = null;

    // Preload search index on first toggle click
    var searchLoaded = false;
    function loadSearch() {
      if (searchLoaded) return;
      searchLoaded = true;
      fetch(cfg('search.index_path', '/search.json'))
        .then(function (r) { return r.json(); })
        .then(function (data) {
          searchData = data;
          // Re-trigger search if user already typed
          input.dispatchEvent(new Event('input'));
        })
        .catch(function (err) { console.error('Search index failed:', err); });
    }

    function openSearch() {
      loadSearch();
      overlay.classList.add('search-overlay--open');
      setTimeout(function () { input.focus(); }, 200);
    }

    function closeSearch() {
      overlay.classList.remove('search-overlay--open');
      input.value = '';
      resultsEl.innerHTML = '';
    }

    // Close overlay when clicking a search result
    overlay.addEventListener('click', function (e) {
      var link = e.target.closest('.search-overlay__result');
      if (link) {
        closeSearch();
      }
    });

    toggles.forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        openSearch();
      });
    });

    closeBtn.addEventListener('click', closeSearch);

    // Close when clicking outside the card
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeSearch();
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeSearch();
    });

    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase();
      if (!q) {
        resultsEl.innerHTML = '';
        return;
      }
      if (!searchData) {
        resultsEl.innerHTML = '<div class="search-overlay__empty">' + cfg('search.loading_text', '索引加载中...') + '</div>';
        return;
      }

      function str(v) {
        if (typeof v === 'string') return v.toLowerCase();
        if (Array.isArray(v)) return v.join(' ').toLowerCase();
        return '';
      }

      var scored = [];
      for (var i = 0; i < searchData.length; i++) {
        var item = searchData[i];
        var t = str(item.title);
        var c = str(item.content);
        var cats = str(item.categories);
        var tags = str(item.tags);
        var score = 0;
        if (t.indexOf(q) !== -1) score += 100;
        if (cats.indexOf(q) !== -1) score += 75;
        if (tags.indexOf(q) !== -1) score += 75;
        if (c.indexOf(q) !== -1) score += 10;
        if (score > 0) {
          item._score = score;
          scored.push(item);
        }
      }
      scored.sort(function (a, b) { return b._score - a._score; });

      if (scored.length === 0) {
        resultsEl.innerHTML = '<div class="search-overlay__empty">' + cfg('search.no_results_text', '没有找到相关文章') + '</div>';
        return;
      }

      var qq = input.value.trim();
      var escaped = qq.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var qRegex = escaped ? new RegExp('(' + escaped + ')', 'gi') : null;

      function highlight(text) {
        if (!qRegex) return text;
        return text.replace(qRegex, '<mark class="search-highlight">$1</mark>');
      }

      var html = '';
      for (var j = 0; j < Math.min(scored.length, 15); j++) {
        var r = scored[j];
        var title = r.title || '';
        var content = str(r.content || '').replace(/<[^>]*>/g, '');
        var cats = Array.isArray(r.categories) ? r.categories.join('、') : (r.categories || '');
        var tags = Array.isArray(r.tags) ? r.tags.join('、') : (r.tags || '');

        var titleHtml = highlight(title);

        var snippetHtml = '';
        var ci = content.toLowerCase().indexOf(q);
        if (ci !== -1) {
          var start = Math.max(0, ci - 10);
          var end = Math.min(content.length, ci + qq.length + 10);
          var raw = content.substring(start, end);
          var snippet = (start > 0 ? '...' : '') + raw + (end < content.length ? '...' : '');
          snippetHtml = '<span class="search-overlay__snippet">' + highlight(snippet) + '</span>';
        }

        var metaHtml = '';
        if (cats && cats.toLowerCase().indexOf(q) !== -1) {
          metaHtml += '<span class="search-overlay__meta">' + cfg('search.category_label', '分类：') + highlight(cats) + '</span>';
        }
        if (tags && tags.toLowerCase().indexOf(q) !== -1) {
          metaHtml += '<span class="search-overlay__meta">' + cfg('search.tag_label', '标签：') + highlight(tags) + '</span>';
        }

        html += '<a href="' + r.url + '" class="search-overlay__result">' +
          '<span class="search-overlay__result-title">' + titleHtml + '</span>' +
          metaHtml +
          snippetHtml +
          '</a>';
      }
      resultsEl.innerHTML = html;
    });
  }

  // ── Chip Flip + Score ─────────────────────────────────
  function setupChipFlip() {
    var denoms = cfg('game.chip_denominations', [
      { v: '1', w: 35 }, { v: '5', w: 28 }, { v: '10', w: 18 },
      { v: '25', w: 10 }, { v: '50', w: 6 }, { v: '100', w: 2 }, { v: '500', w: 1 },
    ]);
    var totalW = denoms.reduce(function (s, d) { return s + d.w; }, 0);

    function randomDenom() {
      var r = Math.random() * totalW;
      for (var i = 0; i < denoms.length; i++) {
        r -= denoms[i].w;
        if (r <= 0) return denoms[i].v;
      }
      return denoms[0].v;
    }

    // Score tracking uses shared getScore/addScore helpers (see top of IIFE)

    // ── Firework effect for 500 ──────────────────────────
    function triggerFireworks() {
      var colors = cfg('game.firework_colors', [
        '#E8783B', '#D64045', '#F4B840', '#5B8C7A', '#4A90D9',
        '#E85D75', '#8E6EC1', '#F0A050', '#3CB8B0', '#FF6B6B',
      ]);
      var container = document.body;
      var vw = window.innerWidth;
      var vh = window.innerHeight;

      // Two burst origins: left side center, right side center
      var origins = [
        { x: vw * 0.12, y: vh * 0.45 },
        { x: vw * 0.88, y: vh * 0.45 },
      ];

      origins.forEach(function (origin) {
        for (var i = 0; i < 45; i++) {
          var particle = document.createElement('div');

          // Full 360-degree burst biased toward center and upward
          var baseAngle = origin.x < vw / 2 ? 0 : Math.PI; // left → right, right → left
          var spread = (Math.random() - 0.5) * Math.PI * 1.3; // ±117° spread
          var angle = baseAngle + spread;
          // Mix in some upward bias
          if (Math.random() < 0.4) angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.8;

          var dist = 180 + Math.random() * 500; // travel distance in px
          var tx = Math.cos(angle) * dist;
          var ty = Math.sin(angle) * dist - Math.random() * 200; // slight upward lift

          var color = colors[Math.floor(Math.random() * colors.length)];
          var size = 5 + Math.random() * 10;
          var isCircle = Math.random() > 0.4;
          var rotEnd = (Math.random() - 0.5) * 1080;

          particle.style.cssText =
            'position:fixed;z-index:400;pointer-events:none;' +
            'left:' + origin.x + 'px;top:' + origin.y + 'px;' +
            'width:' + size + 'px;height:' + (isCircle ? size : size * 0.5) + 'px;' +
            'border-radius:' + (isCircle ? '50%' : '3px') + ';' +
            'background:' + color + ';' +
            'box-shadow:0 0 8px ' + color + ';';
          container.appendChild(particle);

          // Use Web Animations API for reliable per-particle animation
          particle.animate([
            { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1 },
            { transform: 'translate(' + tx + 'px, ' + ty + 'px) rotate(' + rotEnd + 'deg) scale(' + (0.3 + Math.random() * 0.5) + ')', opacity: 0 },
          ], {
            duration: 1800 + Math.random() * 800,
            easing: 'cubic-bezier(0.22, 0, 0, 1)',
            fill: 'forwards',
          }).onfinish = function () {
            particle.remove();
          };
        }
      });
    }

    // ── Celebratory chime for 500 ────────────────────────
    function playCelebration() {
      try {
        var ctx = new (window.AudioContext || window.webkitAudioContext)();

        // Play a short ascending chime sequence
        var notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
        var startTime = ctx.currentTime;

        notes.forEach(function (freq, i) {
          var osc = ctx.createOscillator();
          var gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0, startTime + i * 0.1);
          gain.gain.linearRampToValueAtTime(0.3, startTime + i * 0.1 + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + i * 0.1 + 0.5);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(startTime + i * 0.1);
          osc.stop(startTime + i * 0.1 + 0.5);
        });

        // Add a shimmer effect with noise-like high frequencies
        var shimmer = ctx.createOscillator();
        var shimmerGain = ctx.createGain();
        shimmer.type = 'sine';
        shimmer.frequency.setValueAtTime(1568, startTime + 0.3);
        shimmer.frequency.linearRampToValueAtTime(2093, startTime + 0.7);
        shimmerGain.gain.setValueAtTime(0, startTime + 0.3);
        shimmerGain.gain.linearRampToValueAtTime(0.15, startTime + 0.35);
        shimmerGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.8);
        shimmer.connect(shimmerGain);
        shimmerGain.connect(ctx.destination);
        shimmer.start(startTime + 0.3);
        shimmer.stop(startTime + 0.8);

        // Cleanup
        setTimeout(function () { ctx.close(); }, 1000);
      } catch (_) { /* Audio not supported */ }
    }

    function onReveal500() {
      triggerFireworks();
      playCelebration();
    }

    var busyChips = new WeakSet();

    document.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (!chip) return;
      e.preventDefault();
      if (busyChips.has(chip)) return;

      var wasFlipped = chip.classList.contains('chip--flipped');

      if (!wasFlipped) {
        busyChips.add(chip);

        // 1. Lift
        chip.classList.add('chip--lift');

        // 2. Flip to back
        setTimeout(function () {
          chip.classList.add('chip--flipped');
        }, 250);

        // 3. Change number secretly, then 4. Flip to front + add to score
        setTimeout(function () {
          var val = chip.querySelector('.chip__val');
          if (val) {
            var newVal = randomDenom();
            val.textContent = newVal;
            addScore(parseInt(newVal, 10));
            if (newVal === '500') onReveal500();
          }
          chip.classList.remove('chip--flipped');
        }, 600);

        // 5. Drop down
        setTimeout(function () {
          chip.classList.remove('chip--lift');
          busyChips.delete(chip);
        }, 900);
      } else {
        // First click from back → show front, add initial value to score
        chip.classList.remove('chip--flipped');
        var val = chip.querySelector('.chip__val');
        if (val) {
          var pts = parseInt(val.textContent, 10);
          addScore(pts);
          if (pts === 500) onReveal500();
        }
      }
    });
  }

  // ── Personal Card Flip (Texas Hold'em) ────────────────
  function setupRulesOverlay() {
    var overlay = document.getElementById('rules-overlay');
    var scoreBox = document.getElementById('chip-score');
    var closeBtn = document.getElementById('rules-close');

    if (!overlay || !scoreBox) return;

    function openRules(e) {
      e.preventDefault();
      e.stopPropagation();
      overlay.classList.add('rules-overlay--open');
    }

    function closeRules() {
      overlay.classList.remove('rules-overlay--open');
    }

    scoreBox.addEventListener('click', openRules);

    closeBtn.addEventListener('click', closeRules);

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeRules();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeRules();
    });
  }

  // ── Personal Card Flip (Texas Hold'em) ────────────────
  function setupPersonalCardFlip() {
    if (!personalDeck) return;

    var BASE_COST = cfg('game.flip_base_cost', 50);
    var COST_INCREMENT = cfg('game.flip_cost_increment', 25);
    var flipCounts = [0, 0, 0, 0, 0]; // consecutive flips per card, reset on switching
    var personalCards = personalDeck.querySelectorAll('.personal-card');
    if (!personalCards.length) return;

    var tooltip = document.getElementById('card-flip-tooltip');
    var handResult = document.getElementById('hand-result');
    var tooltipTimer = null;
    var resultTimer = null;

    function getFlipCost(cardIndex) {
      return BASE_COST + flipCounts[cardIndex] * COST_INCREMENT;
    }

    function getWittyMessage(cardIndex) {
      var cost = getFlipCost(cardIndex);
      var insufficient = cfg('game.witty_messages.insufficient', [
        '筹码积分不足(cost)～翻翻筹码赚点积分吧！',
      ]);
      var bases = insufficient.map(function (m) { return m.replace('{cost}', cost).replace('{cost}', cost); });
      if (cost > BASE_COST) {
        var escalation = cfg('game.witty_messages.escalation', [
          '同一张牌越翻越贵哦，换一张翻只要50～',
        ]);
        var extras = escalation.map(function (m) {
          return m.replace('{cost}', cost).replace('{count}', flipCounts[cardIndex]);
        });
        return extras[Math.floor(Math.random() * extras.length)];
      }
      return bases[Math.floor(Math.random() * bases.length)];
    }

    var suits = cfg('game.card_suits', ['♠', '♥', '♦', '♣']);
    var ranks = cfg('game.card_ranks', ['2','3','4','5','6','7','8','9','10','J','Q','K','A']);

    function randomCard() {
      return {
        rank: ranks[Math.floor(Math.random() * ranks.length)],
        suit: suits[Math.floor(Math.random() * suits.length)],
      };
    }

    function randomCardExcluding(excludeCards) {
      for (var a = 0; a < 100; a++) {
        var card = randomCard();
        var dup = excludeCards.some(function (c) {
          return c.rank === card.rank && c.suit === card.suit;
        });
        if (!dup) return card;
      }
      return randomCard();
    }

    // Build hand data from current card DOM state
    function readHand() {
      var hand = [];
      personalCards.forEach(function (card) {
        var rankEl = card.querySelector('.personal-card__rank');
        var suitEl = card.querySelector('.personal-card__icon');
        hand.push({
          rank: rankEl ? rankEl.textContent.trim() : '',
          suit: suitEl ? suitEl.textContent.trim() : '',
        });
      });
      return hand;
    }

    // Texas Hold'em 5-card hand evaluation
    function evaluateHand(cards) {
      var rankOrder = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
      var r = cards.map(function (c) { return rankOrder.indexOf(c.rank); });
      var s = cards.map(function (c) { return c.suit; });

      var sorted = r.slice().sort(function (a, b) { return a - b; });

      var isFlush = s.every(function (x) { return x === s[0]; });

      var isStraight = sorted.every(function (v, i) {
        return i === 0 || v === sorted[i - 1] + 1;
      });
      // Low straight: A-2-3-4-5
      if (!isStraight) {
        var low = [0, 1, 2, 3, 12]; // 2,3,4,5,A
        isStraight = sorted.every(function (v, i) { return v === low[i]; });
      }

      var freq = {};
      r.forEach(function (v) { freq[v] = (freq[v] || 0) + 1; });
      var counts = [];
      for (var k in freq) { counts.push(freq[k]); }
      counts.sort(function (a, b) { return b - a; });

      // Royal flush: 10,J,Q,K,A same suit
      var hands = cfg('game.hands', [
        { name: '皇家同花顺', bonus: 1000, fireworks: true },
        { name: '同花顺', bonus: 600, fireworks: true },
        { name: '四条', bonus: 400, fireworks: true },
        { name: '葫芦', bonus: 250, fireworks: true },
        { name: '同花', bonus: 180, fireworks: false },
        { name: '顺子', bonus: 150, fireworks: false },
        { name: '三条', bonus: 100, fireworks: false },
        { name: '两对', bonus: 60, fireworks: false },
        { name: '一对', bonus: 25, fireworks: false },
        { name: '高牌', bonus: 0, fireworks: false },
      ]);
      if (isFlush && sorted[0] === 8 && sorted[4] === 12 && isStraight) {
        return hands[0];
      }
      if (isFlush && isStraight) return hands[1];
      if (counts[0] === 4) return hands[2];
      if (counts[0] === 3 && counts[1] === 2) return hands[3];
      if (isFlush) return hands[4];
      if (isStraight) return hands[5];
      if (counts[0] === 3) return hands[6];
      if (counts[0] === 2 && counts[1] === 2) return hands[7];
      if (counts[0] === 2) return hands[8];
      return hands[9];
    }

    function showTooltip(cardIndex, x, y) {
      if (!tooltip) return;
      var msg = getWittyMessage(cardIndex);
      tooltip.querySelector('.card-flip-tooltip__text').textContent = msg;
      tooltip.style.left = x + 'px';
      tooltip.style.top = (y - 50) + 'px';
      tooltip.classList.add('card-flip-tooltip--show');

      clearTimeout(tooltipTimer);
      tooltipTimer = setTimeout(function () {
        tooltip.classList.remove('card-flip-tooltip--show');
      }, 2500);
    }

    function showHandResult(result) {
      if (!handResult || result.bonus === 0) return;

      handResult.querySelector('.hand-result__name').textContent = result.name;
      handResult.querySelector('.hand-result__bonus').textContent = result.bonus.toString();
      handResult.className = 'hand-result hand-result--show';
      if (result.royal) {
        handResult.classList.add('hand-result--royal');
      }

      addScore(result.bonus);

      // Trigger fireworks + sound for big hands (from config)
      if (result.fireworks) {
        var tier = result.royal ? 4 : result.bonus >= 600 ? 3 : result.bonus >= 400 ? 2 : 1;
        triggerPersonalFireworks(tier);
        playHandFanfare(tier);
      }

      clearTimeout(resultTimer);
      resultTimer = setTimeout(function () {
        handResult.classList.remove('hand-result--show');
      }, 3000);
    }

    // Fireworks for big poker hands — tiered by hand rank
    function triggerPersonalFireworks(tier) {
      // tier 1=葫芦, 2=四条, 3=同花顺, 4=皇家同花顺
      var particleCount = 25 + tier * 8;         // 33, 41, 49, 57
      var baseDuration = 1800 + tier * 500;       // 2300, 2800, 3300, 3800
      var durationSpread = 600 + tier * 150;      // 750, 900, 1050, 1200
      var distBase = 120 + tier * 40;             // farther travel for higher tiers
      var distSpread = 300 + tier * 80;

      var colors = cfg('game.firework_colors', [
        '#F4B840', '#E8783B', '#D64045', '#5B8C7A', '#4A90D9',
        '#E85D75', '#8E6EC1', '#F0A050', '#3CB8B0', '#FF6B6B',
      ]);
      var vw = window.innerWidth;
      var vh = window.innerHeight;

      [{ x: vw * 0.12, y: vh * 0.45 }, { x: vw * 0.88, y: vh * 0.45 }].forEach(function (origin) {
        for (var i = 0; i < particleCount; i++) {
          var particle = document.createElement('div');
          var baseAngle = origin.x < vw / 2 ? 0 : Math.PI;
          var spread = (Math.random() - 0.5) * Math.PI * 1.3;
          var angle = Math.random() < 0.4
            ? -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.8
            : baseAngle + spread;
          var dist = distBase + Math.random() * distSpread;
          var tx = Math.cos(angle) * dist;
          var ty = Math.sin(angle) * dist - Math.random() * 200;
          var color = colors[Math.floor(Math.random() * colors.length)];
          var size = 4 + Math.random() * (6 + tier * 2);

          particle.style.cssText =
            'position:fixed;z-index:400;pointer-events:none;' +
            'left:' + origin.x + 'px;top:' + origin.y + 'px;' +
            'width:' + size + 'px;height:' + (Math.random() > 0.4 ? size : size * 0.5) + 'px;' +
            'border-radius:' + (Math.random() > 0.4 ? '50%' : '3px') + ';' +
            'background:' + color + ';' +
            'box-shadow:0 0 ' + (6 + tier * 3) + 'px ' + color + ';';
          document.body.appendChild(particle);

          particle.animate([
            { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1 },
            { transform: 'translate(' + tx + 'px, ' + ty + 'px) rotate(' + ((Math.random() - 0.5) * (720 + tier * 360)) + 'deg) scale(' + (0.2 + Math.random() * 0.5) + ')', opacity: 0 },
          ], {
            duration: baseDuration + Math.random() * durationSpread,
            easing: 'cubic-bezier(0.22, 0, 0, 1)',
            fill: 'forwards',
          }).onfinish = function () { particle.remove(); };
        }
      });
    }

    // Celebration sound — tiered by hand rank
    function playHandFanfare(tier) {
      // tier 1=葫芦, 2=四条, 3=同花顺, 4=皇家同花顺
      try {
        var ctx = new (window.AudioContext || window.webkitAudioContext)();
        var startTime = ctx.currentTime;

        // Base note sequence depending on tier
        var noteSets = {
          1: [523.25, 659.25, 783.99],              // C5 E5 G5 — short triad
          2: [523.25, 659.25, 783.99, 1046.5],       // C5 E5 G5 C6 — full arpeggio
          3: [392, 523.25, 659.25, 783.99, 1046.5, 1318.5], // G4 C5 E5 G5 C6 E6
          4: [261.63, 392, 523.25, 659.25, 783.99, 1046.5, 1318.5, 1568], // C4 G4 C5 E5 G5 C6 E6 G6
        };
        var notes = noteSets[tier] || noteSets[1];
        var noteSpacing = 0.12 - tier * 0.01;  // faster tempo for higher tiers
        var decayTime = 0.5 + tier * 0.15;     // longer ring for higher tiers

        notes.forEach(function (freq, i) {
          var osc = ctx.createOscillator();
          var gain = ctx.createGain();
          osc.type = tier >= 3 ? 'sine' : 'triangle';
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0, startTime + i * noteSpacing);
          gain.gain.linearRampToValueAtTime(0.25, startTime + i * noteSpacing + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + i * noteSpacing + decayTime);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(startTime + i * noteSpacing);
          osc.stop(startTime + i * noteSpacing + decayTime + 0.1);
        });

        // Shimmer overlay for higher tiers
        var shimmerStart = startTime + notes.length * noteSpacing - 0.2;
        var shimmer = ctx.createOscillator();
        var shimmerGain = ctx.createGain();
        shimmer.type = 'sine';
        shimmer.frequency.setValueAtTime(notes[notes.length - 1] * 1.5, shimmerStart);
        shimmer.frequency.linearRampToValueAtTime(notes[notes.length - 1] * 2, shimmerStart + 0.6 * tier);
        shimmerGain.gain.setValueAtTime(0, shimmerStart);
        shimmerGain.gain.linearRampToValueAtTime(0.12, shimmerStart + 0.05);
        shimmerGain.gain.exponentialRampToValueAtTime(0.001, shimmerStart + 0.6 * tier);
        shimmer.connect(shimmerGain);
        shimmerGain.connect(ctx.destination);
        shimmer.start(shimmerStart);
        shimmer.stop(shimmerStart + 0.7 * tier + 0.3);

        // Royal flush: add chord
        if (tier >= 4) {
          [1.25, 1.5, 2.0].forEach(function (ratio) {
            var chord = ctx.createOscillator();
            var chordGain = ctx.createGain();
            chord.type = 'sine';
            chord.frequency.value = 261.63 * ratio; // C4 harmonics
            chordGain.gain.setValueAtTime(0, startTime + 0.3);
            chordGain.gain.linearRampToValueAtTime(0.08, startTime + 0.35);
            chordGain.gain.exponentialRampToValueAtTime(0.001, startTime + 1.8);
            chord.connect(chordGain);
            chordGain.connect(ctx.destination);
            chord.start(startTime + 0.3);
            chord.stop(startTime + 2.0);
          });
        }

        setTimeout(function () { ctx.close(); }, 3000 + tier * 500);
      } catch (_) { /* Audio not supported */ }
    }

    var busyPersonalCards = new WeakSet();

    personalCards.forEach(function (card, index) {
      card.addEventListener('click', function (e) {
        if (busyPersonalCards.has(card)) return;
        if (card.classList.contains('personal-card--flipped')) return;

        var cost = getFlipCost(index);
        var score = getScore();
        if (score < cost) {
          var rect = card.getBoundingClientRect();
          showTooltip(index, rect.left + rect.width / 2, rect.top);
          return;
        }

        // Deduct cost
        addScore(-cost);

        // Reset all OTHER cards' consecutive flip counts
        for (var i = 0; i < flipCounts.length; i++) {
          if (i !== index) flipCounts[i] = 0;
        }
        // Increment this card's count BEFORE the flip (so next click sees the higher cost)
        flipCounts[index]++;

        busyPersonalCards.add(card);

        var hand = readHand();
        var excludeCards = hand.filter(function (_, i) {
          return i !== Array.prototype.indexOf.call(personalCards, card);
        });

        // 1. Lift
        card.classList.add('personal-card--lift');

        // 2. Flip to back
        setTimeout(function () {
          card.classList.add('personal-card--flipped');
        }, 250);

        // 3. Randomize + flip to front
        setTimeout(function () {
          var newCard = randomCardExcluding(excludeCards);
          var rankEl = card.querySelector('.personal-card__rank');
          var suitEl = card.querySelector('.personal-card__icon');
          if (rankEl) rankEl.textContent = newCard.rank;
          if (suitEl) suitEl.textContent = newCard.suit;
          card.classList.remove('personal-card--flipped');

          // Evaluate current hand
          var currentHand = readHand();
          var result = evaluateHand(currentHand);
          showHandResult(result);
        }, 600);

        // 4. Drop
        setTimeout(function () {
          card.classList.remove('personal-card--lift');
          busyPersonalCards.delete(card);
        }, 900);
      });
    });
  }

  // ── TOC Scrollspy + Accordion ────────────────────────
  function setupTocScrollspy() {
    var toc = document.querySelector('.post-toc');
    if (!toc) return;

    // Back-to-top button — smooth scroll + spin
    var topBtn = document.getElementById('toc-to-top');
    if (topBtn) {
      topBtn.addEventListener('click', function () {
        topBtn.classList.add('post-top-btn--spinning');
        var startY = window.pageYOffset;
        var distance = -startY;
        var duration = 500;
        var startTime = null;
        function animate(now) {
          if (!startTime) startTime = now;
          var elapsed = now - startTime;
          var progress = Math.min(elapsed / duration, 1);
          var ease = progress < 0.5 ? 2 * progress * progress : -1 + (4 - 2 * progress) * progress;
          window.scrollTo(0, startY + distance * ease);
          if (progress < 1) {
            requestAnimationFrame(animate);
          } else {
            topBtn.classList.remove('post-top-btn--spinning');
          }
        }
        requestAnimationFrame(animate);
      });
    }

    var links = toc.querySelectorAll('.toc-link');
    if (!links.length) return;

    var headings = [];
    links.forEach(function (link) {
      var href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        var id = decodeURIComponent(href.slice(1));
        var el = document.getElementById(id);
        if (el) headings.push({ el: el, link: link });
      }
    });

    if (!headings.length) return;

    var allChildLists = toc.querySelectorAll('.toc-child');

    function expandFor(item) {
      // Collapse all sub-lists
      allChildLists.forEach(function (cl) { cl.classList.remove('toc-child--expanded'); });
      // Walk up from current item, expand every ancestor .toc-child
      var el = item.link.parentElement; // <li class="toc-item">
      while (el && el !== toc) {
        el = el.parentElement;
        if (el && el.classList.contains('toc-child')) {
          el.classList.add('toc-child--expanded');
        }
      }
    }

    // Smooth scroll on TOC link click — reuses same easing as scrollStageTo
    toc.addEventListener('click', function (e) {
      var link = e.target.closest('.toc-link');
      if (!link) return;
      e.preventDefault();
      e.stopPropagation();
      var href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        var id = decodeURIComponent(href.slice(1));
        var el = document.getElementById(id);
        if (el) {
          var targetY = el.getBoundingClientRect().top + window.pageYOffset - 100;
          var startY = window.pageYOffset;
          var distance = targetY - startY;
          var duration = 600;
          var startTime = null;
          function animate(now) {
            if (!startTime) startTime = now;
            var elapsed = now - startTime;
            var progress = Math.min(elapsed / duration, 1);
            var ease = progress < 0.5 ? 2 * progress * progress : -1 + (4 - 2 * progress) * progress;
            window.scrollTo(0, startY + distance * ease);
            if (progress < 1) requestAnimationFrame(animate);
          }
          requestAnimationFrame(animate);
        }
      }
    });

    // Expand first section on load
    if (headings.length) expandFor(headings[0]);

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            links.forEach(function (l) { l.classList.remove('toc-link-active'); });
            var match = headings.find(function (h) { return h.el === entry.target; });
            if (match) {
              match.link.classList.add('toc-link-active');
              expandFor(match);
            }
          }
        });
      },
      { rootMargin: '-10% 0px -80% 0px', threshold: 0 }
    );

    headings.forEach(function (h) { observer.observe(h.el); });
  }

  // ── Code Block Enhance ──────────────────────────────
  function setupCodeBlocks() {
    var blocks = document.querySelectorAll('.post-page__content figure.highlight');
    blocks.forEach(function (block) {
      // Extract language from class
      var lang = '';
      var cls = block.className;
      var m = cls.match(/highlight\s+(\w+)/);
      if (m) lang = m[1];

      // Create header bar
      var header = document.createElement('div');
      header.className = 'code-block-header';
      var copyLabel = cfg('code.copy_label', '复制');
      var copiedLabel = cfg('code.copied_label', '已复制');
      header.innerHTML = '<span class="code-block-header__lang">' + (lang || 'code') + '</span>' +
        '<button class="code-block-header__copy">&#128203; ' + copyLabel + '</button>';

      // Insert before the table
      var table = block.querySelector('table');
      if (table) {
        block.insertBefore(header, table);
      }

      // Copy button handler
      var copyBtn = header.querySelector('.code-block-header__copy');
      copyBtn.addEventListener('click', function () {
        var codeEl = block.querySelector('.code pre');
        if (!codeEl) return;
        var text = codeEl.textContent;

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            copyBtn.innerHTML = '&#10003; ' + copiedLabel;
            copyBtn.classList.add('code-block-header__copy--done');
            setTimeout(function () {
              copyBtn.innerHTML = '&#128203; ' + copyLabel;
              copyBtn.classList.remove('code-block-header__copy--done');
            }, 2000);
          });
        } else {
          // Fallback
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          copyBtn.innerHTML = '&#10003; ' + copiedLabel;
          copyBtn.classList.add('code-block-header__copy--done');
          setTimeout(function () {
            copyBtn.innerHTML = '&#128203; ' + copyLabel;
            copyBtn.classList.remove('code-block-header__copy--done');
          }, 2000);
        }
      });
    });
  }

  // ── Init ──────────────────────────────────────────────
  function init() {
    setupPersonalCards();
    setupChipFlip();
    setupRulesOverlay();
    setupPersonalCardFlip();
    setupStageButtons();
    setupNavScroll();
    setupSearch();
    setupScrollReveal();
    setupCardDraw();
    setupShuffle();
    setupFanReset();
    setupReturnDetection();
    setupTocScrollspy();
    setupCodeBlocks();
    syncActiveNav();
    checkCardInFlight();
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
