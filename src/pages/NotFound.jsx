import { Link } from 'react-router-dom'
import Icon from '../components/ui/Icon.jsx'

export default function NotFound() {
  return (
    <div className="min-h-[60vh] grid place-items-center text-center">
      <div>
        <p className="font-display text-[120px] leading-none font-light text-ink-900 tracking-tighter">
          <span className="italic font-normal text-ochre-500">4</span>0<span className="italic font-normal text-ochre-500">4</span>
        </p>
        <p className="section-title mt-3">Page not found</p>
        <p className="text-ink-500 mt-2 max-w-sm mx-auto">
          The page you're looking for may have been moved, archived, or never existed in the first place.
        </p>
        <Link to="/dashboard" className="btn-primary mt-6 inline-flex">
          <Icon name="home" size={14} /> Return to Dashboard
        </Link>
      </div>
    </div>
  )
}
