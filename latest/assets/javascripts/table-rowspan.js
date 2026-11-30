/**
 * Table Rowspan Merger
 *
 * Merges leading columns of specific tables so adjacent rows that share the
 * same cell content render as a single tall cell. The markdown source stays
 * clean and pure — every row is fully populated with real text — and this
 * script applies purely presentational grouping at page-load time.
 *
 * Targets are hard-coded below (see TARGETS). To add a new target, append an
 * entry: { headingText, columnCount }. The script finds any heading whose
 * text matches `headingText` (case-insensitive) and merges the first
 * `columnCount` columns of the next table.
 */

(function () {
  const TARGETS = [
    { headingText: 'Complication Severity Examples', columnCount: 2 },
    { headingText: 'Ship Classes', columnCount: 1 },
  ];

  function init() {
    const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
    headings.forEach((heading) => {
      const text = heading.textContent.trim().toLowerCase();
      const target = TARGETS.find((t) => text.includes(t.headingText.toLowerCase()));
      if (!target) return;
      const table = findNextTable(heading);
      if (table) {
        // Use a data attribute, not a class — Material's default table styling
        // is gated on table:not([class]) and a class would opt the table OUT.
        table.setAttribute('data-rowspan-applied', 'true');
        mergeAdjacentDuplicates(table, target.columnCount);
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

  function mergeAdjacentDuplicates(table, columnCount) {
    const tbody = table.tBodies[0];
    if (!tbody) return;
    const rows = Array.from(tbody.rows);
    if (rows.length === 0) return;

    // Snapshot cell references up-front so removals in one column don't
    // shift the indices we use for subsequent columns.
    const matrix = rows.map((r) => Array.from(r.cells));

    for (let col = 0; col < columnCount; col++) {
      const cells = matrix.map((row) => row[col]);
      if (cells.some((c) => !c)) continue;

      let mergeStart = 0;
      for (let i = 1; i <= cells.length; i++) {
        const atEnd = i === cells.length;
        const startText = normalize(cells[mergeStart]);
        const sameAsStart = !atEnd && startText !== '' && normalize(cells[i]) === startText;

        if (sameAsStart) continue;

        const span = i - mergeStart;
        if (span > 1) {
          cells[mergeStart].rowSpan = span;
          cells[mergeStart].classList.add('merged-cell');
          for (let k = mergeStart + 1; k < i; k++) {
            cells[k].remove();
          }
        }
        mergeStart = i;
      }
    }
  }

  function normalize(cell) {
    return cell.textContent.trim();
  }
})();
