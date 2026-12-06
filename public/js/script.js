// Bootstrap client-side validation
(() => {
  'use strict';
  const forms = document.querySelectorAll('.needs-validation');
  Array.from(forms).forEach((form) => {
    form.addEventListener(
      'submit',
      (event) => {
        if (!form.checkValidity()) {
          event.preventDefault();
          event.stopPropagation();
        }
        form.classList.add('was-validated');
      },
      false
    );
  });
})();

// Persistent Wishlist (localStorage)
document.addEventListener('DOMContentLoaded', () => {
  const WISHLIST_KEY = 'finder_wishlist';
  let savedIds = [];
  try {
    savedIds = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
  } catch {
    savedIds = [];
  }

  document.querySelectorAll('.hf-wishlist-btn').forEach((btn) => {
    const id = btn.dataset.id;
    if (id && savedIds.includes(id)) {
      btn.classList.add('saved');
      const icon = btn.querySelector('i');
      if (icon) {
        icon.classList.remove('fa-regular');
        icon.classList.add('fa-solid');
      }
    }

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const targetId = btn.dataset.id;
      if (!targetId) return;

      const icon = btn.querySelector('i');
      if (savedIds.includes(targetId)) {
        savedIds = savedIds.filter((item) => item !== targetId);
        btn.classList.remove('saved');
        if (icon) {
          icon.classList.remove('fa-solid');
          icon.classList.add('fa-regular');
        }
      } else {
        savedIds.push(targetId);
        btn.classList.add('saved');
        if (icon) {
          icon.classList.remove('fa-regular');
          icon.classList.add('fa-solid');
        }
      }
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(savedIds));
    });
  });
});
