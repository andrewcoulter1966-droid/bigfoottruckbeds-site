/* Year-end offer switch.
   Every element marked data-offer disappears after 11:59:59 PM Eastern on Dec 31, 2026, so the page
   never shows an expired offer even if nobody republishes on Jan 1. */
(function () {
  var END = Date.UTC(2027, 0, 1, 5, 0, 0);   // Jan 1 2027 00:00 EST = 05:00 UTC
  if (Date.now() < END) return;
  var els = document.querySelectorAll('[data-offer]');
  for (var i = 0; i < els.length; i++) els[i].hidden = true;
})();
