/**
 * Suit Symbol Styling
 *
 * Automatically wraps suit symbols with styled spans to maintain clean markdown
 */

// Make the function globally available so other scripts can call it
window.wrapSuitSymbols = function(container) {
  // If no container specified, search the whole document
  const root = container || document;

  // Find all content elements that might contain suit symbols
  const elements = root.querySelectorAll('.md-typeset li, .md-typeset p, .md-typeset .admonition, .md-typeset td, .md-typeset h2, .md-typeset h3, .grid-card-title');

  elements.forEach(function(element) {
    // Skip if this element is inside a card-notation (those are already styled)
    if (element.closest('.card-notation')) {
      return;
    }

    // Skip if this element is inside the TOC navigation
    if (element.closest('.md-sidebar--secondary') || element.closest('.md-nav--secondary')) {
      return;
    }

    const html = element.innerHTML;

    // Don't wrap suits that are inside card-notation spans
    // We'll use a more careful approach: wrap only suits NOT in card-notation
    let styledHtml = html;

    // Only process if not already inside card-notation spans
    if (!html.includes('class="card-notation"')) {
      styledHtml = html
        .replace(/♣/g, '<span class="suit-icon suit-clubs">♣</span>')
        .replace(/♦/g, '<span class="suit-icon suit-diamonds">♦</span>')
        .replace(/♥/g, '<span class="suit-icon suit-hearts">♥</span>')
        .replace(/♠/g, '<span class="suit-icon suit-spades">♠</span>');
    } else {
      // If card-notation exists, protect it while wrapping other suits
      styledHtml = html.replace(/(<span class="card-notation">.*?<\/span>)|([♣♦♥♠])/g, function(match, cardNotation, suit) {
        if (cardNotation) {
          return cardNotation; // Leave card notations alone
        }
        // Wrap standalone suits
        if (suit === '♣') return '<span class="suit-icon suit-clubs">♣</span>';
        if (suit === '♦') return '<span class="suit-icon suit-diamonds">♦</span>';
        if (suit === '♥') return '<span class="suit-icon suit-hearts">♥</span>';
        if (suit === '♠') return '<span class="suit-icon suit-spades">♠</span>';
        return match;
      });
    }

    // Only update if changes were made
    if (html !== styledHtml) {
      element.innerHTML = styledHtml;
    }
  });
};

// Function to remove suit symbols from TOC
function stripSuitsFromTOC() {
  const tocLinks = document.querySelectorAll('.md-sidebar--secondary .md-nav__link, .md-nav--secondary .md-nav__link');
  tocLinks.forEach(function(link) {
    link.textContent = link.textContent.replace(/[♣♦♥♠]/g, '').trim();
  });
}

// Run on page load for regular content
document.addEventListener('DOMContentLoaded', function() {
  window.wrapSuitSymbols();
  stripSuitsFromTOC();
});
