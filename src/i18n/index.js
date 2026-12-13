import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import am from './locales/am.json'
import ti from './locales/ti.json'
import om from './locales/om.json'

const allowedLanguages = ['en', 'am', 'ti', 'om']
const savedLanguage = localStorage.getItem('nexora.language')
const initialLanguage = allowedLanguages.includes(savedLanguage) ? savedLanguage : 'en'

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    am: { translation: am },
    ti: { translation: ti },
    om: { translation: om },
  },
  lng: initialLanguage,
  fallbackLng: 'en',
  supportedLngs: allowedLanguages,
  interpolation: { escapeValue: false },
  returnEmptyString: false,
})
document.documentElement.lang = initialLanguage
document.documentElement.dir = 'ltr'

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
