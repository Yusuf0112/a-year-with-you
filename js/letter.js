
/* A Year With You: interactive love letter */
(function () {
  "use strict";

  var envelope = document.getElementById("envelope");
  var openButton = document.getElementById("open-letter");
  var letter = document.getElementById("love-letter");

  if (!envelope || !openButton || !letter) return;

  function openLetter() {
    if (envelope.classList.contains("is-open")) return;

    envelope.classList.add("is-open");
    openButton.setAttribute("aria-expanded", "true");
    openButton.textContent = "The Letter Is Open";
    openButton.disabled = true;

    letter.setAttribute("aria-hidden", "false");

    window.setTimeout(function () {
      letter.focus();
    }, 700);
  }

  letter.setAttribute("aria-hidden", "true");

  openButton.addEventListener("click", openLetter);

  openButton.hidden = false;
})();
