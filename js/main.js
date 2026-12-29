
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
      if (img.parentElement) {
        img.parentElement.classList.add("is-missing");
      }
    }

    img.addEventListener("error", missing);

    if (img.complete && !img.naturalWidth) {
      missing();
    }
  }

  /* Rose assembled from scattered particles */
  function setupRoseTransformation() {
    var container = document.getElementById("rose-animation");
    if (!container) return;

    var rosePath =
      "assets/images/vintage-rose-pixel-art-transparent.png";

    var rose = new Image();

    function showStaticRose() {
      var image = document.createElement("img");

      image.src = rosePath;
      image.alt = "";
      image.className = "rose-static-image";
      image.setAttribute("aria-hidden", "true");

      image.style.cssText =
        "display:block;" +
        "position:relative;" +
        "width:100%;" +
        "height:100%;" +
        "min-height:300px;" +
        "object-fit:contain;" +
        "opacity:1;" +
        "visibility:visible;" +
        "z-index:2;";

      container.style.position = "relative";
      container.style.minHeight = "350px";

      container.replaceChildren(image);
      container.classList.add("rose-ready");
    }

    rose.onerror = showStaticRose;

    rose.onload = function () {
      if (reduceMotion) {
        showStaticRose();
        return;
      }

      startAssembly();
    };

    function startAssembly() {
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

      canvas.setAttribute("aria-hidden", "true");

      canvas.style.cssText =
        "position:absolute;" +
        "inset:0;" +
        "width:100%;" +
        "height:100%;" +
        "z-index:3;" +
        "display:block;";

      /* Prepare the rose as a particle target */
      var source = document.createElement("canvas");
      source.width = width;
      source.height = height;

      var sourceCtx = source.getContext("2d");

      if (!sourceCtx) {
        showStaticRose();
        return;
      }

      var scale = Math.min(
        width / rose.width,
        height / rose.height
      );

      var drawWidth = rose.width * scale;
      var drawHeight = rose.height * scale;

      sourceCtx.clearRect(0, 0, width, height);

      sourceCtx.drawImage(
        rose,
        (width - drawWidth) / 2,
        (height - drawHeight) / 2,
        drawWidth,
        drawHeight
      );

      var imageData;

      try {
        imageData = sourceCtx.getImageData(
          0,
          0,
          width,
          height
        ).data;
      } catch (e) {
        showStaticRose();
        return;
      }

      var particles = [];
      var step = window.innerWidth < 600 ? 7 : 6;

      /* Turn the rose pixels into individual particles */
      for (var y = 0; y < height; y += step) {
        for (var x = 0; x < width; x += step) {
          var index = (y * width + x) * 4;
          var alpha = imageData[index + 3];

          if (alpha < 80) continue;

          var spread = 100 + Math.random() * 230;

          particles.push({
            startX: Math.random() * width,
            startY: Math.random() * height,
            targetX: x,
            targetY: y,
            color:
              "rgba(" +
              imageData[index] + "," +
              imageData[index + 1] + "," +
              imageData[index + 2] + "," +
              alpha / 255 + ")",
            size: 2 + Math.random() * 2.2,
            delay: Math.random() * 0.22,
            glow: Math.random() * 5
          });

          /* Give some particles a wider starting position */
          var particle = particles[particles.length - 1];

          particle.startX +=
            (Math.random() - 0.5) * spread;

          particle.startY +=
            (Math.random() - 0.5) * spread;
        }
      }

      if (!particles.length) {
        showStaticRose();
        return;
      }

      /* Final complete rose, revealed after assembly */
      var finalRose = document.createElement("img");

      finalRose.src = rosePath;
      finalRose.alt = "";
      finalRose.className = "rose-static-image";
      finalRose.setAttribute("aria-hidden", "true");

      finalRose.style.cssText =
        "position:absolute;" +
        "inset:0;" +
        "width:100%;" +
        "height:100%;" +
        "object-fit:contain;" +
        "opacity:0;" +
        "z-index:2;" +
        "transition:opacity 1.4s ease;";

      container.style.position = "relative";
      container.style.minHeight = "350px";

      container.replaceChildren(finalRose, canvas);
      container.classList.add("rose-ready");

      var startTime = 0;
      var duration = 3800;

      function ease(t) {
        return 1 - Math.pow(1 - t, 4);
      }

      function render(timestamp) {
        if (!startTime) {
          startTime = timestamp;
        }

        var elapsed = timestamp - startTime;
        var progress = Math.min(elapsed / duration, 1);

        ctx.clearRect(0, 0, width, height);

        particles.forEach(function (particle) {
          var localProgress = Math.max(
            0,
            Math.min(
              1,
              (progress - particle.delay) /
              (1 - particle.delay)
            )
          );

          var movement = ease(localProgress);

          var x =
            particle.startX +
            (particle.targetX - particle.startX) * movement;

          var y =
            particle.startY +
            (particle.targetY - particle.startY) * movement;

          var alpha = Math.min(
            1,
            0.35 + localProgress * 0.65
          );

          ctx.globalAlpha = alpha;
          ctx.fillStyle = particle.color;
          ctx.shadowBlur = particle.glow;
          ctx.shadowColor = particle.color;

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
          /* Reveal the complete rose */
          finalRose.style.opacity = "1";

          window.setTimeout(function () {
            if (canvas.parentNode) {
              canvas.remove();
            }
          }, 1500);
        }
      }

      window.requestAnimationFrame(render);
    }

    rose.src = rosePath;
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
      dot.style.animationDuration =
        14 + Math.random() * 12 + "s";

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
