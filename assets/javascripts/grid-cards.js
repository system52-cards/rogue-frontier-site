/**
 * Grid Cards Transform
 * Converts Markdown lists between <!-- auto-grid-start --> and <!-- auto-grid-end --> into styled grid layouts
 *
 * Finds lists marked with HTML comments and transforms each item:
 * - Splits on " — " separator into title and description
 * - Wraps in card structure for CSS styling
 */

document.addEventListener('DOMContentLoaded', function() {
  // Find all lists between auto-grid comment markers
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_COMMENT,
    null
  );

  const gridLists = [];
  let currentNode;

  while (currentNode = walker.nextNode()) {
    if (currentNode.textContent.trim() === 'auto-grid-start') {
      // Find the next <ul> element
      let nextElement = currentNode.nextElementSibling;
      while (nextElement && nextElement.nodeType !== 1) {
        nextElement = nextElement.nextSibling;
      }
      if (nextElement && nextElement.tagName === 'UL') {
        gridLists.push(nextElement);
      }
    }
  }

  gridLists.forEach(list => {
    // Create container div for grid
    const gridContainer = document.createElement('div');
    gridContainer.className = 'grid-cards-container';

    // Transform each list item into a card
    Array.from(list.children).forEach(item => {
      // Get the text content
      const text = item.textContent.trim();

      // Split on " — " to separate title from description
      const parts = text.split(' — ');
      const title = parts[0].trim();
      const description = parts.slice(1).join(' — ').trim(); // Handle multiple —

      // Create card element
      const card = document.createElement('div');
      card.className = 'grid-card';

      // Create card title
      const cardTitle = document.createElement('div');
      cardTitle.className = 'grid-card-title';
      cardTitle.textContent = title;

      // Create card description
      const cardDescription = document.createElement('div');
      cardDescription.className = 'grid-card-description';
      cardDescription.textContent = description;

      // Assemble card
      card.appendChild(cardTitle);
      card.appendChild(cardDescription);

      // Add to grid container
      gridContainer.appendChild(card);
    });

    // Replace the original list with grid container
    list.parentNode.replaceChild(gridContainer, list);

    // Wrap suit symbols in the newly created grid cards
    // This must happen after grid creation since suit-styling.js runs before grid-cards.js
    if (window.wrapSuitSymbols) {
      window.wrapSuitSymbols(gridContainer);
    }
  });
});
