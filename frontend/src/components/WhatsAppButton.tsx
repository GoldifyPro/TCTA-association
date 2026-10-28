import { useSiteSettings, whatsappLink } from '../api/site'
import { WhatsAppLogo } from './Icons'

/** The floating "Chat with us on WhatsApp" button, to the number in Admin › Settings (none: hidden). */
export default function WhatsAppButton() {
  const settings = useSiteSettings()
  if (!settings?.whatsapp) return null
  return (
    <a
      href={whatsappLink(settings.whatsapp)}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-8 right-8 z-40 rounded-full w-14 h-14 flex items-center justify-center shadow-xl transition-all hover:scale-110"
      style={{ backgroundColor: '#25D366' }}
      title="Chat with us on WhatsApp"
    >
      <WhatsAppLogo className="w-8 h-8" />
    </a>
  )
}
