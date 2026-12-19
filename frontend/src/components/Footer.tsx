import { Link } from 'react-router-dom'
import DiscordIcon from '@/assets/Discord'

const DISCORD_INVITE_URL = 'https://discord.com'

export default function Footer() {
  return (
    <footer className="flex w-full flex-col items-center justify-center gap-3 border-t border-primary/80 p-4 sm:flex-row sm:gap-6">
      <p className="text-base text-white">
        © {new Date().getFullYear()} Roule.<span className="text-primary font-bold">io</span>
      </p>
      <nav className="flex items-center gap-4 sm:gap-6" aria-label="Footer links">
        <Link
          to="/play-monopoly-online"
          className="text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          Play Monopoly Online
        </Link>
        <Link
          to="/play-ludo-online"
          className="text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          Play Ludo Online
        </Link>
        <Link
          to="/play-uno-online"
          className="text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          Play Uno Online
        </Link>
        <Link
          to="/terms"
          className="text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          Terms of Service
        </Link>
        <Link
          to="/privacy"
          className="text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          Privacy Policy
        </Link>
        <a
          href={DISCORD_INVITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-foreground hover:text-primary transition-colors p-0.5 rounded focus:outline-none focus:ring-2 focus:ring-primary"
          aria-label="Join our Discord server"
        >
          <DiscordIcon className="w-5 h-5" />
        </a>
      </nav>
    </footer>
  )
}
