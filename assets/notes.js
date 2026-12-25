(function () {
  "use strict";

  var pageId =
    (document.body && document.body.getAttribute("data-page-id")) ||
    window.location.pathname ||
    "index";
  var noteKey = "doutorado-atas:note:" + pageId;
  var sizeKey = "doutorado-atas:notes-size";

  function safeGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function safeSet(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch (e) {}
  }

  function initNotesWidget() {
    var fab = document.createElement("button");
    fab.type = "button";
    fab.className = "notes-fab";
    fab.setAttribute("aria-label", "Anotações");
    fab.innerHTML = '<span class="notes-fab-dot" aria-hidden="true"></span><span>Anotações</span>';

    var panel = document.createElement("section");
    panel.className = "notes-panel";
    panel.setAttribute("aria-label", "Anotações");
    panel.hidden = true;

    panel.innerHTML =
      '<div class="notes-resize-handle"></div>' +
      '<button type="button" class="notes-header" data-action="close">' +
      '  <span class="notes-header-title">Anotações</span>' +
      "</button>" +
      '<textarea class="notes-textarea"></textarea>';

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    var textarea = panel.querySelector(".notes-textarea");
    var headerBtn = panel.querySelector(".notes-header");
    var resizeHandle = panel.querySelector(".notes-resize-handle");

    var savedSizeRaw = safeGet(sizeKey);
    if (savedSizeRaw) {
      try {
        var sz = JSON.parse(savedSizeRaw);
        if (sz && sz.w >= 240 && sz.h >= 160) {
          panel.style.width = sz.w + "px";
          panel.style.height = sz.h + "px";
        }
      } catch (e) {}
    }

    textarea.value = safeGet(noteKey) || "";
    updateDot();

    function updateDot() {
      fab.classList.toggle("has-content", textarea.value.trim().length > 0);
    }

    function openPanel() {
      panel.hidden = false;
      fab.hidden = true;
      textarea.focus();
    }

    function closePanel() {
      panel.hidden = true;
      fab.hidden = false;
    }

    fab.addEventListener("click", openPanel);
    headerBtn.addEventListener("click", closePanel);

    textarea.addEventListener("input", function () {
      safeSet(noteKey, textarea.value);
      updateDot();
    });

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && !panel.hidden) {
        closePanel();
      }
    });

    var resizing = false;
    var startX = 0;
    var startY = 0;
    var startW = 0;
    var startH = 0;

    function onPointerDown(ev) {
      ev.stopPropagation();
      resizing = true;
      startX = ev.clientX;
      startY = ev.clientY;
      var rect = panel.getBoundingClientRect();
      startW = rect.width;
      startH = rect.height;
      document.body.style.userSelect = "none";
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
    }

    function onPointerMove(ev) {
      if (!resizing) return;
      var dx = startX - ev.clientX;
      var dy = startY - ev.clientY;
      var maxW = Math.max(240, window.innerWidth - 32);
      var maxH = Math.max(160, window.innerHeight - 32);
      panel.style.width = Math.min(maxW, Math.max(240, Math.round(startW + dx))) + "px";
      panel.style.height = Math.min(maxH, Math.max(160, Math.round(startH + dy))) + "px";
    }

    function onPointerUp() {
      if (!resizing) return;
      resizing = false;
      document.body.style.userSelect = "";
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      var rect = panel.getBoundingClientRect();
      safeSet(sizeKey, JSON.stringify({ w: Math.round(rect.width), h: Math.round(rect.height) }));
    }

    resizeHandle.addEventListener("pointerdown", onPointerDown);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initNotesWidget);
  } else {
    initNotesWidget();
  }
})();
