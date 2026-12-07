/* ============================================================
   For Kanishka, With Love — page behaviour
   ============================================================ */

(function () {
  "use strict";

  var CFG = window.BIRTHDAY_CONFIG || {};
  var FXAPI = window.BirthdayFX || {};
  var reduceMotion = FXAPI.reduceMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var music = null;
  var opened = false;
  var starfield = null;
  var lastFocused = null;

  /* ---------------------------------------------------------
     Small helpers
     --------------------------------------------------------- */
  function escHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ---------------------------------------------------------
     Seven hearts
     --------------------------------------------------------- */
  function buildHearts() {
    var grid = document.getElementById("heartsGrid");
    if (!grid) return;
    var reasons = CFG.reasons || [];

    reasons.forEach(function (text, i) {
      var num = (i + 1 < 10 ? "0" : "") + (i + 1);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "heart-card";
      btn.setAttribute("aria-pressed", "false");
      btn.setAttribute("aria-label", "Reason " + (i + 1) + ". Tap to read it.");
      btn.innerHTML =
        '<span class="heart-card__inner">' +
        '<span class="heart-card__face heart-card__face--front">' +
        '<span class="heart-card__num">' + num + "</span>" +
        '<span class="heart-card__hint">tap</span>' +
        "</span>" +
        '<span class="heart-card__face heart-card__face--back">' +
        '<span class="heart-card__text">' + escHtml(text) + "</span>" +
        '<span class="heart-card__turn">tap to close</span>' +
        "</span>" +
        "</span>";
      grid.appendChild(btn);
    });

    grid.addEventListener("click", function (e) {
      var card = e.target.closest(".heart-card");
      if (!card) return;
      var flipped = card.classList.toggle("is-flipped");
      card.setAttribute("aria-pressed", flipped ? "true" : "false");
    });

    var more = document.getElementById("moreReasons");
    var panel = document.getElementById("reasonsPanel");
    if (more && panel) {
      more.addEventListener("click", function () {
        var isOpen = more.getAttribute("aria-expanded") === "true";
        more.setAttribute("aria-expanded", isOpen ? "false" : "true");
        panel.hidden = isOpen;
        if (!isOpen) {
          more.textContent = "That's better. Close the extras…";
          if (FXAPI.FX) FXAPI.FX.confetti(window.innerWidth / 2, window.innerHeight * 0.6, 40);
        } else {
          more.textContent = "And a thousand more reasons…";
        }
      });
    }
  }

  /* ---------------------------------------------------------
     Letter
     --------------------------------------------------------- */
  function initLetter() {
    var letter = document.getElementById("letterPaper");
    if (!letter) return;

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            letter.classList.add("is-visible");
            io.disconnect();
          }
        });
      }, { threshold: 0.08 });
      io.observe(letter);
    } else {
      letter.classList.add("is-visible");
    }

    var readAll = document.getElementById("readAll");
    if (readAll) {
      readAll.addEventListener("click", function () {
        letter.classList.add("is-open", "is-visible");
        readAll.blur();
      });
    }
  }

  /* ---------------------------------------------------------
     Cake
     --------------------------------------------------------- */
  function buildCake() {
    var holder = document.getElementById("cakeCandles");
    if (!holder) return;
    for (var i = 0; i < 5; i++) {
      var candle = document.createElement("span");
      candle.className = "candle";
      candle.innerHTML = '<span class="candle__flame"></span>';
      holder.appendChild(candle);
    }

    var cake = document.getElementById("cakeEl");
    var btn = document.getElementById("blowBtn");
    var message = document.getElementById("cakeMessage");
    if (!cake || !btn) return;

    btn.addEventListener("click", function () {
      if (cake.classList.contains("is-blown")) return;
      cake.classList.add("is-blown");

      var candles = cake.querySelectorAll(".candle");
      window.setTimeout(function () {
        Array.prototype.forEach.call(candles, function (candle, i) {
          var smoke = document.createElement("span");
          smoke.className = "candle__smoke";
          smoke.style.animationDelay = i * 0.08 + "s";
          candle.appendChild(smoke);
        });
      }, 220);

      if (FXAPI.FX) FXAPI.FX.celebrate();
      if (message) message.hidden = false;
      btn.textContent = "Wish made 💫";
      btn.disabled = true;
      btn.style.opacity = "0.75";
    });
  }

  /* ---------------------------------------------------------
     Jar of notes
     --------------------------------------------------------- */
  function buildJar() {
    var holder = document.getElementById("jarNotes");
    if (!holder) return;
    var notes = CFG.jarNotes || [];
    var layout = [
      [26, 74], [48, 78], [70, 74],
      [20, 54], [40, 58], [60, 58], [80, 54],
      [30, 34], [50, 32], [70, 34]
    ];
    var colors = ["#f7d3cd", "#f9e2c9", "#e8d9f0", "#fbe0e4", "#f3e7cf", "#f8d9df", "#e2ddf1", "#f6e3c8", "#f9d8d4", "#ecdff2"];

    notes.forEach(function (text, i) {
      var pos = layout[i % layout.length];
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "jar__note";
      btn.style.setProperty("--x", pos[0] + "%");
      btn.style.setProperty("--y", pos[1] + "%");
      btn.style.setProperty("--nw", 44 + ((i * 7) % 16) + "px");
      btn.style.setProperty("--nh", 34 + ((i * 5) % 12) + "px");
      btn.style.setProperty("--nr", ((i * 37) % 34) - 17 + "deg");
      btn.style.setProperty("--nc", colors[i % colors.length]);
      btn.setAttribute("aria-label", "Open note " + (i + 1) + " of " + notes.length);
      btn.dataset.note = String(i);
      holder.appendChild(btn);
    });

    var modal = document.getElementById("noteModal");
    var modalText = document.getElementById("noteModalText");
    var modalCount = document.getElementById("noteModalCount");
    if (!modal || !modalText) return;

    function openNote(index) {
      lastFocused = document.activeElement;
      modalText.textContent = notes[index];
      if (modalCount) modalCount.textContent = "Note " + (index + 1) + " of " + notes.length;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      var close = modal.querySelector(".note-modal__close");
      if (close) close.focus();
    }

    function closeNote() {
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
      lastFocused = null;
    }

    holder.addEventListener("click", function (e) {
      var btn = e.target.closest(".jar__note");
      if (!btn) return;
      openNote(Number(btn.dataset.note));
    });

    modal.addEventListener("click", function (e) {
      if (e.target.closest("[data-close-note]")) closeNote();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeNote();
    });
  }

  /* ---------------------------------------------------------
     Gift
     --------------------------------------------------------- */
  function initGift() {
    var gift = document.getElementById("giftBox");
    var reveal = document.getElementById("giftReveal");
    if (!gift || !reveal) return;

    var quotes = (CFG.gift && CFG.gift.quotes) || [];
    var quoteEls = reveal.querySelectorAll(".gift-reveal__quote");
    quoteEls.forEach(function (el, i) {
      if (quotes[i]) el.textContent = "\u201C" + quotes[i] + "\u201D";
    });

    gift.addEventListener("click", function () {
      if (gift.classList.contains("is-open")) return;
      gift.classList.add("is-open");
      gift.setAttribute("aria-expanded", "true");
      reveal.hidden = false;
      var rect = gift.getBoundingClientRect();
      if (FXAPI.FX) {
        FXAPI.FX.confetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 70);
        window.setTimeout(function () { FXAPI.FX.firework(window.innerWidth * 0.34, window.innerHeight * 0.3); }, 500);
      }
    });
  }

  /* ---------------------------------------------------------
     Opening sequence
     --------------------------------------------------------- */
  function initOpening() {
    var opening = document.getElementById("opening");
    var envelope = document.getElementById("envelope");
    var birthday = document.getElementById("birthday");
    var openBtn = document.getElementById("openBtn");
    var seal = document.getElementById("waxSeal");
    if (!opening || !envelope || !birthday) return;

    function openSurprise() {
      if (opened) return;
      opened = true;

      envelope.classList.add("is-open");
      if (FXAPI.FX) FXAPI.FX.celebrate();

      if (FXAPI.Petals) FXAPI.Petals.start();
      if (music && CFG.music && CFG.music.enabled) {
        music.start().then(updateMusicUI).catch(function () {});
      }

      window.setTimeout(function () {
        birthday.hidden = false;
        opening.classList.add("is-leaving");

        window.setTimeout(function () {
          opening.hidden = true;
          window.scrollTo({ top: 0, behavior: "auto" });
        }, reduceMotion ? 60 : 900);
      }, reduceMotion ? 80 : 1150);
    }

    if (openBtn) openBtn.addEventListener("click", openSurprise);
    if (seal) seal.addEventListener("click", openSurprise);

    window.setTimeout(function () {
      if (FXAPI.Petals) FXAPI.Petals.start();
    }, 1600);
  }

  /* ---------------------------------------------------------
     Music
     --------------------------------------------------------- */
  function updateMusicUI(playing) {
    var btn = document.getElementById("musicToggle");
    if (!btn) return;
    var isPlaying = typeof playing === "boolean" ? playing : !!(music && music.playing);
    btn.setAttribute("aria-pressed", isPlaying ? "true" : "false");
    btn.setAttribute("aria-label", isPlaying ? "Pause background music" : "Play background music");
  }

  function initMusic() {
    var btn = document.getElementById("musicToggle");
    if (!btn) return;

    if (!CFG.music || CFG.music.enabled === false || !FXAPI.MusicEngine) {
      btn.hidden = true;
      return;
    }

    music = new FXAPI.MusicEngine(CFG.music);

    btn.addEventListener("click", function () {
      music.toggle().then(updateMusicUI).catch(function () { updateMusicUI(false); });
    });
  }

  /* ---------------------------------------------------------
     Reveals, stars and scroll buttons
     --------------------------------------------------------- */
  function initReveals() {
    var items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add("is-visible"); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
  }

  function initFinale() {
    var finale = document.getElementById("finale");
    var starCanvas = document.getElementById("starCanvas");
    if (!finale) return;
    var started = false;

    function start() {
      if (started) return;
      started = true;
      if (starCanvas && FXAPI.Starfield) {
        starfield = new FXAPI.Starfield(starCanvas);
        starfield.start();
      }
      if (FXAPI.Lanterns) FXAPI.Lanterns(document.getElementById("lanterns"));
    }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            start();
            io.disconnect();
          }
        });
      }, { threshold: 0.15 });
      io.observe(finale);
    } else {
      start();
    }
  }

  function initScrollButtons() {
    var buttons = document.querySelectorAll("[data-scroll]");
    Array.prototype.forEach.call(buttons, function (btn) {
      btn.addEventListener("click", function () {
        var target = document.querySelector(btn.getAttribute("data-scroll"));
        if (!target) return;
        target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      });
    });
  }

  /* ---------------------------------------------------------
     Loader
     --------------------------------------------------------- */
  function initLoader() {
    var loader = document.getElementById("loader");
    if (!loader) return;
    var finished = false;

    function finish() {
      if (finished) return;
      finished = true;
      window.setTimeout(function () {
        loader.classList.add("is-hidden");
        document.body.classList.remove("is-loading");
        window.setTimeout(function () { loader.style.display = "none"; }, 900);
      }, 320);
    }

    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish);
    window.setTimeout(finish, 4500);
  }

  /* ---------------------------------------------------------
     Boot
     --------------------------------------------------------- */
  function boot() {
    buildHearts();
    buildCake();
    buildJar();
    initGift();
    initLetter();
    initOpening();
    initMusic();
    initReveals();
    initFinale();
    initScrollButtons();
    initLoader();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
