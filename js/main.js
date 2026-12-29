
/* A Year With You: shared behaviour for all pages */
(function () {
  "use strict";

  var content = window.CONTENT || {};
  var reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  function lookup(path) {
    return path.split(".").reduce(function (value, key) {
      return value == null ? value : value[key];
    }, content);
  }

  /* Storage helpers */
  function save(key, value) {
    try {
      sessionStorage.setItem(key, value);
    } catch (e) {}
  }

  function load(key) {
    try {
      return sessionStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  /* Dynamic page content */
  function fillContent() {
    document.querySelectorAll("[data-content]").forEach(function (el) {
      var value = lookup(el.dataset.content);
      if (typeof value === "string") {
        el.textContent = value;
      }
    });

    document.querySelectorAll("[data-content-src]").forEach(function (el) {
      var value = lookup(el.dataset.contentSrc);
      if (value && value !== el.getAttribute("src")) {
        el.src = value;
      }
    });
  }

  /* Portrait fallback */
  function setupPortrait() {
    var img = document.querySelector(".hero-image");
    if (!img) return;

    function missing() {
      img.parentElement.classList.add("is-missing");
    }

    img.addEventListener("error", missing);

    if (img.complete && !img.naturalWidth) {
      missing();
    }
  }

  /* Smooth photo-to-pixel-rose transformation */
  function setupRoseTransformation() {
    var container = document.getElementById("rose-animation");
    if (!container) return;

    var photo = new Image();
    var rose = new Image();

    photo.src = "assets/images/hero.jpg";
    rose.src = "assets/images/vintage-rose-pixel-art-transparent.png";

    function showStaticRose() {
      var image = document.createElement("img");
      image.src = rose.src;
      image.alt = "";
      image.setAttribute("aria-hidden", "true");
      image.className = "rose-static-image";

      container.replaceChildren(image);
      container.classList.add("rose-ready");
    }

    if (reduceMotion) {
      showStaticRose();
      return;
    }

    var loaded = 0;

    function imageLoaded() {
      loaded++;

      if (loaded === 2) {
        startAnimation();
      }
    }

    photo.onload = imageLoaded;
    rose.onload = imageLoaded;

    photo.onerror = showStaticRose;
    rose.onerror = showStaticRose;

    function startAnimation() {
      var width = 500;
      var height = 700;

      var canvas = document.createElement("canvas");
      var ctx = canvas.getContext("2d");

      if (!ctx) {
        showStaticRose();
        return;
      }

      canvas.width = width;
      canvas.height = height;
      canvas.className = "rose-particle-canvas";
      canvas.setAttribute("aria-hidden", "true");

      var source = document.createElement("canvas");
      source.width = width;
      source.height = height;

      var sourceCtx = source.getContext("2d");

      var scale = Math.max(
        width / photo.width,
        height / photo.height
      );

      var drawWidth = photo.width * scale;
      var drawHeight = photo.height * scale;

      sourceCtx.drawImage(
        photo,
        (width - drawWidth) / 2,
        (height - drawHeight) / 2,
        drawWidth,
        drawHeight
      );

      var imageData = sourceCtx.getImageData(
        0, 0, width, height
      ).data;

      var particles = [];
      var step = window.innerWidth < 600 ? 11 : 8;

      for (var y = 0; y < height; y += step) {
        for (var x = 0; x < width; x += step) {
          var index = (y * width + x) * 4;

          if (imageData[index + 3] < 100) continue;

          particles.push({
            x: x,
            y: y,
            color:
              "rgb(" +
              imageData[index] + "," +
              imageData[index + 1] + "," +
              imageData[index + 2] + ")",
            driftX: (Math.random() - 0.5) * 150,
            driftY: -30 - Math.random() * 190,
            size: 1.5 + Math.random() * 2
          });
        }
      }

      container.replaceChildren(canvas);
      container.classList.add("rose-ready");

      var startTime = 0;
      var duration = 3200;

      function ease(t) {
        return t < 0.5
          ? 4 * t * t * t
          : 1 - Math.pow(-2 * t + 2, 3) / 2;
      }

      function render(timestamp) {
        if (!startTime) {
          startTime = timestamp;
        }

        var elapsed = timestamp - startTime;
        var progress = Math.min(elapsed / duration, 1);
        var dissolve = ease(progress);

        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = "#030203";
        ctx.fillRect(0, 0, width, height);

        particles.forEach(function (particle) {
          var x = particle.x + particle.driftX * dissolve;
          var y = particle.y + particle.driftY * dissolve;
          var alpha = Math.max(0, 1 - dissolve);

          if (alpha <= 0) return;

          ctx.globalAlpha = alpha;
          ctx.fillStyle = particle.color;
          ctx.shadowBlur = 5;
          ctx.shadowColor = "#ff294d";

          ctx.fillRect(
            x,
            y,
            particle.size,
            particle.size
          );
        });

        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;

        if (progress < 1) {
          window.requestAnimationFrame(render);
        } else {
          var finalRose = document.createElement("img");

          finalRose.src = rose.src;
          finalRose.alt = "";
          finalRose.setAttribute("aria-hidden", "true");
          finalRose.className = "rose-static-image";
          finalRose.style.opacity = "0";

          container.appendChild(finalRose);

          window.requestAnimationFrame(function () {
            canvas.classList.add("rose-fading");
            finalRose.style.opacity = "1";
          });

          window.setTimeout(function () {
            if (canvas.parentNode) {
              canvas.remove();
            }
          }, 1900);
        }
      }

      window.requestAnimationFrame(render);
    }
  }

  /* Responsive navigation */
  function setupMenu() {
    var button = document.getElementById("nav-toggle");
    if (!button) return;

    function setOpen(open) {
      button.setAttribute("aria-expanded", String(open));
    }

    button.hidden = false;

    button.addEventListener("click", function () {
      setOpen(button.getAttribute("aria-expanded") !== "true");
    });

    document.addEventListener("keydown", function (event) {
      if (
        event.key === "Escape" &&
        button.getAttribute("aria-expanded") === "true"
      ) {
        setOpen(false);
        button.focus();
      }
    });
  }

  /* Background music */
  function setupMusic() {
    var audio = document.getElementById("bg-music");
    var button = document.getElementById("music-toggle");

    if (!audio || !button) return;

    if (content.musicPath) {
      audio.src = content.musicPath;
    }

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
      if (attempt) attempt.catch(update);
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
      if (audio.currentTime) {
        save("musicTime", audio.currentTime);
      }
    });

    if (load("musicOn") === "1") {
      play();
    }
  }

  /* Floating gold dust and petals */
  function setupParticles() {
    if (reduceMotion) return;

    var layer = document.createElement("div");
    layer.className = "particles";
    layer.setAttribute("aria-hidden", "true");

    var total = window.innerWidth < 720 ? 12 : 24;

    for (var i = 0; i < total; i++) {
      var dot = document.createElement("span");

      dot.className = i % 6 === 0
        ? "particle petal"
        : "particle";

      dot.style.left = Math.random() * 100 + "%";
      dot.style.animationDelay = -Math.random() * 18 + "s";
      dot.style.animationDuration = 14 + Math.random() * 12 + "s";

      layer.appendChild(dot);
    }

    document.body.appendChild(layer);
  }

  /* Page transitions */
  function setupTransitions() {
    if (reduceMotion) return;

    document.addEventListener("click", function (event) {
      var link = event.target.closest("a[href]");

      if (
        !link ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        link.target ||
        link.getAttribute("href").charAt(0) === "#" ||
        !/\.html$/.test(link.getAttribute("href"))
      ) {
        return;
      }

      event.preventDefault();
      document.body.classList.add("is-leaving");

      setTimeout(function () {
        window.location.href = link.href;
      }, 350);
    });

    window.addEventListener("pageshow", function () {
      document.body.classList.remove("is-leaving");
    });
  }

  /* Initialize */
  fillContent();
  setupPortrait();
  setupRoseTransformation();
  setupMenu();
  setupMusic();
  setupParticles();
  setupTransitions();

})();
