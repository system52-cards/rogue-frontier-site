/**
 * Card Notation Styling
 * Finds card notations like [9♠] in the text and wraps them for styling
 * IMPORTANT: This must run BEFORE suit-styling.js
 */

document.addEventListener('DOMContentLoaded', function() {
  // Pattern to match card notations: [value][suit]
  // Matches things like [9♠], [K♣], [A♦], [10♥], etc.
  const cardPattern = /\[([A2-9JQK]|10)([♠♣♦♥])\]/g;

  // Find all content elements that might contain card notations
  const elements = document.querySelectorAll('.md-typeset li, .md-typeset p, .md-typeset .admonition, .md-typeset td');

  elements.forEach(function(element) {
    const html = element.innerHTML;

    // Replace card notations with styled spans, wrapping value and suit separately
    const styledHtml = html.replace(cardPattern, function(match, value, suit) {
      let suitClass = '';
      if (suit === '♣') suitClass = 'suit-clubs';
      else if (suit === '♠') suitClass = 'suit-spades';
      else if (suit === '♦') suitClass = 'suit-diamonds';
      else if (suit === '♥') suitClass = 'suit-hearts';

      return '<span class="card-notation">' +
             '<span class="card-value">' + value + '</span>' +
             '<span class="card-suit ' + suitClass + '">' + suit + '</span>' +
             '</span>';
    });

    // Only update if changes were made
    if (html !== styledHtml) {
      element.innerHTML = styledHtml;
    }
  });
});
