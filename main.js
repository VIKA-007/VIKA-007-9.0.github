'use strict';

window.addEventListener('DOMContentLoaded', function () {

  /* =========================================================
     1. МОБИЛЬНОЕ МЕНЮ (анимация через CSS-transition + класс)
     ========================================================= */
  var burger = document.getElementById('burger');
  var navList = document.getElementById('navList');

  burger.addEventListener('click', function () {
    var isOpen = navList.classList.toggle('is-open');
    burger.classList.toggle('is-active', isOpen);
    burger.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
  });

  // Закрытие мобильного меню при клике по ссылке
  navList.addEventListener('click', function (e) {
    if (e.target.tagName === 'A' && navList.classList.contains('is-open')) {
      navList.classList.remove('is-open');
      burger.classList.remove('is-active');
    }
  });

  /* =========================================================
     2. ПЛАВНАЯ ПРОКРУТКА ПО ЯКОРЯМ + HISTORY API
     ========================================================= */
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

  // Кнопка «Назад» браузера корректно скроллит к секции
  window.addEventListener('popstate', function (e) {
    var hash = (e.state && e.state.hash) || window.location.hash || '#hero';
    var target = document.querySelector(hash);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });

  /* =========================================================
     3. СОХРАНЕНИЕ ПОЛЕЙ ФОРМЫ В LOCALSTORAGE
     ========================================================= */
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

  /* =========================================================
     4. ОТПРАВКА ФОРМЫ ЧЕРЕЗ FETCH БЕЗ ПЕРЕЗАГРУЗКИ
     ========================================================= */
  var submitBtn = document.getElementById('submitBtn');
  var btnText   = submitBtn.querySelector('.btn__text');
  var spinner   = submitBtn.querySelector('.btn__spinner');
  var statusEl  = document.getElementById('formStatus');

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // Простая валидация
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

    // Блокировка кнопки + спиннер
    submitBtn.disabled = true;
    btnText.textContent = 'Отправка...';
    spinner.hidden = false;

    var formData = new FormData(form);
    formData.append('service', 'muzshop');

    // Отправка на сервис форм (пример Formspree; замените на свой из заданий)
    fetch('https://formspree.io/f/ВАШ_ID_СЕРВИСА', {
      method: 'POST',
      body: formData,
      headers: { 'Accept': 'application/json' }
    })
    .then(function (response) {
      if (!response.ok) throw new Error('Сетевая ошибка: ' + response.status);
      statusEl.textContent = 'Спасибо! Ваше сообщение отправлено.';
      statusEl.classList.add('form__status--success');
      form.reset();
      fields.forEach(function (id) { localStorage.removeItem('muzshop_' + id); });
    })
    .catch(function (err) {
      console.error(err);
      statusEl.textContent =
        'Не удалось отправить сообщение. Попробуйте отправить форму ещё раз.';
      statusEl.classList.add('form__status--error');
    })
    .finally(function () {
      // Разблокировка кнопки + скрытие спиннера
      submitBtn.disabled = false;
      btnText.textContent = 'Отправить';
      spinner.hidden = true;
    });
  });

  /* =========================================================
     5. АНИМАЦИЯ ПОЯВЛЕНИЯ КАТАЛОГА НА REQUESTANIMATIONFRAME
     ========================================================= */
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
        if (progress < 1) {
          window.requestAnimationFrame(step);
        }
      }

      setTimeout(function () {
        window.requestAnimationFrame(step);
      }, i * 120);
    });
  }

  // Запуск анимации при первом появлении секции каталога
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

});
