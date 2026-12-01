// Runs in the page's own JS world (manifest "world": "MAIN") so it can wrap
// the page's window.open. Gated at call-time via the atb-block-popups class
// that content.js toggles on <html> (shared DOM, readable from either world).
(function () {
  if (window.__atbOpenGuarded) return;
  window.__atbOpenGuarded = true;
  const nativeOpen = window.open;
  window.open = function (...args) {
    const enabled = document.documentElement.classList.contains("atb-block-popups");
    const activation = navigator.userActivation;
    if (enabled && activation && !activation.isActive) {
      try {
        const root = document.documentElement;
        root.setAttribute("data-atb-popups", String((parseInt(root.getAttribute("data-atb-popups") || "0", 10) || 0) + 1));
      } catch (e) {}
      return null;
    }
    return nativeOpen.apply(window, args);
  };
})();
