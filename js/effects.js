/* ============================================================
   For Kanishka, With Love — ambient effects
   Petals, canvas confetti & fireworks, music engine, stars.
   ============================================================ */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------
     Falling petals
     --------------------------------------------------------- */
  var Petals = {
    started: false,
    start: function () {
      if (this.started || reduceMotion) return;
      var layer = document.getElementById("petals");
      if (!layer) return;
      this.started = true;

      var count = window.innerWidth < 600 ? 12 : 20;
      var tones = ["", "petal--lav", "petal--cream"];

      for (var i = 0; i < count; i++) {
        var p = document.createElement("span");
        p.className = "petal " + tones[i % tones.length];
        p.style.left = (Math.random() * 96 + 2).toFixed(2) + "%";
        p.style.setProperty("--size", (8 + Math.random() * 10).toFixed(1) + "px");
        p.style.setProperty("--dur", (11 + Math.random() * 12).toFixed(1) + "s");
        p.style.setProperty("--delay", (-Math.random() * 18).toFixed(1) + "s");
        p.style.setProperty("--drift", (Math.random() * 140 - 70).toFixed(0) + "px");
        layer.appendChild(p);
      }
    }
  };

  /* ---------------------------------------------------------
     Canvas confetti + fireworks
     --------------------------------------------------------- */
  var FX = (function () {
    var canvas = document.getElementById("fx");
    if (!canvas) return { confetti: function () {}, celebrate: function () {}, firework: function () {} };

    var ctx = canvas.getContext("2d");
    var dpr = 1;
    var particles = [];
    var raf = null;

    var COLORS = ["#f3b7c6", "#e79aab", "#c26782", "#ded3ec", "#f6dfb8", "#fff5ea", "#d9b483"];

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    function add(p) {
      particles.push(p);
    }

    function confetti(x, y, amount) {
      if (reduceMotion) return;
      amount = amount || 70;
      for (var i = 0; i < amount; i++) {
        var angle = Math.random() * Math.PI * 2;
        var speed = 3 + Math.random() * 8;
        add({
          x: x,
          y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 3,
          g: 0.16 + Math.random() * 0.1,
          size: 5 + Math.random() * 8,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.3,
          color: COLORS[(Math.random() * COLORS.length) | 0],
          life: 0,
          ttl: 110 + Math.random() * 60,
          shape: Math.random() > 0.4 ? "rect" : "circle"
        });
      }
      loop();
    }

    function firework(x, y) {
      if (reduceMotion) return;
      var amount = 64;
      var base = COLORS[(Math.random() * COLORS.length) | 0];
      for (var i = 0; i < amount; i++) {
        var a = (Math.PI * 2 * i) / amount + Math.random() * 0.1;
        var s = 2.4 + Math.random() * 5.4;
        add({
          x: x,
          y: y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          g: 0.045,
          size: 2 + Math.random() * 2.4,
          rot: 0,
          vr: 0,
          color: Math.random() > 0.3 ? base : "#fff6e2",
          life: 0,
          ttl: 60 + Math.random() * 50,
          shape: "circle",
          glow: true
        });
      }
      loop();
    }

    function celebrate() {
      if (reduceMotion) return;
      var w = window.innerWidth;
      var h = window.innerHeight;
      confetti(w * 0.5, h * 0.55, 90);
      setTimeout(function () { confetti(w * 0.22, h * 0.42, 55); }, 140);
      setTimeout(function () { confetti(w * 0.78, h * 0.42, 55); }, 260);
      setTimeout(function () { firework(w * 0.5, h * 0.32); }, 420);
      setTimeout(function () { firework(w * 0.7, h * 0.24); }, 900);
    }

    function loop() {
      if (raf) return;
      raf = requestAnimationFrame(tick);
    }

    function tick() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (var i = particles.length - 1; i >= 0; i--) {
        var p = particles[i];
        p.life++;
        p.vy += p.g;
        p.vx *= 0.995;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;

        var fade = Math.max(0, 1 - p.life / p.ttl);
        if (fade <= 0 || p.y > window.innerHeight + 40) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.glow) {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 12;
        }
        if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        }
        ctx.restore();
      }

      if (particles.length) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = null;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    }

    return { confetti: confetti, firework: firework, celebrate: celebrate };
  })();

  /* ---------------------------------------------------------
     Music — optional MP3, with a soft generated piano fallback
     --------------------------------------------------------- */
  function MusicEngine(config) {
    this.config = config || {};
    this.playing = false;
    this.audio = null;
    this.ctx = null;
    this.master = null;
    this.timer = null;
    this.chordIndex = 0;
  }

  MusicEngine.prototype.start = function () {
    var self = this;
    if (this.playing) return Promise.resolve(true);

    var src = this.config.src;

    if (src) {
      try {
        if (!this.audio) {
          this.audio = new Audio(src);
          this.audio.loop = true;
          this.audio.preload = "auto";
          this.audio.volume = typeof this.config.volume === "number" ? this.config.volume : 0.32;
        }
        var played = this.audio.play();
        if (played && played.then) {
          return played.then(function () {
            self.playing = true;
            return true;
          }).catch(function () {
            self.audio = null;
            return self._startPiano();
          });
        }
        this.playing = true;
        return Promise.resolve(true);
      } catch (err) {
        this.audio = null;
      }
    }

    return this._startPiano();
  };

  MusicEngine.prototype._startPiano = function () {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return Promise.resolve(false);

    try {
      if (!this.ctx) {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0;

        var filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 2100;

        this.master.connect(filter);
        filter.connect(this.ctx.destination);
      }

      var self = this;
      var resume = this.ctx.state === "suspended" ? this.ctx.resume() : Promise.resolve();

      return resume.then(function () {
        var target = typeof self.config.volume === "number" ? self.config.volume : 0.32;
        self.master.gain.cancelScheduledValues(self.ctx.currentTime);
        self.master.gain.setTargetAtTime(target * 0.5, self.ctx.currentTime, 1.2);

        self.playing = true;
        self._phrase();
        self.timer = window.setInterval(function () { self._phrase(); }, 4200);
        return true;
      }).catch(function () { return false; });
    } catch (err) {
      return Promise.resolve(false);
    }
  };

  MusicEngine.prototype._phrase = function () {
    if (!this.ctx || !this.playing) return;
    var ctx = this.ctx;
    var t = ctx.currentTime + 0.08;

    var chords = [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66]
    ];
    var chord = chords[this.chordIndex % chords.length];
    this.chordIndex++;

    var order = [0, 1, 2, 1, 2, 0, 1, 2];
    for (var i = 0; i < order.length; i++) {
      var freq = chord[order[i]] * (i > 4 ? 2 : 1);
      this._note(freq, t + i * 0.48, 1.5, 0.16);
    }
    this._note(chord[0] / 2, t, 3.2, 0.12);
  };

  MusicEngine.prototype._note = function (freq, time, dur, level) {
    var ctx = this.ctx;
    var osc = ctx.createOscillator();
    var osc2 = ctx.createOscillator();
    var gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.value = freq;
    osc2.type = "triangle";
    osc2.frequency.value = freq * 2.002;

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, level), time + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.master);

    osc.start(time);
    osc2.start(time);
    osc.stop(time + dur + 0.05);
    osc2.stop(time + dur + 0.05);
  };

  MusicEngine.prototype.stop = function () {
    if (!this.playing) return;
    this.playing = false;

    if (this.timer) {
      window.clearInterval(this.timer);
      this.timer = null;
    }

    if (this.audio) {
      try { this.audio.pause(); } catch (e) {}
    }

    if (this.ctx && this.master) {
      try {
        this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.35);
        var self = this;
        window.setTimeout(function () {
          if (!self.playing && self.ctx && self.ctx.state === "running") {
            self.ctx.suspend().catch(function () {});
          }
        }, 1200);
      } catch (e) {}
    }
  };

  MusicEngine.prototype.toggle = function () {
    if (this.playing) {
      this.stop();
      return Promise.resolve(false);
    }
    return this.start();
  };

  /* ---------------------------------------------------------
     Night sky stars (finale)
     --------------------------------------------------------- */
  function Starfield(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.stars = [];
    this.raf = null;
    this.running = false;
    this._resize = this._resize.bind(this);
    this._tick = this._tick.bind(this);
    this._resize();
    window.addEventListener("resize", this._resize);
  }

  Starfield.prototype._resize = function () {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = this.canvas.clientWidth || window.innerWidth;
    this.h = this.canvas.clientHeight || window.innerHeight;
    this.canvas.width = Math.floor(this.w * dpr);
    this.canvas.height = Math.floor(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var total = Math.round((this.w * this.h) / 9000);
    total = Math.max(40, Math.min(170, total));
    this.stars = [];
    for (var i = 0; i < total; i++) {
      this.stars.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        r: Math.random() * 1.4 + 0.35,
        phase: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random() * 1.1
      });
    }
  };

  Starfield.prototype.start = function () {
    if (this.running) return;
    this.running = true;
    if (reduceMotion) {
      this._draw(0);
      return;
    }
    this.raf = requestAnimationFrame(this._tick);
  };

  Starfield.prototype._tick = function (time) {
    if (!this.running) return;
    this._draw(time / 1000);
    this.raf = requestAnimationFrame(this._tick);
  };

  Starfield.prototype._draw = function (t) {
    var ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);
    for (var i = 0; i < this.stars.length; i++) {
      var s = this.stars[i];
      var twinkle = reduceMotion ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(t * s.speed + s.phase));
      ctx.beginPath();
      ctx.fillStyle = "rgba(255, 244, 228, " + (0.25 + twinkle * 0.7).toFixed(3) + ")";
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  /* ---------------------------------------------------------
     Floating lanterns (finale)
     --------------------------------------------------------- */
  function Lanterns(container) {
    if (!container || reduceMotion) return;
    for (var i = 0; i < 14; i++) {
      var el = document.createElement("span");
      el.className = "lantern";
      el.style.left = (4 + Math.random() * 92).toFixed(1) + "%";
      el.style.setProperty("--s", (4 + Math.random() * 5).toFixed(1) + "px");
      el.style.setProperty("--dur", (14 + Math.random() * 12).toFixed(1) + "s");
      el.style.setProperty("--delay", (-Math.random() * 20).toFixed(1) + "s");
      el.style.setProperty("--drift", (Math.random() * 70 - 35).toFixed(0) + "px");
      container.appendChild(el);
    }
  }

  window.BirthdayFX = {
    Petals: Petals,
    FX: FX,
    MusicEngine: MusicEngine,
    Starfield: Starfield,
    Lanterns: Lanterns,
    reduceMotion: reduceMotion
  };
})();
