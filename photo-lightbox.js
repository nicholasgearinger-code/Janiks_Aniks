/* Shared photo viewer for Janiks Aniks story and published product galleries. */
(function () {
  'use strict';
  var overlay = null, photo = null, caption = null, counter = null;
  var previous = null, next = null, closeButton = null;
  var photos = [], position = 0, focusBeforeOpen = null, touchStart = null;
  var isOpen = false;

  function visibleImage(img) {
    return img && img.complete !== false && img.naturalWidth !== 0 && !img.closest('[hidden]');
  }
  function entry(img, label) {
    return { src: img.currentSrc || img.src, alt: img.alt || label || 'Janiks Aniks photo',
      caption: label || img.alt || 'Janiks Aniks photo' };
  }
  function makeButton(label, symbol, name) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'ja-lightbox-' + name;
    button.setAttribute('aria-label', label);
    button.textContent = symbol;
    return button;
  }
  function build() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 'ja-lightbox';
    overlay.hidden = true;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Enlarged photo viewer');
    var panel = document.createElement('div');
    panel.className = 'ja-lightbox-panel';
    var stage = document.createElement('div');
    stage.className = 'ja-lightbox-stage';
    photo = document.createElement('img');
    photo.className = 'ja-lightbox-photo';
    photo.alt = '';
    photo.decoding = 'async';
    previous = makeButton('Previous photo', '‹', 'previous');
    next = makeButton('Next photo', '›', 'next');
    closeButton = makeButton('Close enlarged photo', '×', 'close');
    var foot = document.createElement('div');
    foot.className = 'ja-lightbox-footer';
    caption = document.createElement('p');
    caption.id = 'ja-lightbox-caption';
    caption.className = 'ja-lightbox-caption';
    counter = document.createElement('span');
    counter.className = 'ja-lightbox-counter';
    foot.append(caption, counter);
    stage.append(photo, previous, next);
    panel.append(closeButton, stage, foot);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);
    previous.addEventListener('click', function () { move(-1); });
    next.addEventListener('click', function () { move(1); });
    closeButton.addEventListener('click', dismiss);
    overlay.addEventListener('click', function (event) { if (event.target === overlay) dismiss(); });
    stage.addEventListener('touchstart', function (event) {
      if (event.touches.length !== 1) { touchStart = null; return; }
      touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    }, { passive: true });
    stage.addEventListener('touchend', function (event) {
      if (!touchStart || !event.changedTouches.length) return;
      var dx = event.changedTouches[0].clientX - touchStart.x;
      var dy = event.changedTouches[0].clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) move(dx < 0 ? 1 : -1);
    }, { passive: true });
  }
  function render() {
    if (!photos.length) return;
    var item = photos[position];
    photo.src = item.src;
    photo.alt = item.alt;
    caption.textContent = item.caption;
    counter.textContent = photos.length > 1 ? (position + 1) + ' / ' + photos.length : '';
    previous.hidden = next.hidden = photos.length < 2;
  }
  function show(items, index) {
    var safe = (items || []).filter(function (item) { return item && item.src && /^https?:|^\/|^[^.][^:]*\.(?:png|jpe?g|webp|gif|avif)(?:\?.*)?$/i.test(item.src); });
    if (!safe.length) return;
    build();
    photos = safe;
    position = Math.max(0, Math.min(Number(index) || 0, photos.length - 1));
    focusBeforeOpen = document.activeElement;
    isOpen = true;
    overlay.hidden = false;
    document.documentElement.classList.add('ja-lightbox-open');
    render();
    closeButton.focus();
  }
  function move(amount) {
    if (!isOpen || photos.length < 2) return;
    position = (position + amount + photos.length) % photos.length;
    render();
  }
  function dismiss() {
    if (!isOpen) return;
    isOpen = false;
    overlay.hidden = true;
    photo.removeAttribute('src');
    document.documentElement.classList.remove('ja-lightbox-open');
    if (focusBeforeOpen && focusBeforeOpen.isConnected && typeof focusBeforeOpen.focus === 'function') focusBeforeOpen.focus();
  }
  function galleryEntries() {
    return Array.prototype.slice.call(document.querySelectorAll('.ja-story-photo:not([hidden]) img'))
      .filter(visibleImage).map(function (img) {
        var fig = img.closest('figure');
        var label = fig && fig.querySelector('figcaption');
        return entry(img, label ? label.textContent.trim() : '');
      });
  }
  function productEntries() {
    var main = document.querySelector('#product-photo img');
    if (!main || !visibleImage(main)) return [];
    var all = [main].concat(Array.prototype.slice.call(document.querySelectorAll('#product-thumbnails img')));
    var seen = new Set();
    return all.filter(function (img) {
      var src = img.currentSrc || img.src;
      if (!src || seen.has(src)) return false;
      seen.add(src);
      return true;
    }).map(function (img, i) {
      var name = document.querySelector('#product-name');
      return entry(img, (name ? name.textContent.trim() : 'Product') + (all.length > 1 ? ' · Photo ' + (i + 1) : ''));
    });
  }
  function launch(event) {
    if (isOpen) return;
    var story = event.target.closest('.ja-story-photo img');
    if (story) {
      var images = galleryEntries();
      var idx = images.findIndex(function (item) { return item.src === (story.currentSrc || story.src); });
      show(images, Math.max(0, idx));
      return;
    }
    var product = event.target.closest('#product-photo img');
    if (product) show(productEntries(), 0);
  }
  document.addEventListener('click', launch);
  document.addEventListener('keydown', function (event) {
    if (isOpen) {
      if (event.key === 'Escape') { event.preventDefault(); dismiss(); }
      else if (event.key === 'ArrowRight') { event.preventDefault(); move(1); }
      else if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); }
      else if (event.key === 'Tab') {
        var buttons = [closeButton, previous, next].filter(function (el) { return !el.hidden; });
        var i = buttons.indexOf(document.activeElement);
        if (event.shiftKey && (i === 0 || i === -1)) { event.preventDefault(); buttons[buttons.length - 1].focus(); }
        else if (!event.shiftKey && i === buttons.length - 1) { event.preventDefault(); buttons[0].focus(); }
      }
      return;
    }
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('.ja-story-photo img, #product-photo img')) {
      event.preventDefault(); launch({ target: event.target });
    }
  });
  function prepare() {
    document.querySelectorAll('.ja-story-photo img').forEach(function (img) {
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', 'Enlarge photo: ' + (img.alt || 'Janiks Aniks'));
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', prepare, { once: true });
  else prepare();
  var productContainer = document.getElementById('product-photo');
  if (productContainer && 'MutationObserver' in window) {
    var observer = new MutationObserver(function () {
      var img = productContainer.querySelector('img');
      if (img) {
        img.tabIndex = 0;
        img.setAttribute('role', 'button');
        img.setAttribute('aria-label', 'Enlarge product photo');
      }
    });
    observer.observe(productContainer, { childList: true });
  }
  window.JANIKS_LIGHTBOX = { open: show, close: dismiss };
})();
