(() => {
  "use strict";

  function initBookingChoice() {
    const group = document.querySelector(".prenotazioni-scelta");
    if (!group) return;
    const buttons = group.querySelectorAll("button[aria-controls]");

    function select(active) {
      for (const button of buttons) {
        const selected = button === active;
        button.setAttribute("aria-pressed", String(selected));
        const panel = document.getElementById(button.getAttribute("aria-controls"));
        panel.classList.toggle("prenotazione-inattiva", !selected);
      }
    }

    for (const button of buttons) {
      button.addEventListener("click", () => select(button));
    }
    select(buttons[0]);
    group.hidden = false;
  }


  function initPorkQuantity() {
    const form = document.getElementById("form-mezzene");
    const select = document.getElementById("mezzene-quantita");
    const other = document.getElementById("quantita-altra");
    const details = document.getElementById("quantita-personalizzata");
    const whole = document.getElementById("maiali-interi");
    const half = document.getElementById("mezzena-extra");

    function update() {
      details.hidden = details.disabled = !other.selected;
      whole.min = half.checked ? "1" : "2";
    }

    other.disabled = false;
    select.addEventListener("change", update);
    half.addEventListener("change", update);
    window.addEventListener("pageshow", update);
    form.addEventListener("formdata", ({ formData }) => {
      if (!other.selected) return;
      const count = whole.valueAsNumber;
      const total = 2 * count + Number(half.checked);
      const description = count === 1 ? "1 maiale intero" : count + " maiali interi";
      formData.set("quantita", description + (half.checked ? " e mezzo" : "") + " (" + total + " mezzene)");
    });
    update();
  }


  function initSalumiForm() {
    const form = document.getElementById("form-salumi");
    if (!form) return;

    const quantities = Array.from(form.querySelectorAll(".form-product-list input"));
    const error = document.getElementById("salumi-quantita-errore");
    const hasProduct = () => quantities.some(input => input.valueAsNumber > 0);

    form.addEventListener("submit", event => {
      if (hasProduct()) return;

      event.preventDefault();
      error.hidden = false;
      quantities[0].setAttribute("aria-describedby", error.id);
      quantities[0].focus();
    });

    form.addEventListener("input", () => {
      if (!error.hidden && hasProduct()) {
        error.hidden = true;
        quantities[0].removeAttribute("aria-describedby");
      }
    });

    form.querySelector('button[type="submit"]').disabled = false;
  }

  function preventDuplicateSubmissions() {
    for (const form of document.querySelectorAll('form[action^="https://formsubmit.co/"]')) {
      const button = form.querySelector('button[type="submit"]');
      const label = button.textContent;
      let resetTimer;

      function resetButton() {
        clearTimeout(resetTimer);
        resetTimer = undefined;
        button.disabled = false;
        button.textContent = label;
      }

      form.addEventListener("submit", event => {
        if (event.defaultPrevented) return;
        if (resetTimer !== undefined) {
          event.preventDefault();
          return;
        }

        button.disabled = true;
        button.textContent = "Invio in corso…";
        // Consenti un nuovo tentativo se la navigazione viene interrotta.
        resetTimer = setTimeout(resetButton, 15000);
      });

      window.addEventListener("pageshow", resetButton);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initBookingChoice();
    initPorkQuantity();
    initSalumiForm();
    preventDuplicateSubmissions();
  });

})();   // Fin del IIFE