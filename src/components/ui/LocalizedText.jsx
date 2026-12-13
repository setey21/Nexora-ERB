import { useTranslation } from 'react-i18next'
import { translateUi } from '../../i18n/uiText'

/** Localizes a static interface phrase and subscribes it to language changes. */
export default function LocalizedText({ children }) {
  useTranslation()
  return translateUi(children)
}
