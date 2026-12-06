// Fills the version-outdated banner (see overrides/main.html) only when
// Material has unhidden it, so the message never appears in static HTML.
// Material unhides the banner either before this script runs (a cached
// sessionStorage flag) or later, once it has fetched versions.json (the first
// page of a session), so also watch for the `hidden` attribute going away.
(function () {
  var banner = document.querySelector("[data-md-component=outdated]");
  if (!banner) return;
  var slot = banner.querySelector(".md-outdated-message");
  if (!slot) return;

  function fill() {
    if (banner.hidden || slot.textContent) return;
    slot.textContent = "You're viewing an older version of this document. ";
    var link = document.createElement("a");
    link.href = slot.getAttribute("data-latest");
    link.textContent = "Go to the latest version.";
    slot.appendChild(link);
  }

  fill();
  if (slot.textContent) return;
  var observer = new MutationObserver(function () {
    fill();
    if (slot.textContent) observer.disconnect();
  });
  observer.observe(banner, { attributes: true, attributeFilter: ["hidden"] });
})();
