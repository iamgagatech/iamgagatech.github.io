/* Gaga Tech — small enhancements only.
   Progressive: the page is fully usable without this file. */
(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Footer year */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* Scroll reveal — one gentle rise, then it stays. */
  var revealEls = document.querySelectorAll(".reveal");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("in-view"); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { observer.observe(el); });
  }

  /* Project form — submit via Formspree without leaving the page.
     Falls back to a plain POST if anything goes wrong. */
  var form = document.querySelector(".project-form");
  var status = document.getElementById("formStatus");
  if (!form || !status) return;

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var button = form.querySelector(".btn-submit");
    button.disabled = true;
    var originalLabel = button.textContent;
    button.textContent = "Sending…";
    status.hidden = true;
    status.className = "form-status";

    fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { "Accept": "application/json" }
    }).then(function (response) {
      if (response.ok) {
        form.reset();
        status.textContent = "Thank you — your project request has been sent. Gaga Tech will be in touch by email.";
        status.classList.add("ok");
      } else {
        throw new Error("Submission failed");
      }
    }).catch(function () {
      status.innerHTML = "Something went wrong sending that. Please email <a href=\"mailto:iamgagatech@gmail.com\">iamgagatech@gmail.com</a> instead.";
      status.classList.add("err");
    }).then(function () {
      status.hidden = false;
      button.disabled = false;
      button.textContent = originalLabel;
    });
  });
})();
