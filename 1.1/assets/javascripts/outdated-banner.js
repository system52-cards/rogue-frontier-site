// Fills the version-outdated banner (see overrides/main.html) only when
// Material has unhidden it, so the message never appears in static HTML.
(function () {
  var banner = document.querySelector("[data-md-component=outdated]");
  if (!banner || banner.hidden) return;
  var slot = banner.querySelector(".md-outdated-message");
  if (!slot) return;
  slot.textContent = "You're viewing an older version of this document. ";
  var link = document.createElement("a");
  link.href = slot.getAttribute("data-latest");
  link.textContent = "Go to the latest version.";
  slot.appendChild(link);
})();
