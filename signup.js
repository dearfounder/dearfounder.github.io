/* Dear Founder signup form.
   - Endpoint comes from window.DF_SIGNUP_ENDPOINT in config.js.
   - Submits with fetch(..., { mode: "no-cors" }) as form-encoded data, which
     Google Apps Script web apps accept without a CORS preflight.
   - The Full name value is sent as "firstName" (the parameter the deployed
     Apps Script reads into the name column) and also as "fullName".
   - "website" is a honeypot field; bots that fill it are silently dropped. */
(function () {
  "use strict";

  var ENDPOINT = (window.DF_SIGNUP_ENDPOINT || "").trim();
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function source() {
    try {
      var p = new URLSearchParams(window.location.search);
      var utm = p.get("utm_source");
      if (utm) return utm.slice(0, 100);
      if (document.referrer) return new URL(document.referrer).hostname.slice(0, 100);
    } catch (e) {}
    return "landing-page";
  }

  var CHECK_SVG = '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4.5 10.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function showThanks(form, saved, name) {
    var box = document.createElement("div");
    box.className = "thanks";
    box.setAttribute("role", "status");
    box.setAttribute("tabindex", "-1");
    if (saved) {
      var icon = document.createElement("div");
      icon.className = "check";
      icon.innerHTML = CHECK_SVG;
      box.appendChild(icon);
    }
    var h = document.createElement("h3");
    var p = document.createElement("p");
    if (saved) {
      var firstName = (name || "").trim().split(/\s+/)[0] || "";
      h.textContent = firstName ? "You're in, " + firstName + "." : "You're in.";
      p.textContent = "Watch your inbox. Your next letter from Mario arrives Sunday.";
    } else {
      h.textContent = "Thanks for stopping by.";
      p.textContent = "Signups aren't connected yet, so your email wasn't saved. Please check back soon.";
    }
    box.appendChild(h);
    box.appendChild(p);
    form.replaceWith(box);
    box.focus({ preventScroll: true });
  }

  function wire(form) {
    var email = form.querySelector('input[name="email"]');
    var nameInput = form.querySelector('input[name="firstName"]');
    var msg = form.querySelector(".form-msg");
    var btn = form.querySelector('button[type="submit"]');
    var btnLabel = btn.querySelector(".btn-label") || btn;

    function fail(input, text) {
      input.setAttribute("aria-invalid", "true");
      msg.textContent = text;
      msg.classList.add("error");
      input.focus();
    }

    [email, nameInput].forEach(function (el) {
      if (!el) return;
      el.addEventListener("input", function () {
        el.removeAttribute("aria-invalid");
        if (msg.classList.contains("error")) { msg.textContent = ""; msg.classList.remove("error"); }
      });
    });

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      msg.textContent = "";
      msg.classList.remove("error");
      email.removeAttribute("aria-invalid");
      if (nameInput) nameInput.removeAttribute("aria-invalid");

      var fullName = nameInput ? (nameInput.value || "").trim().replace(/\s+/g, " ") : "";
      if (nameInput && !fullName) {
        fail(nameInput, "Please enter your full name.");
        return;
      }

      var value = (email.value || "").trim();
      if (!EMAIL_RE.test(value)) {
        fail(email, "Please enter a valid email address.");
        return;
      }

      var hp = form.querySelector('input[name="website"]');
      if (hp && hp.value) {
        showThanks(form, true, fullName);
        return;
      }

      if (!ENDPOINT) {
        console.warn("[Dear Founder] Signup endpoint is not configured (config.js: DF_SIGNUP_ENDPOINT is empty). This signup was NOT saved:", value);
        showThanks(form, false, fullName);
        return;
      }

      var data = new URLSearchParams();
      data.set("email", value);
      data.set("firstName", fullName.slice(0, 80));
      data.set("fullName", fullName.slice(0, 80));
      data.set("source", source());
      data.set("userAgent", navigator.userAgent || "");
      data.set("website", "");

      var original = btnLabel.textContent;
      btn.disabled = true;
      btn.classList.add("is-loading");
      btnLabel.textContent = "Subscribing\u2026";

      fetch(ENDPOINT, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        body: data.toString()
      }).then(function () {
        // no-cors gives an opaque response, so success can't be verified here.
        showThanks(form, true, fullName);
      }).catch(function (err) {
        console.error("[Dear Founder] Signup failed:", err);
        btn.disabled = false;
        btn.classList.remove("is-loading");
        btnLabel.textContent = original;
        msg.textContent = "Something went wrong. Please try again.";
        msg.classList.add("error");
      });
    });
  }

  document.querySelectorAll("form[data-signup]").forEach(wire);
})();
