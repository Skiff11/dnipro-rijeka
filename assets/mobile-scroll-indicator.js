/* Dnipro Rijeka — unobtrusive mobile page scroll indicator.
   Visual-only overlay: never intercepts touches or changes native scrolling. */
(function () {
  'use strict';
  const mobileQuery = window.matchMedia('(max-width: 820px), (hover: none) and (pointer: coarse)');
  let indicator = null;
  let thumb = null;
  let hideTimer = null;
  let framePending = false;
  let lastY = 0;

  function getScrollPosition() {
    return Math.max(0, window.scrollY || document.scrollingElement?.scrollTop || 0);
  }

  function updatePosition() {
    framePending = false;
    if (!indicator || !thumb || !mobileQuery.matches) return false;

    const root = document.scrollingElement || document.documentElement;
    const viewport = window.innerHeight || root.clientHeight;
    const totalHeight = Math.max(root.scrollHeight, document.body?.scrollHeight || 0);
    const scrollDistance = Math.max(0, totalHeight - viewport);
    const track = indicator.clientHeight;
    if (scrollDistance < 3 || track < 40) {
      indicator.classList.remove('is-visible');
      return false;
    }

    const thumbHeight = Math.max(28, Math.min(track, track * viewport / totalHeight));
    const progress = Math.min(1, Math.max(0, getScrollPosition() / scrollDistance));
    thumb.style.height = thumbHeight.toFixed(1) + 'px';
    thumb.style.transform = 'translate3d(0,' + ((track - thumbHeight) * progress).toFixed(1) + 'px,0)';
    return true;
  }

  function scheduleUpdate() {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(updatePosition);
  }

  function onScroll() {
    if (!mobileQuery.matches || !indicator) return;
    const y = getScrollPosition();
    if (Math.abs(y - lastY) < 0.5) return;
    lastY = y;
    scheduleUpdate();
    indicator.classList.add('is-visible');
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(function () {
      indicator.classList.remove('is-visible');
    }, 600);
  }

  function onModeChange() {
    if (!indicator) return;
    if (!mobileQuery.matches) {
      indicator.classList.remove('is-visible');
      window.clearTimeout(hideTimer);
    }
    lastY = getScrollPosition();
    scheduleUpdate();
  }

  function init() {
    if (!document.body || document.getElementById('dn-mobile-scroll-indicator')) return;
    indicator = document.createElement('div');
    indicator.id = 'dn-mobile-scroll-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    thumb = document.createElement('div');
    thumb.className = 'dn-mobile-scroll-thumb';
    indicator.appendChild(thumb);
    document.body.appendChild(indicator);
    document.documentElement.classList.add('dn-mobile-scroll-enhanced');

    lastY = getScrollPosition();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onModeChange, { passive: true });
    window.visualViewport?.addEventListener('resize', scheduleUpdate, { passive: true });
    mobileQuery.addEventListener?.('change', onModeChange);
    scheduleUpdate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
