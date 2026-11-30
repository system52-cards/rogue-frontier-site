/**
 * Table Colspan Merger
 *
 * For hard-coded target tables, scans each body row for trailing empty cells.
 * Where a row has one or more non-empty cells followed by empty cells that
 * run to the end of the row, the last non-empty cell is given a colSpan that
 * extends across the empty tail. This lets the rendered table show a wide
 * "merged" cell while the markdown source remains pure standard Markdown
 * (no HTML attributes, no attribute lists).
 *
 * Targets are hard-coded below (see TARGETS). To add a new target, append an
 * entry: { headingText }. The script finds any heading whose text matches
 * `headingText` (case-insensitive substring) and processes the next table.
 */

(function () {
  const TARGETS = [
    { headingText: 'Ship Classes' },
  ];

  function init() {
    const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
    headings.forEach((heading) => {
      const text = heading.textContent.trim().toLowerCase();
      const target = TARGETS.find((t) => text.includes(t.headingText.toLowerCase()));
      if (!target) return;
      const table = findNextTable(heading);
      if (table) {
        table.setAttribute('data-colspan-applied', 'true');
        mergeEmptyTrailingCells(table);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  function findNextTable(start) {
    // Walk forward through siblings looking for a table — either directly,
    // or inside a wrapper (Material wraps tables in a scrollable container).
    let node = start.nextElementSibling;
    let hops = 0;
    while (node && hops < 3) {
      if (node.tagName === 'TABLE') return node;
      const inner = node.querySelector(':scope > table, :scope table');
      if (inner) return inner;
      node = node.nextElementSibling;
      hops++;
    }
    return null;
  }

  function mergeEmptyTrailingCells(table) {
    const tbody = table.tBodies[0];
    if (!tbody) return;
    for (const row of Array.from(tbody.rows)) {
      const cells = Array.from(row.cells);
      if (cells.length < 2) continue;

      // Find the rightmost non-empty cell.
      let lastNonEmpty = -1;
      for (let i = cells.length - 1; i >= 0; i--) {
        if (cells[i].textContent.trim() !== '') {
          lastNonEmpty = i;
          break;
        }
      }
      if (lastNonEmpty < 0 || lastNonEmpty === cells.length - 1) continue;

      const span = cells.length - lastNonEmpty;
      cells[lastNonEmpty].colSpan = span;
      cells[lastNonEmpty].classList.add('colspan-cell');
      row.classList.add('colspan-row');
      for (let j = lastNonEmpty + 1; j < cells.length; j++) {
        cells[j].remove();
      }
    }
  }
})();
