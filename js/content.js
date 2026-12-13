/* ==========================================================================
   नर नारायण सेवा आश्रम — live content loader
   data/site.json se contact, timings, gallery, schedule aur festivals bharta hai.
   Agar file na mile (file:// se kholne par) to HTML ke defaults hi dikhte hain.
   ========================================================================== */
(function () {
  "use strict";

  var esc = function (value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  };

  function get(obj, path) {
    return path.split(".").reduce(function (acc, key) {
      return acc == null ? undefined : acc[key];
    }, obj);
  }

  function fillText(root, data) {
    root.querySelectorAll("[data-bind]").forEach(function (el) {
      var value = get(data, el.getAttribute("data-bind"));
      if (value != null && value !== "") el.textContent = value;
    });

    root.querySelectorAll("[data-bind-template]").forEach(function (el) {
      var tpl = el.getAttribute("data-bind-template");
      el.innerHTML = tpl.replace(/\{([a-zA-Z0-9_.]+)\}/g, function (_, path) {
        return esc(get(data, path));
      });
    });

    root.querySelectorAll("[data-bind-href]").forEach(function (el) {
      var value = get(data, el.getAttribute("data-bind-href"));
      if (!value) return;
      var prefix = el.getAttribute("data-href-prefix") || "";
      var suffix = el.getAttribute("data-href-suffix") || "";
      el.setAttribute("href", prefix + value + suffix);
    });

    root.querySelectorAll("[data-bind-src]").forEach(function (el) {
      var value = get(data, el.getAttribute("data-bind-src"));
      if (value) el.setAttribute("src", value);
    });
  }

  function renderSchedule(data) {
    var box = document.getElementById("scheduleRows");
    if (!box || !Array.isArray(data.schedule) || !data.schedule.length) return;

    box.innerHTML = data.schedule
      .map(function (row) {
        return (
          '<div class="schedule__row">' +
          '<span class="schedule__time">' + esc(row.time) + "</span>" +
          '<span class="schedule__name">' + esc(row.name) + "</span>" +
          '<span class="schedule__note">' + esc(row.note) + "</span>" +
          "</div>"
        );
      })
      .join("");
  }

  function renderGallery(data) {
    var grid = document.getElementById("galleryGrid");
    if (!grid || !Array.isArray(data.gallery) || !data.gallery.length) return;

    grid.innerHTML = data.gallery
      .map(function (item, index) {
        return (
          '<figure class="gallery-item" data-category="' + esc(item.category) + '" style="--d:' + (index % 3) * 0.08 + 's">' +
          '<img src="' + esc(item.src) + '" alt="' + esc(item.alt || item.title) + '" loading="lazy">' +
          "<figcaption><strong>" + esc(item.title) + "</strong>" + esc(item.sub) + "</figcaption>" +
          "</figure>"
        );
      })
      .join("");
  }

  function renderFestivals(data) {
    var grid = document.getElementById("festivalGrid");
    if (!grid || !Array.isArray(data.festivals) || !data.festivals.length) return;

    grid.innerHTML = data.festivals
      .map(function (item, index) {
        return (
          '<article class="festival-card" style="--d:' + Math.min(index, 6) * 0.06 + 's">' +
          '<span class="festival-card__month">' + esc(item.month) + "</span>" +
          "<h3>" + esc(item.title) + "</h3>" +
          "<p>" + esc(item.desc) + "</p>" +
          '<span class="festival-card__date">' + esc(item.date) + "</span>" +
          "</article>"
        );
      })
      .join("");
  }

  function renderDonation(data) {
    var box = document.getElementById("donationDetails");
    if (!box) return;
    var d = data.donation || {};
    var rows = [];
    var hasDetails = d.upi || d.accountNumber || d.ifsc || d.bankName;
    if (!hasDetails) {
      box.hidden = true;
      return;
    }
    if (d.upi) rows.push(["UPI", d.upi]);
    if (d.bankName) rows.push(["बैंक", d.bankName]);
    if (d.accountName) rows.push(["खाता नाम", d.accountName]);
    if (d.accountNumber) rows.push(["खाता संख्या", d.accountNumber]);
    if (d.ifsc) rows.push(["IFSC", d.ifsc]);
    if (d.branch) rows.push(["शाखा", d.branch]);
    box.hidden = false;
    box.innerHTML = rows
      .map(function (row) {
        return "<li><span>" + esc(row[0]) + "</span><strong>" + esc(row[1]) + "</strong></li>";
      })
      .join("");
  }

  fetch("data/site.json", { cache: "no-store" })
    .then(function (res) {
      if (!res.ok) throw new Error("site.json " + res.status);
      return res.json();
    })
    .then(function (data) {
      fillText(document, data);
      renderSchedule(data);
      renderGallery(data);
      renderFestivals(data);
      renderDonation(data);
      document.documentElement.dataset.content = "live";
      document.dispatchEvent(new CustomEvent("sitecontent:ready", { detail: data }));
    })
    .catch(function () {
      /* file:// ya offline — static HTML defaults rakhte hain */
    });
})();
