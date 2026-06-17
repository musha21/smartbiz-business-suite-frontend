import { useEffect } from 'react';

export default function useEnterKeyNavigation() {
  useEffect(() => {
    const handleEnterKey = (e) => {
      // Intercept only the Enter key
      if (e.key !== 'Enter') return;

      const target = e.target;

      // Target must be an INPUT or SELECT element
      const isFormInput = target.tagName === 'INPUT' || target.tagName === 'SELECT';
      if (!isFormInput) return;

      // Ignore submit, button, checkbox, radio and reset types
      if (
        target.type === 'submit' ||
        target.type === 'button' ||
        target.type === 'reset' ||
        target.type === 'checkbox' ||
        target.type === 'radio'
      ) return;

      // If a local keydown listener already called e.preventDefault(), do not override it
      if (e.defaultPrevented) return;

      // --- Scope detection -------------------------------------------------
      // Priority 1: if focus is inside an open modal, restrict navigation to
      // that modal only so Enter can never escape a popup.
      const modalContainer = target.closest('.modal-content');

      // Priority 2: fall back to the owning <form>, a .form-container, or document
      const container =
        modalContainer ||
        target.form ||
        target.closest('form') ||
        target.closest('.form-container') ||
        document;

      if (!container) return;
      // ----------------------------------------------------------------------

      // All visible, enabled, non-hidden focusable fields within the scope
      const selector = [
        'input:not([disabled]):not([readonly]):not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="checkbox"]):not([type="radio"])',
        'select:not([disabled])',
        'textarea:not([disabled])',
        '[tabindex="0"]:not(button)',
      ].join(', ');

      const elements = Array.from(container.querySelectorAll(selector)).filter(
        (el) => el.offsetWidth > 0 && el.offsetHeight > 0
      );

      const index = elements.indexOf(target);

      if (index > -1 && index < elements.length - 1) {
        e.preventDefault();
        elements[index + 1].focus();
      }
    };

    window.addEventListener('keydown', handleEnterKey, true); // capture phase so modal takes priority
    return () => window.removeEventListener('keydown', handleEnterKey, true);
  }, []);
}
