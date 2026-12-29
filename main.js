'use strict';

window.addEventListener('DOMContentLoaded', function () {

  /* ========== 1. МОБИЛЬНОЕ МЕНЮ ========== */
  var burger = document.getElementById('burger');
  var navList = document.getElementById('navList');

  burger.addEventListener('click', function () {
    var isOpen = navList.classList.toggle('is-open');
    burger.classList.toggle('is-active', isOpen);
    burger.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
  });

  navList.addEventListener('click', function (e) {
    if (e.target.tagName === 'A' && navList.classList.contains('is-open')) {
      navList.classList.remove('is-open');
      burger.classList.remove('is-active');
    }
  });

  /* ========== 2. ЯКОРЯ + HISTORY API ========== */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var href = link.getAttribute('href');
      if (href.length > 1) {
        e.preventDefault();
        var target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
          history.pushState({ hash: href }, '', href);
        }
      }
    });
  });

  window.addEventListener('popstate', function (e) {
    var hash = (e.state && e.state.hash) || window.location.hash || '#hero';
    var target = document.querySelector(hash);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });

  /* ========== 3. LOCALSTORAGE ДЛЯ ФОРМЫ ========== */
  var form = document.getElementById('contactForm');
  var fields = ['name', 'email', 'message'];

  fields.forEach(function (id) {
    var el = document.getElementById(id);
    var saved = localStorage.getItem('muzshop_' + id);
    if (saved !== null) el.value = saved;
    el.addEventListener('input', function () {
      localStorage.setItem('muzshop_' + id, el.value);
    });
  });

 
    /* ========== 4. ОТПРАВКА ФОРМЫ ========== */
  var submitBtn = document.getElementById('submitBtn');
  var btnText   = submitBtn.querySelector('.btn__text');
  var spinner   = submitBtn.querySelector('.btn__spinner');
  var statusEl  = document.getElementById('formStatus');

  // Гарантированно прячем спиннер при загрузке страницы
  spinner.hidden = true;

  function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    btnText.textContent = isLoading ? 'Отправка...' : 'Отправить';
    spinner.hidden = !isLoading;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var name    = document.getElementById('name').value.trim();
    var email   = document.getElementById('email').value.trim();
    var message = document.getElementById('message').value.trim();

    statusEl.textContent = '';
    statusEl.className = 'form__status';

    if (!name || !email || !message) {
      statusEl.textContent = 'Пожалуйста, заполните все поля.';
      statusEl.classList.add('form__status--error');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      statusEl.textContent = 'Введите корректный email.';
      statusEl.classList.add('form__status--error');
      return;
    }

    setLoading(true);

    // Таймаут 10 секунд — чтобы не висеть вечно
    var controller = new AbortController();
    var timeoutId = setTimeout(function () { controller.abort(); }, 10000);

    var formData = new FormData(form);
    formData.append('service', 'muzshop');

    // ВАЖНО: замените на свой реальный ID
    var FORM_URL = 'https://formspree.io/f/ВАШ_ID_СЕРВИСА';

    fetch(FORM_URL, {
      method: 'POST',
      body: formData,
      headers: { 'Accept': 'application/json' },
      signal: controller.signal
    })
    .then(function (response) {
      clearTimeout(timeoutId);
      if (!response.ok) {
        throw new Error('HTTP ' + response.status);
      }
      return response.json().catch(function () { return {}; });
    })
    .then(function () {
      statusEl.textContent = 'Спасибо! Ваше сообщение отправлено.';
      statusEl.classList.add('form__status--success');
      form.reset();
      fields.forEach(function (id) { localStorage.removeItem('muzshop_' + id); });
    })
    .catch(function (err) {
      clearTimeout(timeoutId);
      console.error('Ошибка отправки формы:', err);
      if (err.name === 'AbortError') {
        statusEl.textContent = 'Сервер не отвечает. Попробуйте отправить форму ещё раз.';
      } else {
        statusEl.textContent = 'Не удалось отправить сообщение. Попробуйте отправить форму ещё раз.';
      }
      statusEl.classList.add('form__status--error');
    })
    .finally(function () {
      setLoading(false);   // <-- спиннер гаснет ВСЕГДА
    });
  });

  /* ========== 5. АНИМАЦИЯ КАРТОЧЕК НА RAF ========== */
  var cards = document.querySelectorAll('.card');

  function animateCards() {
    cards.forEach(function (card, i) {
      var start = null;
      card.style.opacity = '0';
      card.style.transform = 'translateY(30px)';

      function step(timestamp) {
        if (!start) start = timestamp;
        var progress = Math.min((timestamp - start) / 500, 1);
        card.style.opacity = String(progress);
        card.style.transform = 'translateY(' + (30 * (1 - progress)) + 'px)';
        if (progress < 1) window.requestAnimationFrame(step);
      }
      setTimeout(function () { window.requestAnimationFrame(step); }, i * 120);
    });
  }

  var catalogSection = document.getElementById('catalog');
  var animated = false;

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !animated) {
          animated = true;
          animateCards();
          observer.disconnect();
        }
      });
    }, { threshold: 0.2 });
    observer.observe(catalogSection);
  } else {
    animateCards();
  }

  /* ========== 6. СЛАЙДЕРЫ В КАРТОЧКАХ ========== */
  document.querySelectorAll('[data-slider]').forEach(function (slider) {
    var track  = slider.querySelector('.slider__track');
    var slides = slider.querySelectorAll('.slider__slide');
    var prev   = slider.querySelector('.slider__btn--prev');
    var next   = slider.querySelector('.slider__btn--next');
    var dotsEl = slider.querySelector('.slider__dots');
    var index  = 0;
    var total  = slides.length;

    // Создаём точки-индикаторы
    for (var i = 0; i < total; i++) {
      var dot = document.createElement('button');
      dot.className = 'slider__dot' + (i === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', 'Слайд ' + (i + 1));
      dot.dataset.index = i;
      dotsEl.appendChild(dot);
    }
    var dots = dotsEl.querySelectorAll('.slider__dot');

    function goTo(newIndex) {
      index = (newIndex + total) % total;
      track.style.transform = 'translateX(' + (-index * 100) + '%)';
      dots.forEach(function (d, i) {
        d.classList.toggle('is-active', i === index);
      });
    }

    prev.addEventListener('click', function () { goTo(index - 1); });
    next.addEventListener('click', function () { goTo(index + 1); });
    dotsEl.addEventListener('click', function (e) {
      if (e.target.classList.contains('slider__dot')) {
        goTo(Number(e.target.dataset.index));
      }
    });

    // Свайп на мобильных
    var touchStartX = 0;
    slider.addEventListener('touchstart', function (e) {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    slider.addEventListener('touchend', function (e) {
      var diff = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(diff) > 40) goTo(diff < 0 ? index + 1 : index - 1);
    }, { passive: true });
  });

});
