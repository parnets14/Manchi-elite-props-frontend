import { FaWhatsapp } from 'react-icons/fa';

const WHATSAPP_NUMBER = '919999999999'; // Replace with actual number (country code + digits, no +)
const WHATSAPP_MESSAGE = 'Hello! I am interested in your properties.';

export default function WhatsAppButton() {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-50 flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full shadow-lg shadow-black/40 transition-transform duration-300 hover:scale-110"
      style={{ backgroundColor: '#25D366' }}
    >
      {/* WhatsApp SVG icon */}
      <FaWhatsapp className="w-8 h-8 text-white" />

      {/* Pulse ring */}
      <span
        className="absolute inset-0 rounded-full animate-ping opacity-30"
        style={{ backgroundColor: '#25D366' }}
      />
    </a>
  );
}
