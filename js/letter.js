
/* A Year With You: interactive love letter */
(function () {
  "use strict";

  var envelope = document.getElementById("envelope");
  var openButton = document.getElementById("open-letter");
  var letter = document.getElementById("love-letter");

  if (!envelope || !openButton || !letter) return;

  // Prepare the letter in its closed state.
  letter.setAttribute("aria-hidden", "true");
  letter.setAttribute("inert", "");

  function openLetter() {
    if (envelope.classList.contains("is-open")) return;

    // Reveal the letter and hide the envelope button.
    envelope.classList.add("is-open");
    openButton.setAttribute("aria-expanded", "true");
    openButton.hidden = true;

    letter.removeAttribute("inert");
    letter.setAttribute("aria-hidden", "false");

    // Move keyboard focus to the revealed letter.
    window.setTimeout(function () {
      letter.focus();
    }, 950);
  }

  openButton.addEventListener("click", openLetter);

  // Show the button after JavaScript is ready.
  openButton.hidden = false;
})();
