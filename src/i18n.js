import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const resources = {
  en: { translation: { dashboard: 'Dashboard', welcome: 'Welcome', settings: 'Settings', language: 'Language', currency: 'Currency', save: 'Save changes' } },
  am: { translation: { dashboard: 'ዳሽቦርድ', welcome: 'እንኳን ደህና መጡ', settings: 'ቅንብሮች', language: 'ቋንቋ', currency: 'ገንዘብ', save: 'ለውጦችን አስቀምጥ' } },
  om: { translation: { dashboard: 'Gabatee', welcome: 'Baga nagaan dhuftan', settings: 'Qindeessaa', language: 'Afaan', currency: 'Maallaqa', save: 'Jijjiirama olkaa’i' } },
  ti: { translation: { dashboard: 'ዳሽቦርድ', welcome: 'እንቋዕ ብደሓን መጻእኩም', settings: 'ቅንብራት', language: 'ቋንቋ', currency: 'ገንዘብ', save: 'ለውጢ ዓቅብ' } },
}

i18n.use(initReactI18next).init({
  resources,
  lng: localStorage.getItem('nexora.language') || 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export default i18n
