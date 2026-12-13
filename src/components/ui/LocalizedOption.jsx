import { useTranslation } from 'react-i18next'
import { translateUi } from '../../i18n/uiText'

export default function LocalizedOption({ children, translate = true, ...props }) {
  useTranslation()
  return <option {...props}>{translate ? translateUi(children) : children}</option>
}
