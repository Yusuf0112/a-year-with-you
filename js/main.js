/* Shared behaviour for all pages */
(function () {
  "use strict";

  var content = window.CONTENT || {};
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function lookup(path) {
    return path.split(".").reduce(function (value, key) {
      return value == null ? value : value[key];
    }, content);
  }

  /* Storage can be blocked, so failures are ignored */
  function save(key, value) {
    try { sessionStorage.setItem(key, value); } catch (e) {}
  }
  function load(key) {
    try { return sessionStorage.getItem(key); } catch (e) { return null; }
  }

  function fillContent() {
    document.querySelectorAll("[data-content]").forEach(function (el) {
      var value = lookup(el.dataset.content);
      if (typeof value === "string") el.textContent = value;
    });
    document.querySelectorAll("[data-content-src]").forEach(function (el) {
      var value = lookup(el.dataset.contentSrc);
      if (value && value !== el.getAttribute("src")) el.src = value;
    });
  }

  function setupPortrait() {
    var img = document.querySelector(".hero-image");
    if (!img) return;
    function missing() { img.parentElement.classList.add("is-missing"); }
    img.addEventListener("error", missing);
    if (img.complete && !img.naturalWidth) missing();
  }

  function setupMenu() {
    var button = document.getElementById("nav-toggle");
    if (!button) return;
    function setOpen(open) { button.setAttribute("aria-expanded", String(open)); }
    button.hidden = false;
    button.addEventListener("click", function () {
      setOpen(button.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        button.focus();
      }
    });
  }

  function setupMusic() {
    var audio = document.getElementById("bg-music");
    var button = document.getElementById("music-toggle");
    if (!audio || !button) return;
    if (content.musicPath) audio.src = content.musicPath;
    audio.volume = 0.5;
    button.hidden = false;

    var resumeAt = parseFloat(load("musicTime")) || 0;
    if (resumeAt) {
      audio.addEventListener("loadedmetadata", function () {
        audio.currentTime = resumeAt;
      }, { once: true });
    }

    function update() {
      var playing = !audio.paused;
      button.textContent = playing ? "Pause music" : "Play music";
      button.setAttribute("aria-pressed", String(playing));
    }
    function play() {
      var attempt = audio.play();
      if (attempt) attempt.catch(update); /* autoplay may be blocked */
    }

    button.addEventListener("click", function () {
      if (audio.paused) {
        save("musicOn", "1");
        play();
      } else {
        save("musicOn", "0");
        audio.pause();
      }
    });
    audio.addEventListener("play", update);
    audio.addEventListener("pause", update);
    audio.addEventListener("error", function () {
      button.textContent = "Music unavailable";
      button.disabled = true;
    });
    window.addEventListener("pagehide", function () {
      if (audio.currentTime) save("musicTime", audio.currentTime);
    });

    if (load("musicOn") === "1") play();
  }

  function setupParticles() {
    if (reduceMotion) return;
    var layer = document.createElement("div");
    layer.className = "particles";
    layer.setAttribute("aria-hidden", "true");
    var total = window.innerWidth < 720 ? 12 : 24;
    for (var i = 0; i < total; i++) {
      var dot = document.createElement("span");
      dot.className = i % 6 === 0 ? "particle petal" : "particle";
      dot.style.left = Math.random() * 100 + "%";
      dot.style.animationDelay = -Math.random() * 18 + "s";
      dot.style.animationDuration = 14 + Math.random() * 12 + "s";
      layer.appendChild(dot);
    }
    document.body.appendChild(layer);
  }

  function setupTransitions() {
    if (reduceMotion) return;
    document.addEventListener("click", function (event) {
      var link = event.target.closest("a[href]");
      if (!link || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
          link.target || link.getAttribute("href").charAt(0) === "#" ||
          !/\.html$/.test(link.getAttribute("href"))) return;
      event.preventDefault();
      document.body.classList.add("is-leaving");
      setTimeout(function () { window.location.href = link.href; }, 350);
    });
    /* Restore the page when returning with the Back button */
    window.addEventListener("pageshow", function () {
      document.body.classList.remove("is-leaving");
    });
  }

  fillContent();
  setupPortrait();
  setupMenu();
  setupMusic();
  setupParticles();
  setupTransitions();
})();
