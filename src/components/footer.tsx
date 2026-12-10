import { Send, Tv } from 'lucide-react'

type Props = {
  brandName?: string
  email?: string
}

const Footer = ({
  brandName = 'ONLYFLIX',
  email = 'info@onlyflix.to',
}: Props) => {
  return (
    <footer
      style={{ backgroundColor: '#050811' }}
      className="w-full px-6 py-10 text-center text-white"
    >
      <div className="max-w-xl mx-auto flex flex-col items-center space-y-2">
        {/* Brand Title */}
        <a
          href="#"
          className="text-lg md:text-xl font-bold tracking-[0.22em] uppercase text-white"
        >
          {brandName}
        </a>

        {/* Contact Email */}
        <a
          href={`mailto:${email}`}
          className="text-xs text-white/45 hover:text-white/80 transition-colors"
        >
          {email}
        </a>

        {/* Privacy Policy Link */}
        <a
          href="#privacy"
          className="text-xs font-medium text-white/75 hover:text-white transition-colors"
        >
          Privacy Policy
        </a>

        {/* Social Icons Row */}
        <div className="pt-2 flex items-center justify-center gap-4 text-white/80">
          {/* X / Twitter */}
          <a
            href="#x"
            aria-label="X"
            className="hover:opacity-75 transition-opacity"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 fill-current"
              aria-hidden="true"
            >
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>

          {/* Show / Media Icon */}
          <a
            href="#shows"
            aria-label="Shows"
            className="hover:opacity-75 transition-opacity"
          >
            <Tv size={16} strokeWidth={2} />
          </a>

          {/* Telegram / Share Icon */}
          <a
            href="#telegram"
            aria-label="Telegram"
            className="hover:opacity-75 transition-opacity"
          >
            <Send size={15} strokeWidth={2} />
          </a>
        </div>
      </div>
    </footer>
  )
}

export default Footer