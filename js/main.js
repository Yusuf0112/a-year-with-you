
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

    function missing() {
      img.parentElement.classList.add("is-missing");
    }

    img.addEventListener("error", missing);
    if (img.complete && !img.naturalWidth) missing();
  }

  /* Photo particles transform into the neon rose */
  function setupRoseTransformation() {
    var container = document.getElementById("rose-animation");
    if (!container) return;

    var photo = new Image();
    var rose = new Image();

    photo.src = "assets/images/hero.jpg";
    rose.src = "assets/images/vintage-rose.svg";

    function showStaticRose() {
      var image = document.createElement("img");
      image.src = "assets/images/vintage-rose.svg";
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

    function onImageLoaded() {
      loaded++;
      if (loaded < 2) return;
      startAnimation();
    }

    photo.onload = onImageLoaded;
    rose.onload = onImageLoaded;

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
      container.replaceChildren(canvas);
      container.classList.add("rose-ready");

      var sourceCanvas = document.createElement("canvas");
      var targetCanvas = document.createElement("canvas");
      sourceCanvas.width = targetCanvas.width = width;
      sourceCanvas.height = targetCanvas.height = height;

      var sourceCtx = sourceCanvas.getContext("2d");
      var targetCtx = targetCanvas.getContext("2d");

      /* Crop the original photo to fill the animation area */
      var scale = Math.max(width / photo.width, height / photo.height);
      var drawWidth = photo.width * scale;
      var drawHeight = photo.height * scale;

      sourceCtx.drawImage(
        photo,
        (width - drawWidth) / 2,
        (height - drawHeight) / 2,
        drawWidth,
        drawHeight
      );

      targetCtx.drawImage(rose, 0, 0, width, height);

      var sourceData = sourceCtx.getImageData(0, 0, width, height).data;
      var targetData = targetCtx.getImageData(0, 0, width, height).data;

      var sourcePoints = [];
      var targetPoints = [];
      var step = window.innerWidth < 600 ? 12 : 9;

      for (var y = 0; y < height; y += step) {
        for (var x = 0; x < width; x += step) {
          var index = (y * width + x) * 4;

          sourcePoints.push({
            x: x,
            y: y,
            color: "rgba(" + sourceData[index] + "," +
              sourceData[index + 1] + "," +
              sourceData[index + 2] + ",0.9)"
          });

          if (targetData[index + 3] > 35) {
            targetPoints.push({
              x: x,
              y: y,
              r: targetData[index],
              g: targetData[index + 1],
              b: targetData[index + 2],
              a: targetData[index + 3] / 255
            });
          }
        }
      }

      if (!targetPoints.length || !sourcePoints.length) {
        showStaticRose();
        return;
      }

      /* Pair photo fragments with points on the rose illustration */
      var count = Math.min(sourcePoints.length, targetPoints.length);
      var particles = [];

      for (var i = 0; i < count; i++) {
        var sourceIndex = Math.floor(i * sourcePoints.length / count);
        var targetIndex = Math.floor(i * targetPoints.length / count);
        var from = sourcePoints[sourceIndex];
        var to = targetPoints[targetIndex];

        particles.push({
          sx: from.x,
          sy: from.y,
          tx: to.x,
          ty: to.y,
          color: from.color,
          red: to.r,
          green: to.g,
          blue: to.b,
          alpha: to.a,
          scatterX: (Math.random() - 0.5) * 180,
          scatterY: (Math.random() - 0.5) * 180,
          size: 1 + Math.random() * 1.5
        });
      }

      var startTime = 0;
      var duration = 4200;

      function ease(value) {
        return value < 0.5
          ? 4 * value * value * value
          : 1 - Math.pow(-2 * value + 2, 3) / 2;
      }

      function render(timestamp) {
        if (!startTime) startTime = timestamp;

        var elapsed = timestamp - startTime;
        var progress = Math.min(elapsed / duration, 1);

        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = "#050304";
        ctx.fillRect(0, 0, width, height);

        particles.forEach(function (particle) {
          var x;
          var y;
          var color;
          var alpha = 1;

          if (progress < 0.3) {
            var dissolve = ease(progress / 0.3);
            x = particle.sx + particle.scatterX * dissolve;
            y = particle.sy + particle.scatterY * dissolve;
            color = particle.color;
            alpha = 1 - dissolve * 0.15;
          } else {
            var gather = ease((progress - 0.3) / 0.7);
            var scatterX = particle.sx + particle.scatterX;
            var scatterY = particle.sy + particle.scatterY;

            x = scatterX + (particle.tx - scatterX) * gather;
            y = scatterY + (particle.ty - scatterY) * gather;

            color = "rgba(" + particle.red + "," +
              particle.green + "," + particle.blue + "," +
              particle.alpha + ")";
          }

          ctx.globalAlpha = alpha;
          ctx.fillStyle = color;

          if (progress > 0.3) {
            ctx.shadowBlur = 7;
            ctx.shadowColor = particle.red > 120
              ? "#ff173d"
              : "#ffc96b";
          } else {
            ctx.shadowBlur = 2;
            ctx.shadowColor = "#ff3150";
          }

          ctx.fillRect(x, y, particle.size, particle.size);
        });

        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;

if (progress < 1) {
  window.requestAnimationFrame(render);
} else {
  var finalRose = document.createElement("img");

  finalRose.src = "assets/images/vintage-rose-pixel-art-transparent.png";
  finalRose.alt = "";
  finalRose.setAttribute("aria-hidden", "true");
  finalRose.className = "rose-static-image";

  container.replaceChildren(finalRose);
  container.classList.add("rose-ready");
}
      }

      window.requestAnimationFrame(render);
    }
  }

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
      if (event.key === "Escape" &&
          button.getAttribute("aria-expanded") === "true") {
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

      setTimeout(function () {
        window.location.href = link.href;
      }, 350);
    });

    window.addEventListener("pageshow", function () {
      document.body.classList.remove("is-leaving");
    });
  }

  fillContent();
  setupPortrait();
  setupRoseTransformation();
  setupMenu();
  setupMusic();
  setupParticles();
  setupTransitions();
})();
