// Font Size Toggle Widget - Dropdown Version
// Compatible with Material for MkDocs instant loading

document$.subscribe(function() {
  const FONT_SIZES = {
    small: 'font-small',
    medium: 'font-medium',
    large: 'font-large'
  };

  const STORAGE_KEY = 'preferred-font-size';

  // Get elements
  const toggleButton = document.querySelector('.font-size-toggle__button');
  const dropdown = document.querySelector('.font-size-toggle__dropdown');
  const menuItems = document.querySelectorAll('.font-size-toggle__dropdown button');

  if (!toggleButton || !dropdown) return;

  // Apply saved font size on page load
  const savedSize = localStorage.getItem(STORAGE_KEY) || 'medium';
  applyFontSize(savedSize);

  // Toggle dropdown on button click
  toggleButton.addEventListener('click', function(e) {
    e.stopPropagation();
    const isHidden = dropdown.hasAttribute('hidden');

    if (isHidden) {
      dropdown.removeAttribute('hidden');
      toggleButton.setAttribute('aria-expanded', 'true');
      updateSelectedIndicator();
    } else {
      dropdown.setAttribute('hidden', '');
      toggleButton.setAttribute('aria-expanded', 'false');
    }
  });

  // Handle menu item clicks
  menuItems.forEach(button => {
    button.addEventListener('click', function() {
      const size = this.dataset.size;
      applyFontSize(size);
      localStorage.setItem(STORAGE_KEY, size);

      // Close dropdown
      dropdown.setAttribute('hidden', '');
      toggleButton.setAttribute('aria-expanded', 'false');
    });
  });

  // Close dropdown when clicking outside
  document.addEventListener('click', function(e) {
    if (!dropdown.hasAttribute('hidden') &&
        !toggleButton.contains(e.target) &&
        !dropdown.contains(e.target)) {
      dropdown.setAttribute('hidden', '');
      toggleButton.setAttribute('aria-expanded', 'false');
    }
  });

  // Apply font size to document
  function applyFontSize(size) {
    const html = document.documentElement;
    const targetClass = FONT_SIZES[size];

    if (!targetClass) return;

    // Remove all font size classes
    Object.values(FONT_SIZES).forEach(className => {
      html.classList.remove(className);
    });

    // Add selected font size class
    html.classList.add(targetClass);
  }

  // Update visual indicator for currently selected size
  function updateSelectedIndicator() {
    const currentSize = localStorage.getItem(STORAGE_KEY) || 'medium';

    menuItems.forEach(button => {
      if (button.dataset.size === currentSize) {
        button.classList.add('selected');
        button.setAttribute('aria-checked', 'true');
      } else {
        button.classList.remove('selected');
        button.setAttribute('aria-checked', 'false');
      }
    });
  }
});
