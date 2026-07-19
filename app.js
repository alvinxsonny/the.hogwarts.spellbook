/**
 * The Hogwarts Spellbook JS Application (Grayscale Grimoire Edition)
 * Handles: Filtering, Searching, Alphabet Navigation, Dynamic Stats, and Pagination.
 */

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const searchInput = document.getElementById('search-input');
  const clearSearchBtn = document.getElementById('clear-search-btn');
  const categoriesGrid = document.getElementById('categories-grid');
  const sidebarLetters = document.getElementById('sidebar-letters');
  const sidebarAllBtn = document.getElementById('sidebar-all-btn');
  const spellsListRows = document.getElementById('spells-list-rows');
  const filteredCountElement = document.getElementById('filtered-count');
  const statSpellsCount = document.getElementById('stat-spells-count');
  const sortSelect = document.getElementById('sort-select');

  const scrollToTopBtn = document.getElementById('scroll-to-top');

  // Application State
  const spells = window.SPELLS_DATA || [];
  let currentFilterType = 'all'; // 'all', or specific category type
  let currentLetter = 'all'; // 'all' or 'A'-'Z'
  let currentSearchQuery = '';
  let currentSort = 'asc'; // 'asc', 'desc', 'type'
  
  let showTopSpellsOnly = false;
  
  // Curated list of iconic/top spells
  const topSpells = [
    "Expecto Patronum",
    "Expelliarmus",
    "Lumos",
    "Alohomora",
    "Avada Kedavra",
    "Stupefy",
    "Wingardium Leviosa",
    "Crucio",
    "Riddikulus",
    "Sectumsempra",
    "Accio"
  ];
  
  
  // Active letters tracking
  let activeLetters = new Set();

  // Render Alphabet Sidebar letters A-Z
  function renderSidebarLetters() {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    sidebarLetters.innerHTML = '';
    
    alphabet.forEach(letter => {
      const btn = document.createElement('button');
      btn.className = `sidebar-letters-btn s-letter-${letter}`;
      btn.textContent = letter;
      btn.setAttribute('data-letter', letter);
      
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        selectLetterFilter(letter);
      });
      
      sidebarLetters.appendChild(btn);
    });
  }

  // Update Alphabet enabled/disabled states
  function updateSidebarAlphabetState() {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    letters.forEach(letter => {
      const btn = sidebarLetters.querySelector(`.s-letter-${letter}`);
      if (!btn) return;
      
      if (activeLetters.has(letter)) {
        btn.classList.remove('disabled');
      } else {
        btn.classList.add('disabled');
        if (currentLetter === letter) {
          currentLetter = 'all';
          sidebarAllBtn.classList.add('active');
        }
      }
    });
  }

  // Filter selection handlers
  function selectLetterFilter(letter) {
    showTopSpellsOnly = false;
    sidebarAllBtn.classList.remove('active');
    sidebarLetters.querySelectorAll('.sidebar-letters-btn').forEach(btn => {
      btn.classList.remove('active');
    });

    if (letter === 'all') {
      currentLetter = 'all';
      sidebarAllBtn.classList.add('active');
    } else {
      currentLetter = letter;
      const activeBtn = sidebarLetters.querySelector(`.s-letter-${letter}`);
      if (activeBtn) activeBtn.classList.add('active');
    }

    renderSpells();

    // Scroll down to All Spells section
    document.getElementById('spells-section').scrollIntoView({ behavior: 'smooth' });
  }

  function selectCategoryFilter(catType) {
    showTopSpellsOnly = false;
    // Toggle logic: If user clicks the currently active card, toggle off to 'all'
    if (currentFilterType === catType) {
      currentFilterType = 'all';
    } else {
      currentFilterType = catType;
    }

    // Set correct active card highlights
    categoriesGrid.querySelectorAll('.category-card').forEach(card => {
      if (card.getAttribute('data-type') === currentFilterType) {
        card.classList.add('active');
      } else {
        card.classList.remove('active');
      }
    });

    renderSpells();
  }

  // Render spells rows
  function renderSpells() {
    const primaryTypes = ["Charm", "Curse", "Counter-Spell", "Jinx", "Healing spell", "Transfiguration"];

    // 1. Process filtering
    let filtered = spells.filter(spell => {
      // 1.a. Curated Top Spells Filter
      if (showTopSpellsOnly) {
        if (!topSpells.includes(spell.name)) {
          return false;
        }
      }

      // 1.b. Category filter
      let matchesCategory = true;
      if (currentFilterType !== 'all') {
        if (currentFilterType === 'Others') {
          matchesCategory = !primaryTypes.includes(spell.type);
        } else {
          matchesCategory = spell.type.toLowerCase() === currentFilterType.toLowerCase();
        }
      }

      // 1.b. Search filter
      const query = currentSearchQuery.trim().toLowerCase();
      let matchesSearch = true;
      if (query) {
        matchesSearch = spell.name.toLowerCase().includes(query) ||
                        spell.type.toLowerCase().includes(query) ||
                        spell.description.toLowerCase().includes(query) ||
                        spell.first_appeared.toLowerCase().includes(query);
      }

      return matchesCategory && matchesSearch;
    });

    // 2. Extract active letters for sidebar disabled states BEFORE applying letter filtering
    activeLetters.clear();
    filtered.forEach(spell => {
      let firstChar = spell.name.charAt(0).toUpperCase();
      if (/[A-Z]/.test(firstChar)) {
        activeLetters.add(firstChar);
      }
    });
    updateSidebarAlphabetState();

    // 3. Apply letter filter
    if (currentLetter !== 'all') {
      filtered = filtered.filter(spell => {
        return spell.name.charAt(0).toUpperCase() === currentLetter;
      });
    }

    // 4. Apply sorting
    if (currentSort === 'asc') {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else if (currentSort === 'desc') {
      filtered.sort((a, b) => b.name.localeCompare(a.name));
    } else if (currentSort === 'type') {
      filtered.sort((a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name));
    }

    // 5. Update dynamic stats count label
    filteredCountElement.textContent = filtered.length;

    // 6. Handle empty states
    if (filtered.length === 0) {
      spellsListRows.innerHTML = '';
      spellsListRows.classList.add('hidden');
      loadMoreContainer.classList.add('hidden');
      return;
    }

    spellsListRows.classList.remove('hidden');

    // 7. Render rows
    spellsListRows.innerHTML = '';
    
    filtered.forEach(spell => {
      const row = document.createElement('div');
      row.className = 'spell-row-card';
      row.setAttribute('data-name', spell.name);
      row.setAttribute('data-type', spell.type);

      // Find category color variable
      let colorVar = "var(--color-others)";
      const typeLower = (spell.type || "").toLowerCase();
      if (typeLower === "charm") colorVar = "var(--color-charm)";
      else if (typeLower === "curse") colorVar = "var(--color-curse)";
      else if (typeLower === "counter-spell") colorVar = "var(--color-defensive)";
      else if (typeLower === "jinx") colorVar = "var(--color-jinx)";
      else if (typeLower === "healing spell") colorVar = "var(--color-healing)";
      else if (typeLower === "transfiguration") colorVar = "var(--color-transfiguration)";

      // Use photo_location from data if available, otherwise show placeholder
      const photoSrc = spell.photo_location || '';
      
      const comingSoonPlaceholder = `
        <div class="spell-photo-placeholder coming-soon" style="color: ${colorVar}; border: 1.5px dashed ${colorVar};">
          <i class="fa-solid fa-wand-magic-sparkles"></i>
          <span>Preview<br>Coming Soon</span>
        </div>
      `;

      row.innerHTML = `
        <!-- Left: Photo Frame Placeholder -->
        <div class="spell-photo-frame">
          ${photoSrc
            ? `<img 
                src="${photoSrc}" 
                alt="${spell.name}" 
                class="spell-photo" 
                onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
              >
              <div class="spell-photo-placeholder coming-soon" style="display:none; color: ${colorVar}; border: 1.5px dashed ${colorVar};">
                <i class="fa-solid fa-wand-magic-sparkles"></i>
                <span>Preview<br>Coming Soon</span>
              </div>`
            : comingSoonPlaceholder
          }
        </div>
        
        <!-- Left-mid: Details -->
        <div class="spell-row-identity">
          <h4 class="spell-row-name">${spell.name}</h4>
          <span class="spell-row-type">${spell.type || 'Spell'}</span>
        </div>
        
        <!-- Center: Description -->
        <p class="spell-row-description">${spell.description}</p>
        
        <!-- Right-mid: First Appearance -->
        <div class="spell-row-appearance">
          <span class="appearance-label">First Appeared In</span>
          <span class="appearance-source">
            <i class="fa-solid fa-hat-wizard appearance-icon"></i>
            ${spell.first_appeared || 'Unknown'}
          </span>
        </div>
      `;

      spellsListRows.appendChild(row);
    });
  }

  // Set up Category Grid tag listeners
  categoriesGrid.addEventListener('click', (e) => {
    const card = e.target.closest('.category-card');
    if (!card) return;
    const catType = card.getAttribute('data-type');
    selectCategoryFilter(catType);
  });

  // Search Input triggers
  searchInput.addEventListener('input', (e) => {
    showTopSpellsOnly = false; // Reset top spells search state
    currentSearchQuery = e.target.value;
    clearSearchBtn.style.display = currentSearchQuery.length > 0 ? 'block' : 'none';
    renderSpells();
  });

  clearSearchBtn.addEventListener('click', () => {
    showTopSpellsOnly = false;
    searchInput.value = '';
    currentSearchQuery = '';
    clearSearchBtn.style.display = 'none';
    searchInput.focus();
    renderSpells();
  });

  // Sort select listener
  sortSelect.addEventListener('change', (e) => {
    currentSort = e.target.value;
    renderSpells();
  });

  function resetAllFilters() {
    showTopSpellsOnly = false;
    searchInput.value = '';
    currentSearchQuery = '';
    clearSearchBtn.style.display = 'none';
    currentFilterType = 'all';
    currentLetter = 'all';
    currentSort = 'asc';
    sortSelect.value = 'asc';

    // Reset categories grid UI states (select 'all' card active)
    categoriesGrid.querySelectorAll('.category-card').forEach(card => {
      if (card.getAttribute('data-type') === 'all') {
        card.classList.add('active');
      } else {
        card.classList.remove('active');
      }
    });

    // Reset sidebar elements
    sidebarAllBtn.classList.add('active');
    sidebarLetters.querySelectorAll('.sidebar-letters-btn').forEach(btn => {
      btn.classList.remove('active');
    });

    renderSpells();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Sidebar controls
  const sidebarLogo = document.getElementById('sidebar-logo');
  const magicSpellsOverlay = document.getElementById('magic-spells-overlay');
  
  if (sidebarLogo && magicSpellsOverlay) {
    sidebarLogo.addEventListener('click', (e) => {
      e.preventDefault();
      
      // 1. Show the magical "Top Spells" wizard overlay in the center of the screen
      magicSpellsOverlay.classList.add('active');
      
      // 2. Perform the filter and display actions after the small magic animation
      setTimeout(() => {
        // Filter list to most common/iconic spells
        showTopSpellsOnly = true;
        
        // Reset other active states
        currentFilterType = 'all';
        currentLetter = 'all';
        searchInput.value = '';
        currentSearchQuery = '';
        clearSearchBtn.style.display = 'none';
        
        // Remove all category card active highlighting
        categoriesGrid.querySelectorAll('.category-card').forEach(card => {
          card.classList.remove('active');
        });
        
        // Remove all alphabetical sidebar button active highlighting
        sidebarAllBtn.classList.remove('active');
        sidebarLetters.querySelectorAll('.sidebar-letters-btn').forEach(btn => {
          btn.classList.remove('active');
        });
        
        renderSpells();
        
        // Hide the magical overlay
        magicSpellsOverlay.classList.remove('active');
        
        // Scroll to spells list container
        document.getElementById('spells-section').scrollIntoView({ behavior: 'smooth' });
      }, 1500); // 1.5s magical reveal transition
    });
  }

  sidebarAllBtn.addEventListener('click', (e) => {
    e.preventDefault();
    
    // Select View All category
    currentFilterType = 'all';
    
    // Highlight "View All" category card
    categoriesGrid.querySelectorAll('.category-card').forEach(card => {
      if (card.getAttribute('data-type') === 'all') {
        card.classList.add('active');
      } else {
        card.classList.remove('active');
      }
    });

    // Reset letters filter and search queries so all spells are visible
    currentLetter = 'all';
    searchInput.value = '';
    currentSearchQuery = '';
    clearSearchBtn.style.display = 'none';
    
    // Reset alphabetical active button states
    sidebarAllBtn.classList.add('active');
    sidebarLetters.querySelectorAll('.sidebar-letters-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    
    renderSpells();
    
    // Scroll to the starting of the spells list (the spells-section)
    document.getElementById('spells-section').scrollIntoView({ behavior: 'smooth' });
  });

  // Scroll visibility for Sidebar and Floating Arrow
  const sidebarNav = document.querySelector('.sidebar-nav');
  const musicControl = document.querySelector('.music-control-container');
  window.addEventListener('scroll', () => {
    const isDesktop = window.innerWidth > 768;

    if (window.scrollY > window.innerHeight * 0.35) {
      if (isDesktop && sidebarNav) sidebarNav.classList.remove('hidden-state');
      if (musicControl) musicControl.classList.add('scrolled');
    } else {
      if (isDesktop && sidebarNav) sidebarNav.classList.add('hidden-state');
      if (musicControl) musicControl.classList.remove('scrolled');
    }

    if (window.scrollY > 400) {
      scrollToTopBtn.classList.add('visible');
    } else {
      scrollToTopBtn.classList.remove('visible');
    }
  });

  scrollToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Synchronize overall spells count badge on header load
  statSpellsCount.textContent = spells.length;
  const spellsCountBadge = document.getElementById('stat-spells-count-badge');
  if (spellsCountBadge) {
    spellsCountBadge.textContent = spells.length;
  }

  // Calculate dynamic category counts
  const categoryCounts = {
    Charm: 0,
    Curse: 0,
    'Counter-Spell': 0,
    Jinx: 0,
    'Healing spell': 0,
    Transfiguration: 0,
    Others: 0
  };
  const primaryTypes = ["Charm", "Curse", "Counter-Spell", "Jinx", "Healing spell", "Transfiguration"];
  spells.forEach(spell => {
    if (categoryCounts[spell.type] !== undefined) {
      categoryCounts[spell.type]++;
    } else {
      categoryCounts.Others++;
    }
  });

  // Populate UI counts
  Object.keys(categoryCounts).forEach(type => {
    const el = document.querySelector(`.cat-count-num[data-type="${type}"]`);
    if (el) {
      el.textContent = categoryCounts[type];
    }
  });

  // Initialize
  renderSidebarLetters();
  renderSpells();

  // --- Hedwig's Theme Music Controller ---
  const bgAudio = new Audio('assets/hedwigs_theme.mp3');
  bgAudio.loop = true;
  bgAudio.volume = 0; // Starts at 0 for fade-in

  let isMusicPlaying = false;
  let fadeTimer = null;

  const musicToggleBtn = document.getElementById('music-toggle-btn');
  const musicIcon = document.getElementById('music-icon');

  function fadeAudio(targetVolume, duration = 1500, callback = null) {
    clearInterval(fadeTimer);
    const stepTime = 50;
    const steps = duration / stepTime;
    const volumeStep = (targetVolume - bgAudio.volume) / steps;

    fadeTimer = setInterval(() => {
      let nextVolume = bgAudio.volume + volumeStep;
      if ((volumeStep > 0 && nextVolume >= targetVolume) || (volumeStep < 0 && nextVolume <= targetVolume)) {
        bgAudio.volume = targetVolume;
        clearInterval(fadeTimer);
        if (callback) callback();
      } else {
        bgAudio.volume = nextVolume;
      }
    }, stepTime);
  }

  function playMusic() {
    isMusicPlaying = true;
    musicIcon.className = "fa-solid fa-volume-high";
    musicToggleBtn.classList.add('playing');
    
    bgAudio.play().then(() => {
      fadeAudio(0.15, 1500); // reduced bg music sound
    }).catch(err => {
      console.log("Autoplay blocked. Awaiting user click to trigger audio.");
      isMusicPlaying = false;
      musicIcon.className = "fa-solid fa-volume-xmark";
      musicToggleBtn.classList.remove('playing');
    });
  }

  function pauseMusic() {
    isMusicPlaying = false;
    musicIcon.className = "fa-solid fa-volume-xmark";
    musicToggleBtn.classList.remove('playing');
    fadeAudio(0, 1500, () => {
      bgAudio.pause();
    });
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener('click', () => {
      if (isMusicPlaying) {
        pauseMusic();
      } else {
        playMusic();
      }
    });
  }

  // Attempt to play on first user interaction to bypass browser autoplay blocks
  document.addEventListener('click', () => {
    if (!isMusicPlaying && bgAudio.volume === 0 && bgAudio.paused) {
      playMusic();
    }
  }, { once: true });

  // Play background music by default on load (falls back to click listener if blocked)
  playMusic();
});
