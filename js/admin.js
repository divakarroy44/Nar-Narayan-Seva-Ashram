/* ==========================================================================
   नर नारायण सेवा आश्रम — Admin panel logic
   data/site.json ko GitHub Contents API se load aur publish karta hai.
   Token sirf sessionStorage me rehta hai (tab band = token gone).
   ========================================================================== */
(function () {
  "use strict";

  var FILE = "data/site.json";
  var REPO_DEFAULT = "divakarroy44/Nar-Narayan-Seva-Ashram";

  var SECTIONS = [
    {
      id: "general",
      title: "घोषणा पट्टी",
      hint: "साइट के ऊपर दिखने वाली एक पंक्ति",
      fields: [{ path: "announcement", label: "घोषणा", type: "textarea", full: true }]
    },
    {
      id: "contact",
      title: "संपर्क विवरण",
      hint: "फ़ोन, ईमेल, पता और नक्शा",
      fields: [
        { path: "contact.phoneDisplay", label: "फ़ोन (दिखने वाला)", ph: "+91 98765 43210" },
        { path: "contact.phone", label: "फ़ोन लिंक (tel:)", ph: "+919876543210" },
        { path: "contact.whatsapp", label: "WhatsApp नंबर", ph: "919876543210" },
        { path: "contact.email", label: "ईमेल", type: "email", ph: "info@example.org" },
        { path: "contact.addressLine1", label: "पता पंक्ति 1" },
        { path: "contact.addressLine2", label: "पता पंक्ति 2" },
        { path: "contact.addressLine3", label: "पता पंक्ति 3" },
        { path: "contact.mapLink", label: "Google Maps लिंक", full: true },
        { path: "contact.mapEmbed", label: "Google Maps embed URL", type: "textarea", full: true }
      ]
    },
    {
      id: "timings",
      title: "दर्शन एवं आरती समय",
      hint: "हर पेज के टॉपबार और फुटर में दिखता है",
      fields: [
        { path: "timings.aartiMorning", label: "प्रातः आरती", ph: "6:00 AM" },
        { path: "timings.aartiEvening", label: "संध्या आरती", ph: "7:00 PM" },
        { path: "timings.darshanMorning", label: "प्रातः दर्शन", ph: "6:30 – 12:00" },
        { path: "timings.darshanEvening", label: "सायं दर्शन", ph: "4:00 – 9:00" },
        { path: "timings.sunday", label: "रविवार विशेष", full: true, ph: "प्रत्येक रविवार भजन संध्या" }
      ]
    },
    {
      id: "guru",
      title: "पूज्य गुरुदेव",
      hint: "नाम, परिचय और फ़ोटो",
      fields: [
        { path: "guru.name", label: "नाम (हिंदी)", full: true },
        { path: "guru.english", label: "नाम (English)", full: true },
        { path: "guru.hindi", label: "परिचय (हिंदी)", type: "textarea", full: true },
        { path: "guru.englishText", label: "परिचय (English)", type: "textarea", full: true },
        { path: "guru.photo", label: "फ़ोटो पथ / URL", full: true, ph: "assets/photos/guru.jpg" }
      ]
    },
    {
      id: "donation",
      title: "दान विवरण",
      hint: "खाली छोड़ने पर वह पंक्ति नहीं दिखेगी",
      fields: [
        { path: "donation.note", label: "दान संदेश", type: "textarea", full: true },
        { path: "donation.upi", label: "UPI ID", ph: "ashram@upi" },
        { path: "donation.bankName", label: "बैंक" },
        { path: "donation.accountName", label: "खाता नाम" },
        { path: "donation.accountNumber", label: "खाता संख्या" },
        { path: "donation.ifsc", label: "IFSC" },
        { path: "donation.branch", label: "शाखा" }
      ]
    },
    {
      id: "schedule",
      title: "दैनिक कार्यक्रम",
      hint: "क्रम बदलने के लिए पंक्तियाँ हटाकर फिर जोड़ें",
      list: "schedule",
      keys: [
        { key: "time", label: "समय", ph: "6:00 AM" },
        { key: "name", label: "कार्यक्रम" },
        { key: "note", label: "टिप्पणी", wide: true }
      ]
    },
    {
      id: "gallery",
      title: "गैलरी",
      hint: "फ़ोटो पहले assets/photos में अपलोड करें, फिर पथ यहाँ लिखें",
      list: "gallery",
      thumb: "src",
      keys: [
        { key: "src", label: "चित्र पथ / URL", wide: true, ph: "assets/photos/hero-1.jpg" },
        { key: "category", label: "श्रेणी", ph: "मंदिर / गुरु / आरती / उत्सव / सेवा" },
        { key: "title", label: "शीर्षक" },
        { key: "sub", label: "उपशीर्षक", wide: true },
        { key: "alt", label: "Alt विवरण (पहुँच)", wide: true }
      ]
    },
    {
      id: "festivals",
      title: "पर्व एवं उत्सव",
      hint: "तिथियाँ पंचांग अनुसार बदलती हैं",
      list: "festivals",
      keys: [
        { key: "month", label: "माह", ph: "फाल्गुन" },
        { key: "date", label: "तिथि", ph: "पंचांग अनुसार" },
        { key: "title", label: "उत्सव", wide: true },
        { key: "desc", label: "विवरण", wide: true, type: "textarea" }
      ]
    }
  ];

  var state = { token: "", repo: REPO_DEFAULT, branch: "main", sha: "", data: null, dirty: false, publishing: false };

  var loginView = document.getElementById("loginView");
  var editorView = document.getElementById("editorView");
  var loginForm = document.getElementById("loginForm");
  var loginStatus = document.getElementById("loginStatus");
  var editorForm = document.getElementById("editorForm");
  var saveStatus = document.getElementById("saveStatus");
  var logoutBtn = document.getElementById("logoutBtn");
  var repoLabel = document.getElementById("repoLabel");
  var publishBtns = [document.getElementById("publishBtn"), document.getElementById("publishBtnBottom")];
  var reloadBtn = document.getElementById("reloadBtn");
  var downloadBtn = document.getElementById("downloadBtn");

  /* ---------- helpers ---------- */

  function escAttr(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function get(obj, path) {
    return path.split(".").reduce(function (acc, key) { return acc == null ? undefined : acc[key]; }, obj);
  }

  function set(obj, path, value) {
    var keys = path.split(".");
    var last = keys.pop();
    var cur = obj;
    keys.forEach(function (key) {
      if (cur[key] == null || typeof cur[key] !== "object") cur[key] = {};
      cur = cur[key];
    });
    cur[last] = value;
  }

  function b64ToUtf8(b64) {
    var bin = atob(String(b64 || "").replace(/\s/g, ""));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8").decode(bytes);
  }

  function utf8ToB64(text) {
    var bytes = new TextEncoder().encode(text);
    var bin = "";
    var chunk = 0x8000;
    for (var i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function status(el, message, kind) {
    el.textContent = message || "";
    el.classList.remove("is-ok", "is-error", "is-busy");
    if (kind) el.classList.add("is-" + kind);
  }

  function friendly(statusCode) {
    if (statusCode === 401) return "टोकन गलत या समाप्त हो गया है। नया टोकन बनाकर फिर लॉगिन करें।";
    if (statusCode === 403) return "इस टोकन के पास लिखने की अनुमति नहीं है। टोकन में “repo” अनुमति जाँचें।";
    if (statusCode === 404) return "Repository, branch या data/site.json नहीं मिला। नाम जाँचें।";
    if (statusCode === 409) return "फ़ाइल कहीं और से बदल गई है। “फिर लोड करें” दबाकर दोबारा बदलाव करें।";
    if (statusCode === 422) return "फ़ाइल स्वीकार नहीं हुई — सामग्री बहुत बड़ी या अमान्य हो सकती है।";
    if (statusCode === 0) return "इंटरनेट कनेक्शन नहीं मिला। नेटवर्क जाँचकर दोबारा कोशिश करें।";
    return "GitHub त्रुटि (" + statusCode + ")। कृपया दोबारा कोशिश करें।";
  }

  function fileUrl() {
    return "data/site.json".split("/").map(encodeURIComponent).join("/");
  }

  function api(path, options) {
    options = options || {};
    var headers = Object.assign({
      Accept: "application/vnd.github+json",
      Authorization: "Bearer " + state.token,
      "X-GitHub-Api-Version": "2022-11-28"
    }, options.headers || {});
    var init = { method: options.method || "GET", headers: headers, cache: "no-store" };
    if (options.body) init.body = options.body;

    return fetch("https://api.github.com" + path, init)
      .catch(function () { var e = new Error(friendly(0)); e.status = 0; throw e; })
      .then(function (res) {
        return res.text().then(function (text) {
          var body = null;
          try { body = text ? JSON.parse(text) : null; } catch (err) { body = null; }
          if (!res.ok) {
            var error = new Error(friendly(res.status) + (body && body.message ? " — " + body.message : ""));
            error.status = res.status;
            throw error;
          }
          return body;
        });
      });
  }

  /* ---------- editor rendering ---------- */

  function fieldHtml(field, value) {
    var input;
    if (field.type === "textarea") {
      input = '<textarea data-path="' + escAttr(field.path) + '" rows="2" placeholder="' + escAttr(field.ph || "") + '">' +
        escAttr(value) + "</textarea>";
    } else {
      input = '<input data-path="' + escAttr(field.path) + '" type="' + (field.type || "text") + '" value="' +
        escAttr(value) + '" placeholder="' + escAttr(field.ph || "") + '" spellcheck="false">';
    }
    return '<div class="admin-field' + (field.full || field.type === "textarea" ? " admin-field--wide" : "") + '">' +
      "<label>" + escAttr(field.label) + "</label>" + input + "</div>";
  }

  function sectionHtml(section) {
    var body;
    if (section.list) {
      var rows = (state.data[section.list] || []).map(function (item) {
        return rowHtml(section, item);
      }).join("");
      body = '<div class="admin-rows" data-rows="' + escAttr(section.list) + '">' + rows + "</div>" +
        '<p class="admin-empty" data-empty="' + escAttr(section.list) + '"' + (rows ? " hidden" : "") + ">कोई पंक्ति नहीं — नीचे “जोड़ें” दबाएँ।</p>" +
        '<div class="admin-add"><button class="admin-btn admin-btn--ghost" type="button" data-add="' + escAttr(section.list) + '">+ पंक्ति जोड़ें</button></div>';
    } else {
      body = '<div class="admin-fields">' + section.fields.map(function (field) {
        return fieldHtml(field, get(state.data, field.path));
      }).join("") + "</div>";
    }

    return '<section class="admin-section" data-section="' + escAttr(section.id) + '">' +
      '<div class="admin-section__head"><h2>' + escAttr(section.title) + "</h2><p>" + escAttr(section.hint) + "</p></div>" +
      body + "</section>";
  }

  function rowHtml(section, item) {
    item = item || {};
    var fields = section.keys.map(function (key) {
      var wide = key.wide || key.type === "textarea";
      var control = key.type === "textarea"
        ? '<textarea data-key="' + escAttr(key.key) + '" rows="2" placeholder="' + escAttr(key.ph || "") + '">' + escAttr(item[key.key]) + "</textarea>"
        : '<input data-key="' + escAttr(key.key) + '" type="text" value="' + escAttr(item[key.key]) + '" placeholder="' + escAttr(key.ph || "") + '" spellcheck="false">';
      return '<div class="admin-field' + (wide ? " admin-field--wide" : "") + '"><label>' + escAttr(key.label) + "</label>" + control + "</div>";
    }).join("");

    var thumb = "";
    if (section.thumb) {
      thumb = '<div class="admin-row__thumb"><img class="admin-row__media" data-thumb alt="" src="' + escAttr(item[section.thumb] || "") + '"></div>';
    }

    return '<div class="admin-row">' + thumb + fields +
      '<div class="admin-row__foot"><button class="admin-btn admin-btn--danger" type="button" data-remove>× हटाएँ</button></div></div>';
  }

  function sectionById(id) {
    for (var i = 0; i < SECTIONS.length; i += 1) if (SECTIONS[i].list === id) return SECTIONS[i];
    return null;
  }

  function markDirty() {
    if (!state.dirty) {
      state.dirty = true;
      status(saveStatus, "● अप्रकाशित बदलाव — नीचे “प्रकाशित करें” दबाएँ।", "busy");
    }
  }

  function renderEditor() {
    editorForm.innerHTML = SECTIONS.map(sectionHtml).join("");
    repoLabel.textContent = state.repo + " · " + state.branch + " · data/site.json";
  }

  /* ---------- form reading ---------- */

  function readForm() {
    var data = {};
    document.querySelectorAll("[data-path]").forEach(function (input) {
      set(data, input.getAttribute("data-path"), input.value.trim());
    });

    SECTIONS.forEach(function (section) {
      if (!section.list) return;
      var rows = [];
      document.querySelectorAll('[data-rows="' + section.list + '"] .admin-row').forEach(function (row) {
        var item = {};
        section.keys.forEach(function (key) {
          var input = row.querySelector('[data-key="' + key.key + '"]');
          item[key.key] = input ? input.value.trim() : "";
        });
        rows.push(item);
      });
      data[section.list] = rows;
    });
    return data;
  }

  function validate(data) {
    if (!data.announcement) return "घोषणा खाली नहीं हो सकती।";
    if (!data.contact || !data.contact.phoneDisplay) return "संपर्क फ़ोन भरें।";
    if (!data.gallery || !data.gallery.length) return "गैलरी में कम से कम एक चित्र रखें।";
    return "";
  }

  /* ---------- actions ---------- */

  function showEditor() {
    loginView.hidden = true;
    editorView.hidden = false;
    logoutBtn.hidden = false;
    state.dirty = false;
    status(saveStatus, "सामग्री लोड हो गई — अब बदलाव करें।", "");
  }

  function showLogin() {
    loginView.hidden = false;
    editorView.hidden = true;
    logoutBtn.hidden = true;
  }

  function load() {
    status(loginStatus, "GitHub से सामग्री लोड हो रही है…", "busy");
    return api("/repos/" + state.repo + "/contents/" + fileUrl() + "?ref=" + encodeURIComponent(state.branch))
      .then(function (file) {
        state.sha = file.sha;
        state.data = JSON.parse(b64ToUtf8(file.content));
        renderEditor();
        showEditor();
        status(loginStatus, "", "");
      })
      .catch(function (error) {
        showLogin();
        status(loginStatus, error.message, "error");
        throw error;
      });
  }

  function setPublishing(on) {
    state.publishing = on;
    publishBtns.forEach(function (btn) {
      if (!btn) return;
      btn.disabled = on;
      btn.textContent = on ? "प्रकाशित हो रहा है…" : "प्रकाशित करें";
    });
  }

  function publish() {
    if (state.publishing) return;
    var data;
    try {
      data = readForm();
    } catch (error) {
      status(saveStatus, "फ़ॉर्म पढ़ा नहीं जा सका: " + error.message, "error");
      return;
    }
    var problem = validate(data);
    if (problem) {
      status(saveStatus, problem, "error");
      return;
    }
    var json = JSON.stringify(data, null, 2) + "\n";

    setPublishing(true);
    status(saveStatus, "GitHub पर सुरक्षित हो रहा है…", "busy");

    api("/repos/" + state.repo + "/contents/" + fileUrl(), {
      method: "PUT",
      body: JSON.stringify({
        message: "content: admin panel update",
        content: utf8ToB64(json),
        sha: state.sha,
        branch: state.branch
      })
    })
      .then(function (res) {
        state.sha = res.content.sha;
        state.data = data;
        state.dirty = false;
        status(saveStatus, "✓ प्रकाशित! GitHub Pages 1–2 मिनट में नई सामग्री दिखाएगा।", "ok");
      })
      .catch(function (error) {
        status(saveStatus, error.message, "error");
      })
      .then(function () { setPublishing(false); });
  }

  function download() {
    var data = readForm();
    var json = JSON.stringify(data, null, 2) + "\n";
    var stamp = new Date().toISOString().slice(0, 16).replace(/[T:]/g, "-");
    var blob = new Blob([json], { type: "application/json;charset=utf-8" });
    var link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "site-" + stamp + ".json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(link.href); }, 2000);
    status(saveStatus, "बैकअप फ़ाइल डाउनलोड हो गई।", "ok");
  }

  function logout() {
    try { sessionStorage.removeItem("ashram-admin"); } catch (error) {}
    state.token = "";
    window.location.href = "admin.html";
  }

  /* ---------- events ---------- */

  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var token = document.getElementById("token").value.trim();
    var repo = document.getElementById("repo").value.trim();
    var branch = document.getElementById("branch").value.trim() || "main";

    if (!token) return status(loginStatus, "GitHub टोकन भरें।", "error");
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) return status(loginStatus, "Repository इस तरह लिखें: user/repo", "error");

    state.token = token;
    state.repo = repo;
    state.branch = branch;

    try {
      sessionStorage.setItem("ashram-admin", JSON.stringify({ token: token, repo: repo, branch: branch }));
    } catch (error) {}

    load().catch(function () {});
  });

  logoutBtn.addEventListener("click", logout);
  if (reloadBtn) reloadBtn.addEventListener("click", function () {
    if (state.dirty && !window.confirm("अप्रकाशित बदलाव खत्म हो जाएंगे। फिर लोड करें?")) return;
    load().catch(function () {});
  });
  if (downloadBtn) downloadBtn.addEventListener("click", download);
  publishBtns.forEach(function (btn) { if (btn) btn.addEventListener("click", publish); });

  editorForm.addEventListener("submit", function (event) { event.preventDefault(); });
  editorForm.addEventListener("input", function (event) {
    markDirty();
    var row = event.target.closest ? event.target.closest(".admin-row") : null;
    var section = row && row.parentElement ? sectionById(row.parentElement.getAttribute("data-rows")) : null;
    if (section && section.thumb) {
      var input = row.querySelector('[data-key="' + section.thumb + '"]');
      var thumb = row.querySelector("[data-thumb]");
      if (input && thumb) thumb.src = input.value.trim();
    }
  });

  editorForm.addEventListener("click", function (event) {
    var addBtn = event.target.closest ? event.target.closest("[data-add]") : null;
    if (addBtn) {
      var section = sectionById(addBtn.getAttribute("data-add"));
      var rows = editorForm.querySelector('[data-rows="' + section.list + '"]');
      rows.insertAdjacentHTML("beforeend", rowHtml(section, {}));
      var empty = editorForm.querySelector('[data-empty="' + section.list + '"]');
      if (empty) empty.hidden = true;
      markDirty();
      return;
    }

    var removeBtn = event.target.closest ? event.target.closest("[data-remove]") : null;
    if (removeBtn) {
      var row = removeBtn.closest(".admin-row");
      var rowsBox = row.parentElement;
      var list = rowsBox.getAttribute("data-rows");
      row.remove();
      var emptyNote = editorForm.querySelector('[data-empty="' + list + '"]');
      var left = rowsBox.querySelectorAll(".admin-row").length;
      if (emptyNote) emptyNote.hidden = left > 0;
      markDirty();
    }
  });

  window.addEventListener("beforeunload", function (event) {
    if (state.dirty) {
      event.preventDefault();
      event.returnValue = "";
    }
  });

  /* ---------- auto resume ---------- */

  (function resume() {
    var saved = null;
    try { saved = JSON.parse(sessionStorage.getItem("ashram-admin") || "null"); } catch (error) {}
    if (!saved || !saved.token) return;

    state.token = saved.token;
    state.repo = saved.repo || REPO_DEFAULT;
    state.branch = saved.branch || "main";
    document.getElementById("token").value = saved.token;
    document.getElementById("repo").value = state.repo;
    document.getElementById("branch").value = state.branch;
    load().catch(function () {});
  })();
})();
