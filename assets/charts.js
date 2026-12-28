(function () {
  "use strict";

  function initInteractiveCharts() {
    var charts = document.querySelectorAll("svg.interactive-chart");
    if (!charts.length) return;

    var tip = document.createElement("div");
    tip.className = "chart-tooltip";
    tip.setAttribute("role", "tooltip");
    tip.hidden = true;
    document.body.appendChild(tip);

    var activeEl = null;

    function formatTip(raw) {
      var lines = raw.split("\n");
      tip.textContent = "";
      for (var i = 0; i < lines.length; i++) {
        var div = document.createElement("div");
        if (i === 0) div.className = "chart-tooltip-title";
        div.textContent = lines[i];
        tip.appendChild(div);
      }
    }

    function positionTip(ev) {
      var pad = 14;
      var vw = window.innerWidth;
      var vh = window.innerHeight;
      var rect = tip.getBoundingClientRect();
      var x = ev.clientX + pad;
      var y = ev.clientY + pad;
      if (x + rect.width + 10 > vw) {
        x = Math.max(10, ev.clientX - rect.width - pad);
      }
      if (y + rect.height + 10 > vh) {
        y = Math.max(10, ev.clientY - rect.height - pad);
      }
      tip.style.left = x + "px";
      tip.style.top = y + "px";
    }

    function hideTip() {
      activeEl = null;
      tip.hidden = true;
    }

    for (var c = 0; c < charts.length; c++) {
      (function (svg) {
        svg.addEventListener("pointerover", function (ev) {
          var target = ev.target.closest("[data-tip]");
          if (!target) return;
          activeEl = target;
          formatTip(target.getAttribute("data-tip") || "");
          tip.hidden = false;
          positionTip(ev);
        });

        svg.addEventListener("pointermove", function (ev) {
          if (!activeEl) return;
          var target = ev.target.closest("[data-tip]");
          if (!target) {
            hideTip();
            return;
          }
          if (target !== activeEl) {
            activeEl = target;
            formatTip(target.getAttribute("data-tip") || "");
          }
          positionTip(ev);
        });

        svg.addEventListener("pointerleave", hideTip);

        svg.addEventListener("click", function (ev) {
          var target = ev.target.closest("[data-href]");
          if (!target) return;
          var href = target.getAttribute("data-href");
          if (href) window.location.href = href;
        });
      })(charts[c]);
    }

    window.addEventListener("scroll", hideTip, { passive: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initInteractiveCharts);
  } else {
    initInteractiveCharts();
  }
})();
