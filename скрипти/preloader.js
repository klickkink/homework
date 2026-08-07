/**
 * Прелоадер, керований JavaScript.
 *
 * Що робить скрипт:
 * 1. Знаходить на сторінці блок .preloader (і, за наявності, .page-reveal).
 * 2. Кожні 20мс збільшує змінну progress і виводить її в .preloader__percent —
 *    це і є "анімація числами", яку неможливо зробити на чистому CSS.
 * 3. Коли прогрес доходить до 100%, додає клас .preloader--hidden
 *    (це ховає прелоадер) і .page-reveal--visible (це показує контент).
 *    Сам перехід (плавне зникнення/появу) виконує CSS через transition,
 *    а МОМЕНТ і ШВИДКІСТЬ прогресу — JavaScript.
 *
 * Тривалість завантаження налаштовується атрибутом
 * data-duration="2500" (у мілісекундах) прямо в HTML на елементі .preloader.
 * Якщо атрибут не вказано — використовується значення за замовчуванням.
 */

document.addEventListener('DOMContentLoaded', function () {
  const preloader = document.getElementById('preloader');

  // Якщо на сторінці немає прелоадера — нічого робити не потрібно
  if (!preloader) {
    return;
  }

  const percentEl = preloader.querySelector('.preloader__percent');
  const content = document.querySelector('.page-reveal');

  const DEFAULT_DURATION = 2200; // мс
  const STEP_TIME = 20; // як часто оновлюємо прогрес, мс

  const duration = parseInt(preloader.dataset.duration, 10) || DEFAULT_DURATION;
  const totalSteps = duration / STEP_TIME;
  const increment = 100 / totalSteps;

  let progress = 0;

  const timer = setInterval(function () {
    progress += increment;

    if (progress >= 100) {
      progress = 100;
      clearInterval(timer);

      // Ховаємо прелоадер і показуємо контент — CSS-класи вмикають transition
      preloader.classList.add('preloader--hidden');
      if (content) {
        content.classList.add('page-reveal--visible');
      }

      // Прибираємо прелоадер з DOM остаточно після завершення transition,
      // щоб він не заважав кліком навіть у теорії
      preloader.addEventListener(
        'transitionend',
        function () {
          preloader.remove();
        },
        { once: true }
      );
    }

    if (percentEl) {
      percentEl.textContent = Math.floor(progress) + '%';
    }
  }, STEP_TIME);
});
