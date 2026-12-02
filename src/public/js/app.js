document.addEventListener('DOMContentLoaded', () => {
  const forms = document.querySelectorAll('form[data-confirm]');

  forms.forEach((form) => {
    form.addEventListener('submit', (event) => {
      const message = form.getAttribute('data-confirm') || '¿Confirmás la acción?';

      if (!window.confirm(message)) {
        event.preventDefault();
      }
    });
  });
});
