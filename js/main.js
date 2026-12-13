/* ==========================================================================
   नर नारायण सेवा आश्रम — interactions
   ========================================================================== */
(function () {
  "use strict";

  /* संपर्क ईमेल — इसे अपने वास्तविक ईमेल से बदलें */
  var CONTACT_EMAIL = "info@narnarayanashram.org";

  /* ---------- sticky header shadow ---------- */
  var header = document.querySelector(".site-header");

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- mobile navigation ---------- */
  var nav = document.getElementById("primaryNav");
  var navToggle = document.getElementById("navToggle");

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "मेन्यू खोलें");
  }

  if (nav && navToggle) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      navToggle.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "मेन्यू बंद करें" : "मेन्यू खोलें");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });

    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || navToggle.contains(event.target)) return;
      closeNav();
    });
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll("[data-reveal]");

  if ("IntersectionObserver" in window && revealEls.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- live content hooks ---------- */
  document.addEventListener("sitecontent:ready", function (event) {
    var data = event.detail || {};
    if (data.contact && data.contact.email) {
      CONTACT_EMAIL = data.contact.email;
      var contactForm = document.getElementById("contactForm");
      if (contactForm) contactForm.setAttribute("action", "mailto:" + data.contact.email);
    }
  });

  /* ---------- gallery filters ---------- */
  function applyFilter(filter) {
    document.querySelectorAll("[data-category]").forEach(function (item) {
      var show = filter === "all" || item.getAttribute("data-category") === filter;
      item.classList.toggle("is-hidden", !show);
    });
  }

  document.querySelectorAll("[data-filter]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-filter]").forEach(function (other) {
        other.classList.remove("is-active");
        other.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");
      applyFilter(btn.getAttribute("data-filter"));
    });
  });

  document.addEventListener("sitecontent:ready", function () {
    var active = document.querySelector("[data-filter].is-active");
    if (active) applyFilter(active.getAttribute("data-filter"));
  });

  /* ---------- lightbox ---------- */
  var lightbox = document.getElementById("lightbox");

  if (lightbox) {
    var lightboxImg = document.getElementById("lightboxImg");
    var lightboxCaption = document.getElementById("lightboxCaption");
    var closeBtn = lightbox.querySelector("[data-lightbox-close]");
    var lastFocus = null;

    function openLightbox(item) {
      var img = item.querySelector("img");
      var caption = item.querySelector("figcaption");
      if (!img) return;

      lastFocus = document.activeElement;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt || "";
      lightboxCaption.textContent = caption ? caption.innerText.trim() : "";
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    }

    function prepareItems() {
      document.querySelectorAll(".gallery-item").forEach(function (item) {
        if (!item.hasAttribute("tabindex")) item.setAttribute("tabindex", "0");
        if (!item.hasAttribute("role")) item.setAttribute("role", "button");
      });
    }

    prepareItems();
    document.addEventListener("sitecontent:ready", prepareItems);

    document.addEventListener("click", function (event) {
      var item = event.target.closest ? event.target.closest(".gallery-item") : null;
      if (item) openLightbox(item);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Enter" && event.key !== " ") return;
      var item = event.target.closest ? event.target.closest(".gallery-item") : null;
      if (!item) return;
      event.preventDefault();
      openLightbox(item);
    });

    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && lightbox.classList.contains("is-open")) {
        closeLightbox();
      }
    });
  }

  /* ---------- contact form (mailto) ---------- */
  var form = document.getElementById("contactForm");

  if (form) {
    var status = document.getElementById("formStatus");

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var data = new FormData(form);
      var name = String(data.get("name") || "").trim();
      var phone = String(data.get("phone") || "").trim();
      var subject = String(data.get("subject") || "सामान्य पूछताछ");
      var message = String(data.get("message") || "").trim();

      var body = [
        "नाम: " + name,
        "मोबाइल: " + phone,
        "विषय: " + subject,
        "",
        "संदेश:",
        message,
      ].join("\n");

      var mailto =
        "mailto:" +
        CONTACT_EMAIL +
        "?subject=" +
        encodeURIComponent("वेबसाइट संपर्क: " + subject) +
        "&body=" +
        encodeURIComponent(body);

      window.location.href = mailto;

      if (status) {
        status.textContent =
          "धन्यवाद, " + name + "! आपका ईमेल ऐप खुल रहा है — संदेश भेजने के लिए उसमें Send दबाएँ।";
        status.classList.add("is-visible");
      }
    });
  }
})();
