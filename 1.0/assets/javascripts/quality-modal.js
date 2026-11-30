// Quality Modal System
// Uses native <dialog> element to display quality details in a modal

document$.subscribe(function() {
  // Material for MkDocs instant loading compatibility

  // Make entire cards clickable
  const qualityCards = document.querySelectorAll('.md-typeset .grid.cards > ul > li');

  qualityCards.forEach(card => {
    // Find the quality ID from image or title within this card
    const imageOrTitle = card.querySelector('[data-quality]');
    if (imageOrTitle) {
      const qualityId = imageOrTitle.dataset.quality;

      // Make entire card clickable
      card.style.cursor = 'pointer';
      card.addEventListener('click', function(e) {
        // Don't open if clicking on a link
        if (e.target.tagName !== 'A') {
          e.preventDefault();
          openQualityModal(qualityId);
        }
      });

      // Add hover effect
      card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-4px)';
        this.style.transition = 'transform 0.2s ease';
      });

      card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
      });
    }
  });
});

function openQualityModal(qualityId) {
  // Fetch the quality page HTML
  const qualityUrl = `/qualities/${qualityId}/`;

  fetch(qualityUrl)
    .then(response => {
      if (!response.ok) {
        throw new Error(`Failed to load quality: ${response.status}`);
      }
      return response.text();
    })
    .then(html => {
      // Parse the HTML
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');

      // Extract the main content article
      const article = doc.querySelector('article.md-content__inner');

      if (!article) {
        console.error('Could not find article content');
        return;
      }

      // Create dialog element
      const dialog = document.createElement('dialog');
      dialog.className = 'quality-modal';

      // Create header bar
      const headerBar = document.createElement('div');
      headerBar.className = 'quality-modal__header';

      // Create expand button (left side)
      const expandButton = document.createElement('button');
      expandButton.className = 'quality-modal__expand';
      expandButton.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M9 2H12V5M12 2L7 7M5.5 2H3C2.44772 2 2 2.44772 2 3V11C2 11.5523 2.44772 12 3 12H11C11.5523 12 12 11.5523 12 11V8.5"
                stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>Open as page</span>
      `;
      expandButton.addEventListener('click', () => {
        // Navigate to the full page
        window.location.href = qualityUrl;
      });

      // Create right side container
      const rightContainer = document.createElement('div');
      rightContainer.className = 'quality-modal__header-right';

      // Create share button
      const shareButton = document.createElement('button');
      shareButton.className = 'quality-modal__share';
      shareButton.innerHTML = 'Share';
      shareButton.addEventListener('click', () => {
        // Copy the current quality URL to clipboard
        const url = window.location.origin + qualityUrl;
        navigator.clipboard.writeText(url).then(() => {
          // Show feedback
          shareButton.innerHTML = 'Copied!';
          setTimeout(() => {
            shareButton.innerHTML = 'Share';
          }, 2000);
        }).catch(err => {
          console.error('Failed to copy URL:', err);
          alert('Failed to copy URL to clipboard');
        });
      });

      // Create close button
      const closeButton = document.createElement('button');
      closeButton.className = 'quality-modal__close';
      closeButton.setAttribute('aria-label', 'Close');
      closeButton.innerHTML = '&times;';
      closeButton.addEventListener('click', () => {
        dialog.close();
      });

      // Assemble header
      rightContainer.appendChild(shareButton);
      rightContainer.appendChild(closeButton);
      headerBar.appendChild(expandButton);
      headerBar.appendChild(rightContainer);

      // Create dialog content wrapper
      const dialogContent = document.createElement('div');
      dialogContent.className = 'quality-modal__content';
      dialogContent.innerHTML = article.innerHTML;

      // Assemble dialog
      dialog.appendChild(headerBar);
      dialog.appendChild(dialogContent);

      // Add to document
      document.body.appendChild(dialog);

      // Show modal
      dialog.showModal();

      // Close on backdrop click
      dialog.addEventListener('click', function(e) {
        if (e.target === dialog) {
          dialog.close();
        }
      });

      // Clean up when closed
      dialog.addEventListener('close', function() {
        setTimeout(() => {
          dialog.remove();
        }, 200); // Small delay for any closing animations
      });
    })
    .catch(error => {
      console.error('Error loading quality:', error);
      alert('Failed to load quality details. Please try again.');
    });
}
