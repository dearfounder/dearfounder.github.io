/* Dear Founder signup forms.
   - Endpoint comes from window.DF_SIGNUP_ENDPOINT in config.js.
   - Submits with fetch(..., { mode: "no-cors" }) as form-encoded data, which
     Google Apps Script web apps accept without a CORS preflight.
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

  function showThanks(form, saved) {
    var box = document.createElement("div");
    box.className = "thanks";
    box.setAttribute("role", "status");
    box.setAttribute("tabindex", "-1");
    var h = document.createElement("h3");
    var p = document.createElement("p");
    if (saved) {
      h.textContent = "Thank you.";
      p.textContent = "You're on the list. Watch your inbox for the next letter from Mario.";
    } else {
      // Preview mode: be honest that nothing was stored.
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
    var msg = form.querySelector(".form-msg");
    var btn = form.querySelector('button[type="submit"]');

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      msg.textContent = "";
      msg.classList.remove("error");
      email.removeAttribute("aria-invalid");

      var value = (email.value || "").trim();
      if (!EMAIL_RE.test(value)) {
        email.setAttribute("aria-invalid", "true");
        msg.textContent = "Please enter a valid email address.";
        msg.classList.add("error");
        email.focus();
        return;
      }

      var hp = form.querySelector('input[name="website"]');
      if (hp && hp.value) {
        // Likely a bot. Show the thank-you state, send nothing.
        showThanks(form, true);
        return;
      }

      if (!ENDPOINT) {
        console.warn("[Dear Founder] Signup endpoint is not configured (config.js: DF_SIGNUP_ENDPOINT is empty). This signup was NOT saved:", value);
        showThanks(form, false);
        return;
      }

      var first = form.querySelector('input[name="firstName"]');
      var data = new URLSearchParams();
      data.set("email", value);
      data.set("firstName", first ? first.value.trim() : "");
      data.set("source", source());
      data.set("userAgent", navigator.userAgent || "");
      data.set("website", "");

      btn.disabled = true;
      fetch(ENDPOINT, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        body: data.toString()
      }).then(function () {
        // no-cors gives an opaque response, so success can't be verified here.
        showThanks(form, true);
      }).catch(function (err) {
        console.error("[Dear Founder] Signup failed:", err);
        btn.disabled = false;
        msg.textContent = "Something went wrong. Please try again.";
        msg.classList.add("error");
      });
    });
  }

  document.querySelectorAll("form[data-signup]").forEach(wire);
})();
