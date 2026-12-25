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
      return true;
    } catch (e) {
      return false;
    }
  }

  function timeNow() {
    var d = new Date();
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }

  function initNotesWidget() {
    var fab = document.createElement("button");
    fab.type = "button";
    fab.className = "notes-fab";
    fab.setAttribute("aria-label", "Abrir bloco de anotações desta página");
    fab.innerHTML = '<span class="notes-fab-dot" aria-hidden="true"></span><span>Anotações</span>';

    var panel = document.createElement("section");
    panel.className = "notes-panel";
    panel.setAttribute("aria-label", "Anotações locais da página");
    panel.hidden = true;

    panel.innerHTML =
      '<div class="notes-resize-handle" title="Arraste para redimensionar"></div>' +
      '<div class="notes-header">' +
      '  <span class="notes-header-title">Anotações desta página</span>' +
      '  <div class="notes-header-actions">' +
      '    <button type="button" class="notes-btn" data-action="copy" title="Copiar anotações">Copiar</button>' +
      '    <button type="button" class="notes-btn" data-action="export" title="Baixar arquivo .txt">Baixar</button>' +
      '    <button type="button" class="notes-btn" data-action="clear" title="Limpar anotações desta página">Limpar</button>' +
      '    <button type="button" class="notes-btn close" data-action="close" title="Fechar (Esc)">×</button>' +
      "  </div>" +
      "</div>" +
      '<textarea class="notes-textarea" placeholder="Escreva aqui comentários, ajustes ou anotações da reunião com o orientador... (salvo automaticamente neste computador apenas para esta página)"></textarea>' +
      '<div class="notes-footer">' +
      '  <span class="notes-status">Salvo localmente neste navegador</span>' +
      '  <span class="notes-page-tag"></span>' +
      "</div>";

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    var textarea = panel.querySelector(".notes-textarea");
    var statusEl = panel.querySelector(".notes-status");
    var pageTagEl = panel.querySelector(".notes-page-tag");
    var resizeHandle = panel.querySelector(".notes-resize-handle");

    pageTagEl.textContent = pageId;

    // Restaura tamanho customizado, se houver
    var savedSizeRaw = safeGet(sizeKey);
    if (savedSizeRaw) {
      try {
        var sz = JSON.parse(savedSizeRaw);
        if (sz && sz.w >= 260 && sz.h >= 200) {
          panel.style.width = sz.w + "px";
          panel.style.height = sz.h + "px";
        }
      } catch (e) {}
    }

    // Carrega anotação salva para esta página
    var savedText = safeGet(noteKey) || "";
    textarea.value = savedText;
    updateDot();

    function updateDot() {
      if (textarea.value.trim().length > 0) {
        fab.classList.add("has-content");
      } else {
        fab.classList.remove("has-content");
      }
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

    textarea.addEventListener("input", function () {
      var ok = safeSet(noteKey, textarea.value);
      updateDot();
      statusEl.textContent = ok
        ? "Salvo localmente às " + timeNow()
        : "Não foi possível salvar (localStorage indisponível)";
    });

    panel.addEventListener("click", function (ev) {
      var btn = ev.target.closest("button[data-action]");
      if (!btn) return;
      var action = btn.getAttribute("data-action");

      if (action === "close") {
        closePanel();
      } else if (action === "copy") {
        if (!textarea.value) {
          statusEl.textContent = "Nada para copiar";
          return;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(textarea.value).then(
            function () {
              statusEl.textContent = "Copiado para a área de transferência";
            },
            function () {
              textarea.select();
              document.execCommand("copy");
              statusEl.textContent = "Copiado";
            }
          );
        } else {
          textarea.select();
          document.execCommand("copy");
          statusEl.textContent = "Copiado";
        }
      } else if (action === "export") {
        var content = textarea.value || "";
        var blob = new Blob([content], { type: "text/plain;charset=utf-8" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = "anotacoes-" + pageId.replace(/[^a-zA-Z0-9_-]+/g, "_") + ".txt";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        statusEl.textContent = "Arquivo .txt baixado";
      } else if (action === "clear") {
        if (!textarea.value) return;
        if (window.confirm("Limpar todas as anotações salvas desta página?")) {
          textarea.value = "";
          safeSet(noteKey, "");
          updateDot();
          statusEl.textContent = "Anotações limpas";
        }
      }
    });

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && !panel.hidden) {
        closePanel();
      }
    });

    // Redimensionamento arrastando o canto superior esquerdo (ancorado no canto inferior direito)
    var resizing = false;
    var startX = 0;
    var startY = 0;
    var startW = 0;
    var startH = 0;

    function onPointerDown(ev) {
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
      var maxW = Math.max(260, window.innerWidth - 32);
      var maxH = Math.max(200, window.innerHeight - 32);
      var nextW = Math.min(maxW, Math.max(260, Math.round(startW + dx)));
      var nextH = Math.min(maxH, Math.max(200, Math.round(startH + dy)));
      panel.style.width = nextW + "px";
      panel.style.height = nextH + "px";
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
