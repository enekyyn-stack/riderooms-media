(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.remove("no-js");

  var EN = (root.lang || "").toLowerCase().indexOf("en") === 0;
  var T = EN ? {
    name: "Please enter your name.",
    email: "Please enter a valid email.",
    hotel: "Please enter the hotel name.",
    consent: "We need your permission to email you.",
    demo: "Demo mode: the Formspree form ID is not connected yet.",
    sending: "Sending…",
    ok: "Done. We'll let you know as soon as we open in your city.",
    ko: "It couldn't be sent. Try again or email us at hola@riderooms.app.",
    demoOk: "Demo mode: data not sent (Formspree not connected). Unlocking the page."
  } : {
    name: "Escribe tu nombre.",
    email: "Escribe un email válido.",
    hotel: "Escribe el nombre del hotel.",
    consent: "Necesitamos tu permiso para escribirte.",
    demo: "Formulario en modo demo: falta conectar el ID de Formspree.",
    sending: "Enviando…",
    ok: "Hecho. Te avisaremos en cuanto abramos en tu ciudad.",
    ko: "No se ha podido enviar. Prueba de nuevo o escríbenos a hola@riderooms.app.",
    demoOk: "Modo demo: datos no enviados (falta conectar Formspree). Desbloqueando la web."
  };

  var STORE_KEY = "rr_waitlist_joined";
  function isJoined() { try { return localStorage.getItem(STORE_KEY) === "1"; } catch (e) { return false; } }
  function markJoined() { try { localStorage.setItem(STORE_KEY, "1"); } catch (e) {} }

  function showJoined() {
    var form = document.getElementById("waitlist-form");
    var note = document.querySelector(".joined");
    if (form && note) { form.hidden = true; note.hidden = false; }
  }

  function safe(fn, name) {
    try { fn(); } catch (e) { if (window.console) console.warn("[riderooms] " + name + " falló:", e); }
  }

  function initGradient() {
    var hero = document.querySelector(".hero");
    if (!hero) return;
    var tx = 70, ty = 40, cx = 70, cy = 40, raf = null;
    function loop() {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      root.style.setProperty("--mx", cx.toFixed(2) + "%");
      root.style.setProperty("--my", cy.toFixed(2) + "%");
      if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) { raf = requestAnimationFrame(loop); } else { raf = null; }
    }
    function kick() { if (!raf) raf = requestAnimationFrame(loop); }
    document.addEventListener("mousemove", function (e) {
      tx = (e.clientX / window.innerWidth) * 100;
      ty = (e.clientY / window.innerHeight) * 100;
      kick();
    }, { passive: true });
    var t0 = Date.now();
    setInterval(function () {
      if (window.matchMedia("(hover: none)").matches) {
        var t = (Date.now() - t0) / 1000;
        tx = 55 + Math.sin(t * 0.4) * 25;
        ty = 45 + Math.cos(t * 0.3) * 20;
        kick();
      }
    }, 120);
  }

  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.02, rootMargin: "0px 0px -5% 0px" });
    els.forEach(function (el) { io.observe(el); });
    setTimeout(function () {
      document.querySelectorAll(".reveal:not(.is-in)").forEach(function (el) { el.classList.add("is-in"); });
    }, 6000);
  }

  function initAccordion() {
    document.querySelectorAll("[data-accordion] .row").forEach(function (row) {
      var head = row.querySelector(".row-head");
      if (!head || head.dataset.bound) return;
      head.dataset.bound = "1";
      head.addEventListener("click", function () {
        var open = row.classList.toggle("open");
        head.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });
  }

  function initCounters() {
    var nums = document.querySelectorAll("[data-count]");
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, end = parseInt(el.dataset.count, 10) || 0, start = null, dur = 1200;
        io.unobserve(el);
        el.textContent = "0";
        function step(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / dur, 1);
          el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(step); else el.textContent = String(end);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.02 });
    nums.forEach(function (n) { io.observe(n); });
  }

  function setPerfil(value) {
    var form = document.getElementById("waitlist-form");
    if (!form) return;
    var radio = form.querySelector('input[name="perfil"][value="' + value + '"]');
    if (radio) radio.checked = true;
    var isHotel = value === "hotel";
    form.querySelectorAll(".only-hotel").forEach(function (f) { f.hidden = !isHotel; });
    form.querySelectorAll(".only-ciclista").forEach(function (f) { f.hidden = isHotel; });
  }

  function initForm() {
    var form = document.getElementById("waitlist-form");
    if (!form) return;
    var status = form.querySelector(".form-status");

    form.querySelectorAll('input[name="perfil"]').forEach(function (r) {
      r.addEventListener("change", function () { setPerfil(r.value); });
    });
    document.querySelectorAll("[data-perfil]").forEach(function (a) {
      a.addEventListener("click", function () { setPerfil(a.dataset.perfil); });
    });

    function setErr(id, msg) {
      var p = form.querySelector('[data-err-for="' + id + '"]');
      var input = document.getElementById(id);
      if (p) p.textContent = msg || "";
      if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
    }
    ["f-nombre", "f-email", "f-hotel", "f-consent"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("input", function () { setErr(id, ""); });
      if (el) el.addEventListener("change", function () { setErr(id, ""); });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      var nombre = document.getElementById("f-nombre").value.trim();
      var email = document.getElementById("f-email").value.trim();
      var perfil = (form.querySelector('input[name="perfil"]:checked') || {}).value;
      if (!nombre) { setErr("f-nombre", T.name); ok = false; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setErr("f-email", T.email); ok = false; }
      if (perfil === "hotel" && !document.getElementById("f-hotel").value.trim()) { setErr("f-hotel", T.hotel); ok = false; }
      if (!document.getElementById("f-consent").checked) { setErr("f-consent", T.consent); ok = false; }
      if (!ok) { status.textContent = ""; return; }

      if (form.action.indexOf("TU_ID_DE_FORMULARIO") !== -1) {
        status.className = "form-status ko";
        status.textContent = T.demo;
        return;
      }

      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      status.className = "form-status";
      status.textContent = T.sending;
      fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) {
          if (!r.ok) throw new Error("HTTP " + r.status);
          form.reset();
          setPerfil(perfil);
          markJoined();
          status.className = "form-status ok";
          status.textContent = T.ok;
        })
        .catch(function () {
          status.className = "form-status ko";
          status.textContent = T.ko;
        })
        .then(function () { btn.disabled = false; });
    });
  }

  function initGate() {
    var gate = document.getElementById("gate");
    var form = document.getElementById("gate-form");
    var main = document.getElementById("waitlist-form");
    if (!gate || !form) return;
    if (isJoined()) { showJoined(); return; }
    try { if (sessionStorage.getItem("rr_gate_later") === "1") return; } catch (e) {}
    if (/bot|crawl|spider|slurp|lighthouse/i.test(navigator.userAgent || "")) return;

    var mandatory = gate.getAttribute("data-gate") !== "cerrable";
    var closeBtn = gate.querySelector(".gate-close");
    var status = form.querySelector(".form-status");
    var shown = false, dismissed = false;

    function open() {
      if (shown || dismissed || isJoined()) return;
      shown = true;
      gate.hidden = false;
      root.classList.add("gated");
      var first = document.getElementById("g-nombre");
      if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 350);
    }
    function close() {
      gate.hidden = true;
      root.classList.remove("gated");
      shown = false;
    }

    function onScroll() {
      if (window.scrollY > window.innerHeight * 0.6) open();
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      if (a.getAttribute("href") !== "#top") a.addEventListener("click", function () { setTimeout(open, 50); });
    });
    onScroll();

    function later() {
      dismissed = true;
      try { sessionStorage.setItem("rr_gate_later", "1"); } catch (e) {}
      close();
    }
    if (closeBtn) closeBtn.addEventListener("click", later);
    var laterBtn = gate.querySelector(".gate-later");
    if (laterBtn) { laterBtn.hidden = mandatory; laterBtn.addEventListener("click", later); }
    var laterNote = gate.querySelector(".gate-later-note");
    if (laterNote) laterNote.hidden = mandatory;
    document.addEventListener("keydown", function (e) {
      if (!shown) return;
      if (e.key === "Escape" && !mandatory) later();
      if (e.key === "Tab") {
        var f = gate.querySelectorAll("button:not([hidden]), input:not([type=hidden]):not(.hp), select");
        var list = Array.prototype.filter.call(f, function (el) { return el.offsetParent !== null; });
        if (!list.length) return;
        var a = list[0], z = list[list.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });

    form.querySelectorAll('input[name="perfil"]').forEach(function (r) {
      r.addEventListener("change", function () {
        var hotel = r.value === "hotel" && r.checked;
        form.querySelector(".g-hotel").hidden = !hotel;
        form.querySelector(".g-ciclista").hidden = hotel;
      });
    });

    function setErr(id, msg) {
      var p = form.querySelector('[data-err-for="' + id + '"]');
      var el = document.getElementById(id);
      if (p) p.textContent = msg || "";
      if (el) el.setAttribute("aria-invalid", msg ? "true" : "false");
    }
    ["g-nombre", "g-email", "g-hotel", "g-consent"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { el.addEventListener("input", function () { setErr(id, ""); }); el.addEventListener("change", function () { setErr(id, ""); }); }
    });

    function unlock(msg, ok) {
      markJoined();
      status.className = "form-status " + (ok ? "ok" : "ko");
      status.textContent = msg;
      showJoined();
      setTimeout(close, ok ? 1400 : 2200);
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var good = true;
      var perfil = (form.querySelector('input[name="perfil"]:checked') || {}).value;
      if (!document.getElementById("g-nombre").value.trim()) { setErr("g-nombre", T.name); good = false; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(document.getElementById("g-email").value.trim())) { setErr("g-email", T.email); good = false; }
      if (perfil === "hotel" && !document.getElementById("g-hotel").value.trim()) { setErr("g-hotel", T.hotel); good = false; }
      if (!document.getElementById("g-consent").checked) { setErr("g-consent", T.consent); good = false; }
      if (!good) { status.textContent = ""; return; }

      var action = main ? main.action : "";
      if (!action || action.indexOf("TU_ID_DE_FORMULARIO") !== -1) { unlock(T.demoOk, false); return; }

      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      status.className = "form-status";
      status.textContent = T.sending;
      fetch(action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); unlock(T.ok, true); })
        .catch(function () { status.className = "form-status ko"; status.textContent = T.ko; })
        .then(function () { btn.disabled = false; });
    });
  }

  function boot() {
    safe(initGradient, "gradient");
    safe(initReveal, "reveal");
    safe(initAccordion, "accordion");
    safe(initCounters, "counters");
    safe(initForm, "form");
    safe(initGate, "gate");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
