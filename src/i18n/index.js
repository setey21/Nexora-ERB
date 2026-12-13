import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json' with { type: 'json' }
import am from './locales/am.json' with { type: 'json' }
import ti from './locales/ti.json' with { type: 'json' }
import om from './locales/om.json' with { type: 'json' }
import { uiResources } from './uiText.js'

// Keep the language selector order consistent across login and workspace screens.
const allowedLanguages = ['en', 'am', 'ti', 'om']
const savedLanguage = localStorage.getItem('nexora.language')
const initialLanguage = allowedLanguages.includes(savedLanguage) ? savedLanguage : 'en'

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: { ...en, ui: uiResources.en } },
    am: { translation: { ...am, ui: uiResources.am } },
    ti: { translation: { ...ti, ui: uiResources.ti } },
    om: { translation: { ...om, ui: uiResources.om } },
  },
  lng: initialLanguage,
  fallbackLng: 'en',
  supportedLngs: allowedLanguages,
  interpolation: { escapeValue: false },
  returnEmptyString: false,
})
document.documentElement.lang = initialLanguage
document.documentElement.dir = 'ltr'
i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language
  document.documentElement.dir = 'ltr'
})

export async function changeLanguage(language, userId) {
  if (!allowedLanguages.includes(language)) language = 'en'
  await i18n.changeLanguage(language)
  localStorage.setItem('nexora.language', language)
  if (userId) {
    localStorage.setItem(`nexora.userLanguage.${userId}`, language)
  }
  document.documentElement.lang = language
  document.documentElement.dir = 'ltr'
}

export { allowedLanguages }
export default i18n
