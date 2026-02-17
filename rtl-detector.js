/**
 * RTL Language Detector & Manager
 * 
 * Detects when Google Translate changes the page language and automatically
 * applies RTL (right-to-left) mode for RTL languages.
 * 
 * Supported RTL languages: Arabic, Hebrew, Persian, Urdu, Pashto, Kurdish, Uyghur, Yiddish
 */

// List of RTL language codes
const RTL_LANGUAGES = new Set([
  'ar',  // Arabic
  'he',  // Hebrew
  'fa',  // Persian/Farsi
  'ur',  // Urdu
  'ps',  // Pashto
  'ku',  // Kurdish
  'ug',  // Uyghur
  'yi'   // Yiddish
]);

/**
 * Detects if a language code represents an RTL language
 * @param {string} langCode - Language code (e.g., 'ar', 'en', 'es')
 * @returns {boolean} - True if the language is RTL
 */
function isRTLLanguage(langCode) {
  if (!langCode) return false;
  
  // Extract the language code from formats like 'ar-SA', 'en-US', etc.
  const baseLang = langCode.split('-')[0].toLowerCase();
  
  return RTL_LANGUAGES.has(baseLang);
}

/**
 * Applies or removes RTL mode based on the language
 * @param {boolean} isRTL - Whether to enable RTL mode
 */
function applyRTLMode(isRTL) {
  const htmlElement = document.documentElement;
  
  if (isRTL) {
    htmlElement.setAttribute('dir', 'rtl');
    htmlElement.setAttribute('data-rtl-active', 'true');
    console.log('✓ RTL mode enabled');
  } else {
    htmlElement.setAttribute('dir', 'ltr');
    htmlElement.setAttribute('data-rtl-active', 'false');
    console.log('✓ LTR mode enabled');
  }
}

/**
 * Gets the current page language from various sources
 * Checks: Google Translate class, HTML lang attribute, meta tags, etc.
 * @returns {string|null} - Language code or null if not found
 */
function getCurrentLanguage() {
  // Check 1: Google Translate translated element class
  const googleTranslatedElement = document.querySelector('html[lang]');
  if (googleTranslatedElement) {
    const lang = googleTranslatedElement.getAttribute('lang');
    if (lang && lang !== 'en') {
      console.log('Language detected from Google Translate:', lang);
      return lang;
    }
  }
  
  // Check 2: HTML lang attribute
  const htmlLang = document.documentElement.getAttribute('lang');
  if (htmlLang) {
    console.log('Language detected from HTML lang:', htmlLang);
    return htmlLang;
  }
  
  // Check 3: Application language stored in body
  const bodyLang = document.body.getAttribute('data-language');
  if (bodyLang) {
    console.log('Language detected from body data-language:', bodyLang);
    return bodyLang;
  }
  
  // Default to LTR (English)
  console.log('No language detected, defaulting to LTR');
  return null;
}

/**
 * Updates RTL mode based on current language
 * Called on initial load and whenever language changes
 */
function updateRTLMode() {
  const currentLang = getCurrentLanguage();
  const shouldBeRTL = isRTLLanguage(currentLang);
  applyRTLMode(shouldBeRTL);
}

/**
 * Sets up a MutationObserver to detect Google Translate changes
 * Google Translate updates the HTML lang attribute when language changes
 */
function setupLanguageChangeDetector() {
  const observer = new MutationObserver((mutations) => {
    let languageChanged = false;
    
    for (const mutation of mutations) {
      // Check if the html element's lang attribute changed
      if (mutation.type === 'attributes' && 
          mutation.attributeName === 'lang' && 
          mutation.target === document.documentElement) {
        languageChanged = true;
        break;
      }
      
      // Check if body's data-language attribute changed
      if (mutation.type === 'attributes' && 
          mutation.attributeName === 'data-language' && 
          mutation.target === document.body) {
        languageChanged = true;
        break;
      }
    }
    
    // If a language change was detected, update RTL mode
    if (languageChanged) {
      console.log('Language change detected! Updating RTL mode...');
      updateRTLMode();
    }
  });
  
  // Observe the html element for lang attribute changes
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang', 'dir']
  });
  
  // Also observe the body for data-language changes
  observer.observe(document.body, {
    attributes: true,
    attributeFilter: ['data-language']
  });
  
  console.log('✓ Language change detector activated');
}

/**
 * Initializes the RTL Manager when the DOM is ready
 */
function initializeRTLManager() {
  // Apply RTL mode on initial page load
  updateRTLMode();
  
  // Set up listener for Google Translate changes
  setupLanguageChangeDetector();
  
  console.log('✓ RTL Manager initialized');
  console.log('📝 Supported RTL languages:', Array.from(RTL_LANGUAGES).join(', '));
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  // DOM not yet loaded
  document.addEventListener('DOMContentLoaded', initializeRTLManager);
} else {
  // DOM already loaded
  initializeRTLManager();
}

// Optional: Listen for dynamically triggered language changes
// (for systems that dispatch custom events when language changes)
document.addEventListener('languagechange', () => {
  console.log('Custom language change event detected');
  updateRTLMode();
});
