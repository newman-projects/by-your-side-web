import { Phone, MessageCircle } from 'lucide-react'
import Modal from './Modal'

export const PHONE_DISPLAY = '052-7090457'
export const PHONE_TEL = 'tel:0527090457'
export const WHATSAPP_URL = 'https://wa.me/972527090457'

interface Props { onClose: () => void }

export default function PhoneContactModal({ onClose }: Props) {
  return (
    <Modal open onClose={onClose} title="יצירת קשר" size="sm">
      <p className="meta mb-4">הקו שלנו: <span className="ltr font-semibold text-ink">{PHONE_DISPLAY}</span></p>
      <div className="flex flex-col gap-3">
        <a href={PHONE_TEL} onClick={onClose} className="flex items-center gap-4 p-4 rounded-lg border border-line hover:border-brand hover:bg-brand-soft transition-colors">
          <span className="w-11 h-11 rounded-lg bg-brand text-white flex items-center justify-center"><Phone size={20} /></span>
          <span><b className="block">התקשרות</b><span className="meta">פותח את החייגן</span></span>
        </a>
        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" onClick={onClose} className="flex items-center gap-4 p-4 rounded-lg border border-line hover:border-success hover:bg-success-soft transition-colors">
          <span className="w-11 h-11 rounded-lg bg-success text-white flex items-center justify-center"><MessageCircle size={20} /></span>
          <span><b className="block">WhatsApp</b><span className="meta">אפליקציה או WhatsApp Web</span></span>
        </a>
      </div>
    </Modal>
  )
}
