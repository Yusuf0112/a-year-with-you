
/* A Year With You: New Year countdown and fireworks */
(function () {
  "use strict";

  var targetDate = new Date("2027-01-01T00:00:00+07:00").getTime();

  var countdown = document.getElementById("countdown");
  var celebration = document.getElementById("celebration");
  var daysElement = document.getElementById("countdown-days");
  var hoursElement = document.getElementById("countdown-hours");
  var minutesElement = document.getElementById("countdown-minutes");
  var secondsElement = document.getElementById("countdown-seconds");
  var canvas = document.getElementById("fireworks");

  if (
    !countdown ||
    !celebration ||
    !daysElement ||
    !hoursElement ||
    !minutesElement ||
    !secondsElement
  ) return;

  var timer = null;
  var fireworksTimer = null;
  var animationFrame = null;
  var particles = [];
  var context = canvas ? canvas.getContext("2d") : null;

  var reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  function pad(number) {
    return String(number).padStart(2, "0");
  }

  function updateCountdown() {
    var remaining = targetDate - Date.now();

    if (remaining <= 0) {
      daysElement.textContent = "00";
      hoursElement.textContent = "00";
      minutesElement.textContent = "00";
      secondsElement.textContent = "00";

      countdown.hidden = true;
      celebration.hidden = false;

      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }

      startFireworks();
      return;
    }

    var days = Math.floor(remaining / 86400000);
    var hours = Math.floor((remaining % 86400000) / 3600000);
    var minutes = Math.floor((remaining % 3600000) / 60000);
    var seconds = Math.floor((remaining % 60000) / 1000);

    daysElement.textContent = pad(days);
    hoursElement.textContent = pad(hours);
    minutesElement.textContent = pad(minutes);
    secondsElement.textContent = pad(seconds);
  }

  function resizeCanvas() {
    if (!canvas || !context) return;

    var ratio = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(window.innerWidth * ratio);
    canvas.height = Math.floor(window.innerHeight * ratio);

    canvas.style.width = "100%";
    canvas.style.height = "100%";

    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function createFirework() {
    if (!canvas || !context) return;

    var width = window.innerWidth;
    var height = window.innerHeight;

    var x = Math.random() * width;
    var y = Math.random() * height * 0.55 + height * 0.1;

    var colors = ["#D6B574", "#A66F78", "#FFF0DF", "#E8A0A8"];
    var color = colors[Math.floor(Math.random() * colors.length)];
    var particleCount = 45 + Math.floor(Math.random() * 25);

    for (var i = 0; i < particleCount; i++) {
      var angle = (Math.PI * 2 * i) / particleCount;
      var speed = 1.5 + Math.random() * 3.5;

      particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.008 + Math.random() * 0.012,
        color: color,
        radius: 1 + Math.random() * 2
      });
    }
  }

  function animateFireworks() {
    if (!canvas || !context) return;

    context.clearRect(0, 0, window.innerWidth, window.innerHeight);

    particles = particles.filter(function (particle) {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.025;
      particle.alpha -= particle.decay;

      if (particle.alpha <= 0) return false;

      context.globalAlpha = particle.alpha;
      context.fillStyle = particle.color;
      context.beginPath();
      context.arc(
        particle.x,
        particle.y,
        particle.radius,
        0,
        Math.PI * 2
      );
      context.fill();

      return true;
    });

    context.globalAlpha = 1;
    animationFrame = window.requestAnimationFrame(animateFireworks);
  }

  function startFireworks() {
    if (!canvas || !context || reducedMotion || fireworksTimer) return;

    canvas.hidden = false;
    resizeCanvas();

    createFirework();
    animateFireworks();

    fireworksTimer = window.setInterval(function () {
      if (document.visibilityState === "visible") {
        createFirework();
      }
    }, 1100);
  }

  if (canvas) {
    canvas.hidden = true;
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
  }

  // Start with the celebration hidden, then calculate the actual state.
  celebration.hidden = true;
  updateCountdown();

  if (targetDate > Date.now()) {
    timer = window.setInterval(updateCountdown, 1000);
  }

  window.addEventListener("pagehide", function () {
    if (timer) window.clearInterval(timer);
    if (fireworksTimer) window.clearInterval(fireworksTimer);
    if (animationFrame) window.cancelAnimationFrame(animationFrame);
  });
})();
