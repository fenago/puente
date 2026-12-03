(function () {
  "use strict";

  var cfg = window.PUENTE_CONFIG || {};
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var currentLang = "en";

  /* ---------- Phone and WhatsApp links ---------- */
  if (cfg.phone) {
    $$("[data-call]").forEach(function (a) { a.href = "tel:+" + cfg.phone.replace(/\D/g, ""); });
    if (cfg.phoneLabel) $$("[data-call-label]").forEach(function (s) { s.textContent = cfg.phoneLabel; });
  }
  $$("[data-whatsapp]").forEach(function (a) {
    if (cfg.whatsapp) {
      a.href = "https://wa.me/" + cfg.whatsapp.replace(/\D/g, "");
      a.target = "_blank";
      a.rel = "noopener";
    } else {
      a.addEventListener("click", function (e) { e.preventDefault(); openChat(); });
      $$("[data-whatsapp-label]", a).forEach(function (s) { s.textContent = "Chat"; });
    }
  });

  /* ---------- Mobile menu ---------- */
  var menuBtn = $(".menu-btn");
  var menu = $("#mobile-menu");
  function closeMenu() { menu.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }
  menuBtn.addEventListener("click", function () {
    var open = !menu.classList.contains("open");
    menu.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", closeMenu); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  /* ---------- Language toggle ----------
     The Spanish page isn't written yet (PRD: native copywriter, not machine translation).
     Until then, ES shows a notice and switches the chat assistant and form to Spanish. */
  function setLang(lang) {
    currentLang = lang;
    $$("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === lang)); });
    $("#es-notice").classList.toggle("show", lang === "es");
    var f = $("#apply-form [name=language]");
    if (f) f.value = lang;
    try { localStorage.setItem("puente-lang", lang); } catch (e) {}
  }
  $$("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.dataset.lang); closeMenu(); });
  });
  try { if (localStorage.getItem("puente-lang") === "es") setLang("es"); } catch (e) {}

  /* ---------- Mobile quick-action bar: show after the hero ---------- */
  var bar = $("#action-bar");
  var hero = $("#top");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      bar.classList.toggle("show", !entries[0].isIntersecting);
    }).observe(hero);
  } else {
    bar.classList.add("show");
  }

  /* ---------- Cash Flow Gap Calculator (PRD Part 5, section 6) ---------- */
  var fmt = function (n) { return "$" + Math.round(n).toLocaleString("en-US"); };
  var num = function (v) { var n = parseFloat(String(v).replace(/[^0-9.]/g, "")); return isNaN(n) ? 0 : n; };
  function calculateGap(i) {
    var dueNow = i.payroll + i.bills;
    var shortfall = Math.max(0, dueNow - i.cash);
    var coverage = dueNow > 0 ? Math.min(100, Math.round((i.cash / dueNow) * 100)) : 100;
    return {
      dueNow: dueNow,
      shortfall: shortfall,
      coverage: coverage,
      weeks: Math.ceil(i.days / 7),
      risk: shortfall > 0 ? i.job : 0
    };
  }
  var calc = $("#calc-form");
  var lastShortfall = 0;
  function renderCalc() {
    var v = function (n) { return num(calc.elements[n].value); };
    var days = v("days");
    var r = calculateGap({ payroll: v("payroll"), bills: v("bills"), cash: v("cash"), owed: v("owed"), job: v("job"), days: days });
    lastShortfall = r.shortfall;
    $("#days-label").textContent = days + " days";
    calc.elements.days.setAttribute("aria-valuetext", days + " days");
    $("#result-short").classList.toggle("hidden", r.shortfall === 0);
    $("#result-ok").classList.toggle("hidden", r.shortfall > 0);
    $("#r-short").textContent = fmt(r.shortfall);
    $("#r-due").textContent = fmt(r.dueNow);
    $("#r-cov").textContent = r.coverage + "%";
    $("#r-bar").style.width = r.coverage + "%";
    $("#r-wait").textContent = fmt(v("owed"));
    $("#r-weeks").textContent = r.weeks;
    $("#r-risk").textContent = fmt(r.risk);
  }
  calc.addEventListener("input", renderCalc);
  calc.addEventListener("submit", function (e) { e.preventDefault(); });
  $$("input[inputmode=numeric]", calc).forEach(function (inp) {
    inp.addEventListener("blur", function () { inp.value = num(inp.value).toLocaleString("en-US"); });
  });
  renderCalc();

  // "Text me this breakdown" preselects texting on the form
  $$("[data-prefer=text]").forEach(function (a) {
    a.addEventListener("click", function () {
      var sel = $("#apply-form [name=contact_preference]");
      if (sel) sel.value = "Text me";
    });
  });

  /* ---------- Cost card explainer ---------- */
  var explainBtn = $(".explain-btn");
  explainBtn.addEventListener("click", function () {
    var open = explainBtn.getAttribute("aria-expanded") !== "true";
    explainBtn.setAttribute("aria-expanded", String(open));
    $("#explain").classList.toggle("hidden", !open);
    explainBtn.querySelector("span").textContent = open ? "▴" : "▾";
  });

  /* ---------- Comparison table (desktop) and cards (mobile) ---------- */
  var compare = [
    { k: "Typical time to money", bank: "Weeks", card: "Immediate, but limited", puente: "As little as 24 hours*" },
    { k: "What they look at", bank: "Credit, collateral, tax returns, time in business", card: "Personal credit", puente: "Your business's recent sales" },
    { k: "Paperwork", bank: "Heavy", card: "Light", puente: "Bank statements + short application" },
    { k: "How cost is shown", bank: "Rate", card: "Rate (often high, compounding)", puente: "Total dollar cost, in writing, before you sign" },
    { k: "If you're declined", bank: "Often a hard no", card: "Lower limit", puente: "We'll tell you why and what would help" },
    { k: "Cheapest if you qualify?", bank: "Yes, usually", card: "Sometimes", puente: "No: you pay for speed and access" }
  ];
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  $("#compare-body").innerHTML = compare.map(function (r) {
    return "<tr><th scope=\"row\">" + esc(r.k) + "</th><td>" + esc(r.bank) + "</td><td>" + esc(r.card) + "</td><td class=\"p\">" + esc(r.puente) + "</td></tr>";
  }).join("");
  var cardFor = function (title, key, cls) {
    return "<div class=\"ccard" + (cls ? " " + cls : "") + "\"><strong>" + title + "</strong><dl>" +
      compare.map(function (r) { return "<dt>" + esc(r.k) + "</dt><dd>" + esc(r[key]) + "</dd>"; }).join("") + "</dl></div>";
  };
  $("#compare-cards").innerHTML = "<h3>Your Options When Cash Is Tight</h3>" +
    cardFor("Bank line of credit", "bank") + cardFor("Business credit card", "card") + cardFor("Puente cash advance", "puente", "p") +
    "<p class=\"small-muted\">*Subject to funding partner review.</p>";

  /* ---------- FAQ ---------- */
  var faqs = [
    ["Is this a loan?", "No. It's the purchase of a portion of your future sales. That's why it's reviewed differently than a bank loan."],
    ["What will it cost me?", "It depends on your business. Every offer shows the amount you receive, the total you pay back and the dollar cost before you sign."],
    ["Are there application fees?", "No. We never charge a fee to apply."],
    ["Does applying hurt my credit?", "We'll tell you exactly how our funding partner checks credit before you apply. Ask a specialist and you'll get a straight answer."]
  ];
  $("#faq-list").innerHTML = faqs.map(function (f, i) {
    return "<div class=\"faq-item\" style=\"margin-bottom:12px\"><button type=\"button\" aria-expanded=\"false\" aria-controls=\"faq-a" + i + "\">" + esc(f[0]) +
      "<span aria-hidden=\"true\">+</span></button><p id=\"faq-a" + i + "\" class=\"hidden\">" + esc(f[1]) + "</p></div>";
  }).join("");
  $$("#faq-list button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      $$("#faq-list button").forEach(function (b) {
        b.setAttribute("aria-expanded", "false");
        b.querySelector("span").textContent = "+";
        $("#" + b.getAttribute("aria-controls")).classList.add("hidden");
      });
      if (open) {
        btn.setAttribute("aria-expanded", "true");
        btn.querySelector("span").textContent = "−";
        $("#" + btn.getAttribute("aria-controls")).classList.remove("hidden");
      }
    });
  });

  /* ---------- Application form (Netlify Forms) ---------- */
  var form = $("#apply-form");
  var status = $("#form-status");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.className = "form-status";
    status.textContent = "";
    if (!form.checkValidity()) {
      var bad = form.querySelector(":invalid");
      status.className = "form-status error";
      status.textContent = bad && bad.name === "tcpa_consent"
        ? "Please check the consent box so a specialist can contact you."
        : "Please fill in every field so we can prepare your offer.";
      if (bad) bad.focus();
      return;
    }
    var phoneDigits = form.elements.phone.value.replace(/\D/g, "");
    if (phoneDigits.length < 10) {
      status.className = "form-status error";
      status.textContent = "Please enter a 10-digit mobile number.";
      form.elements.phone.focus();
      return;
    }
    form.elements.calculator_shortfall.value = lastShortfall ? fmt(lastShortfall) : "";
    form.elements.page_url.value = location.href.split("#")[0];
    form.elements.utm.value = location.search.replace(/^\?/, "");
    var btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    status.textContent = "Sending…";
    fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(new FormData(form)).toString()
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      form.classList.add("hidden");
      var ok = $("#form-success");
      ok.classList.remove("hidden");
      ok.focus();
    }).catch(function () {
      btn.disabled = false;
      status.className = "form-status error";
      status.textContent = cfg.phone
        ? "Something went wrong sending your request. Please call us instead."
        : "Something went wrong sending your request. Please try again in a minute.";
    });
  });

  var nl = $("#newsletter-form");
  nl.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!nl.checkValidity()) { nl.reportValidity(); return; }
    fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(new FormData(nl)).toString()
    }).then(function (res) {
      if (!res.ok) throw new Error();
      nl.querySelector("label").textContent = "You're subscribed. Thanks!";
      nl.querySelector("div").remove();
    }).catch(function () { nl.querySelector("label").textContent = "That didn't go through. Please try again."; });
  });

  /* ---------- Claude chat assistant ---------- */
  var launcher = $("#chat-launcher");
  var panel = $("#chat-panel");
  var log = $("#chat-log");
  var input = $("#chat-input");
  var chatForm = $("#chat-form");
  var suggest = $("#chat-suggest");
  var history = [];
  var busy = false;
  var greeted = false;

  var copy = {
    en: {
      greeting: "Hi! I'm Puente's assistant. Ask me anything about how a cash advance works, what it costs, or what you'd need to apply. ¿Prefiere español? Just write in Spanish.",
      suggestions: ["Is this a loan?", "How fast can I get funded?", "What do I need to apply?", "What will it cost me?"],
      placeholder: "Ask a question…",
      error: "Sorry, I couldn't answer just now. Please try again, or fill out the form and a specialist will reach out."
    },
    es: {
      greeting: "¡Hola! Soy el asistente de Puente. Pregúnteme cómo funciona un adelanto de efectivo, cuánto cuesta o qué necesita para aplicar.",
      suggestions: ["¿Esto es un préstamo?", "¿Qué tan rápido recibo el dinero?", "¿Qué necesito para aplicar?", "¿Cuánto me va a costar?"],
      placeholder: "Escriba su pregunta…",
      error: "Lo siento, no pude responder en este momento. Intente de nuevo o llene el formulario y un especialista le contactará."
    }
  };

  function addMsg(role, text) {
    var div = document.createElement("div");
    div.className = "msg " + role;
    div.textContent = text;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    return div;
  }
  function renderSuggestions(lang) {
    suggest.innerHTML = "";
    copy[lang].suggestions.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = s;
      b.addEventListener("click", function () { send(s); });
      suggest.appendChild(b);
    });
  }
  function openChat(lang) {
    lang = lang || currentLang;
    panel.classList.remove("hidden");
    launcher.classList.add("hidden");
    launcher.setAttribute("aria-expanded", "true");
    input.placeholder = copy[lang].placeholder;
    if (!greeted) {
      greeted = true;
      addMsg("assistant", copy[lang].greeting);
      history.push({ role: "assistant", content: copy[lang].greeting });
      renderSuggestions(lang);
    }
    input.focus();
  }
  function closeChat() {
    stopAudio();
    panel.classList.add("hidden");
    launcher.classList.remove("hidden");
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus();
  }
  launcher.addEventListener("click", function () { openChat(); });
  $("#chat-close").addEventListener("click", closeChat);
  panel.addEventListener("keydown", function (e) { if (e.key === "Escape") closeChat(); });
  $$("[data-open-chat]").forEach(function (b) {
    b.addEventListener("click", function () { openChat(b.dataset.openChat); });
  });

  function send(text) {
    text = (text || "").trim();
    if (!text || busy) return;
    busy = true;
    suggest.innerHTML = "";
    addMsg("user", text);
    history.push({ role: "user", content: text });
    input.value = "";
    input.style.height = "";
    $("#chat-send").disabled = true;
    var typing = addMsg("assistant", "");
    typing.innerHTML = "<span class=\"typing\" aria-label=\"Typing\"><i></i><i></i><i></i></span>";

    // The greeting is shown locally; the API conversation must start with a user turn.
    var payload = history.filter(function (m, i) { return !(i === 0 && m.role === "assistant"); });

    fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: payload.slice(-10), lang: currentLang })
    }).then(function (res) {
      return res.json().then(function (data) { return { ok: res.ok, data: data }; });
    }).then(function (r) {
      if (!r.ok || !r.data.reply) throw new Error((r.data && r.data.error) || "No reply");
      typing.textContent = r.data.reply;
      history.push({ role: "assistant", content: r.data.reply });
      speak(r.data.reply);
    }).catch(function () {
      typing.remove();
      history.pop(); // drop the unanswered user turn so roles keep alternating
      addMsg("error", copy[currentLang].error);
    }).then(function () {
      busy = false;
      $("#chat-send").disabled = false;
      log.scrollTop = log.scrollHeight;
      input.focus();
    });
  }
  chatForm.addEventListener("submit", function (e) { e.preventDefault(); send(input.value); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input.value); }
  });
  input.addEventListener("input", function () {
    input.style.height = "";
    input.style.height = Math.min(input.scrollHeight, 120) + "px";
  });
  /* ---------- Voice: speak to the assistant and hear replies (Deepgram) ---------- */
  var micBtn = $("#chat-mic");
  var voiceBtn = $("#chat-voice");
  var statusEl = $("#chat-status");
  var player = new Audio();
  var voiceOn = false;
  var voiceLang = null; // language detected from the visitor's speech
  var recorder = null, chunks = [], stopTimer = null;
  var SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";

  function setStatus(t) { statusEl.textContent = t || ""; statusEl.classList.toggle("hidden", !t); }
  function setVoice(on) { voiceOn = on; voiceBtn.setAttribute("aria-pressed", on ? "true" : "false"); if (!on) stopAudio(); }
  function stopAudio() { try { player.pause(); } catch (e) {} }
  voiceBtn.classList.remove("hidden");
  voiceBtn.addEventListener("click", function () {
    player.src = SILENT; player.play().catch(function () {}); // unlock audio on iPhone
    setVoice(!voiceOn);
  });

  function speak(text) {
    if (!voiceOn) return;
    var lang = voiceLang || (/[¿¡ñáéíóú]|\b(usted|que|para|el|los|su)\b/i.test(text) ? "es" : currentLang);
    fetch("/api/speak", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: text, lang: lang }) })
      .then(function (res) { if (!res.ok) throw new Error(); return res.blob(); })
      .then(function (b) { player.src = URL.createObjectURL(b); return player.play(); })
      .catch(function () {});
  }

  if (window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    micBtn.classList.remove("hidden");
    micBtn.addEventListener("click", function () {
      if (recorder && recorder.state === "recording") { recorder.stop(); return; }
      if (busy) return;
      stopAudio();
      player.src = SILENT; player.play().catch(function () {}); // unlock audio on iPhone
      setVoice(true);
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        chunks = [];
        recorder = new MediaRecorder(stream);
        recorder.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
        recorder.onstop = function () {
          clearTimeout(stopTimer);
          stream.getTracks().forEach(function (t) { t.stop(); });
          micBtn.classList.remove("recording");
          micBtn.setAttribute("aria-pressed", "false");
          var type = (recorder.mimeType || "audio/webm").split(";")[0];
          var blob = new Blob(chunks, { type: type });
          if (!blob.size) { setStatus(""); return; }
          setStatus(currentLang === "es" ? "Transcribiendo…" : "Transcribing…");
          fetch("/api/transcribe", { method: "POST", headers: { "Content-Type": type }, body: blob })
            .then(function (res) { return res.json().then(function (d) { if (!res.ok) throw new Error(); return d; }); })
            .then(function (d) {
              setStatus("");
              if (!d.text) { setStatus(currentLang === "es" ? "No le escuché. Intente de nuevo." : "I didn't catch that. Try again."); return; }
              voiceLang = d.lang;
              send(d.text);
            })
            .catch(function () { setStatus(currentLang === "es" ? "La voz no está disponible. Escriba su pregunta." : "Voice isn't available right now. Please type your question."); });
        };
        recorder.start();
        micBtn.classList.add("recording");
        micBtn.setAttribute("aria-pressed", "true");
        setStatus(currentLang === "es" ? "Escuchando… toque el micrófono para terminar." : "Listening… tap the mic when you're done.");
        stopTimer = setTimeout(function () { if (recorder.state === "recording") recorder.stop(); }, 30000);
      }).catch(function () {
        setStatus(currentLang === "es" ? "Permita el micrófono para hablar." : "Please allow the microphone to talk.");
      });
    });
  }
})();
