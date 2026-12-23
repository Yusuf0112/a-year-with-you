
/* A Year With You: memories gallery */
(function () {
  "use strict";

  var content = window.CONTENT || {};
  var gallery = document.getElementById("memory-gallery");

  if (!gallery) return;

  var cards = gallery.querySelectorAll(".memory-card");

  function setText(selector, value, fallback) {
    var element = selector;
    if (!element) return;

    if (typeof value === "string" && value.trim()) {
      element.textContent = value;
    } else if (fallback) {
      element.textContent = fallback;
    }
  }

  function setupMemoryCards() {
    var memories = Array.isArray(content.memories)
      ? content.memories
      : [];

    cards.forEach(function (card, index) {
      var memory = memories[index] || {};
      var image = card.querySelector("img");
      var title = card.querySelector("h3");
      var date = card.querySelector("time");
      var story = card.querySelector("figcaption p:last-child");

      setText(title, memory.title);
      setText(date, memory.date);
      setText(story, memory.story);

      if (image) {
        image.addEventListener("error", function () {
          image.classList.add("image-missing");
          image.alt = "Foto kenangan " + (index + 1) + " belum tersedia";
        }, { once: true });

        image.addEventListener("load", function () {
          image.classList.remove("image-missing");
        }, { once: true });
      }

      card.setAttribute("data-memory-index", String(index + 1));
    });
  }

  setupMemoryCards();
})();
