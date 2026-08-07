/**
 * script.js — інтерактивність та анімації GreenShop.
 *
 * Складові:
 * 1. Reveal-анімація секцій при скролі (IntersectionObserver)
 * 2. Подвійний слайдер "Price Range"
 * 3. Дропдаун сортування каталогу
 * 4. Перемикання табів (All Plants / New Arrivals / Sale)
 * 5. Швидкі дії на картці товару (кошик / обране / перегляд) + бейдж-лічильник
 * 6. Форма підписки на розсилку
 * 7. Кнопка "Нагору" (back-to-top), що з'являється при скролі
 * 8. Toast-повідомлення
 */

document.addEventListener('DOMContentLoaded', function () {

  /* ============ 1. REVEAL-АНІМАЦІЯ ПРИ СКРОЛІ ============ */
  const revealEls = document.querySelectorAll('.reveal');

  if (revealEls.length && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    // Фолбек для старих браузерів без IntersectionObserver
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* ============ 2. PRICE RANGE — ПОДВІЙНИЙ СЛАЙДЕР ============ */
  const priceSlider = document.getElementById('priceSlider');

  if (priceSlider) {
    const minInput = document.getElementById('priceMin');
    const maxInput = document.getElementById('priceMax');
    const rangeEl = document.getElementById('priceSliderRange');
    const valueMinEl = document.getElementById('priceValueMin');
    const valueMaxEl = document.getElementById('priceValueMax');
    const sliderMin = parseInt(priceSlider.dataset.min, 10);
    const sliderMax = parseInt(priceSlider.dataset.max, 10);
    const gap = 20; // мінімальна відстань між повзунками, щоб вони не "злипались"

    function updateSlider() {
      let minVal = parseInt(minInput.value, 10);
      let maxVal = parseInt(maxInput.value, 10);

      if (maxVal - minVal < gap) {
        // не дозволяємо повзункам перетнутись — зсуваємо той, який щойно рухали
        if (this === minInput) {
          minVal = maxVal - gap;
          minInput.value = minVal;
        } else {
          maxVal = minVal + gap;
          maxInput.value = maxVal;
        }
      }

      const percentMin = ((minVal - sliderMin) / (sliderMax - sliderMin)) * 100;
      const percentMax = ((maxVal - sliderMin) / (sliderMax - sliderMin)) * 100;

      rangeEl.style.left = percentMin + '%';
      rangeEl.style.right = 100 - percentMax + '%';

      valueMinEl.textContent = '$' + minVal;
      valueMaxEl.textContent = '$' + maxVal;
    }

    minInput.addEventListener('input', updateSlider);
    maxInput.addEventListener('input', updateSlider);
    updateSlider();

    const filterButton = document.getElementById('filterButton');
    if (filterButton) {
      filterButton.addEventListener('click', function () {
        showToast('Фільтр застосовано: ' + valueMinEl.textContent + ' – ' + valueMaxEl.textContent);
      });
    }
  }

  /* ============ 3. ДРОПДАУН СОРТУВАННЯ ============ */
  const sortDropdown = document.getElementById('sortDropdown');

  if (sortDropdown) {
    const sortButton = document.getElementById('sortButton');
    const sortValue = document.getElementById('sortValue');
    const sortMenu = document.getElementById('sortMenu');

    sortButton.addEventListener('click', function (e) {
      e.stopPropagation();
      sortDropdown.classList.toggle('is-open');
    });

    sortMenu.querySelectorAll('li').forEach(function (item) {
      item.addEventListener('click', function () {
        sortMenu.querySelectorAll('li').forEach(function (li) {
          li.classList.remove('is-active');
        });
        item.classList.add('is-active');
        sortValue.textContent = item.dataset.value;
        sortDropdown.classList.remove('is-open');
      });
    });

    // клік будь-де поза дропдауном — закриває його
    document.addEventListener('click', function () {
      sortDropdown.classList.remove('is-open');
    });
  }

  /* ============ 4. ТАБИ КАТАЛОГУ (All Plants / New Arrivals / Sale) ============ */
  const productTabs = document.getElementById('productTabs');

  if (productTabs) {
    const tabs = productTabs.querySelectorAll('li');
    const cards = document.querySelectorAll('#productsGrid .product-card');

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) {
          t.classList.remove('is-active');
        });
        tab.classList.add('is-active');

        const target = tab.dataset.tab;

        cards.forEach(function (card) {
          const cardTabs = card.dataset.tab.split(' ');
          const show = target === 'all' || cardTabs.indexOf(target) !== -1;

          if (show) {
            card.style.display = '';
            // невелика "поява" картки при фільтрації
            card.style.animation = 'none';
            // форсуємо reflow, щоб анімація перезапустилась
            void card.offsetWidth;
            card.style.animation = 'cardFadeIn 0.4s ease';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  /* ============ 5. ШВИДКІ ДІЇ НА КАРТЦІ ТОВАРУ ============ */
  const cartBadge = document.getElementById('cartBadge');
  let cartCount = 0;

  document.querySelectorAll('.product-card__action').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      const action = btn.dataset.action;
      const card = btn.closest('.product-card');
      const title = card ? card.querySelector('.product-card__title').textContent : 'Товар';

      if (action === 'cart') {
        cartCount += 1;
        if (cartBadge) {
          cartBadge.textContent = cartCount;
          cartBadge.classList.remove('is-bumped');
          void cartBadge.offsetWidth;
          cartBadge.classList.add('is-bumped');
        }
        showToast(title + ' додано в кошик');
      }

      if (action === 'wishlist') {
        btn.classList.toggle('is-active');
        showToast(
          btn.classList.contains('is-active')
            ? title + ' додано в обране'
            : title + ' прибрано з обраного'
        );
      }

      if (action === 'view') {
        showToast('Швидкий перегляд: ' + title);
      }
    });
  });

  /* ============ 6. ФОРМА ПІДПИСКИ НА РОЗСИЛКУ ============ */
  const newsletterForm = document.getElementById('newsletterForm');

  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = document.getElementById('newsletterInput');
      const note = newsletterForm.closest('.newsletter').querySelector('.newsletter__note');
      const originalNote = note.textContent;

      if (!input.value) {
        return;
      }

      newsletterForm.closest('.newsletter').classList.add('is-success');
      note.textContent = 'Дякуємо! Лист із підтвердженням надіслано на ' + input.value;
      input.value = '';

      setTimeout(function () {
        newsletterForm.closest('.newsletter').classList.remove('is-success');
        note.textContent = originalNote;
      }, 4000);
    });
  }

  /* ============ 7. BACK-TO-TOP ============ */
  const backToTop = document.getElementById('backToTop');

  if (backToTop) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 500) {
        backToTop.classList.add('is-visible');
      } else {
        backToTop.classList.remove('is-visible');
      }
    });

    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ============ 8. TOAST-ПОВІДОМЛЕННЯ ============ */
  let toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add('is-visible');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2200);
  }

});
