import { useAuth } from '../context/AuthContext'
import { VenueHome } from './VenueHome'
import { BartenderHome } from './BartenderHome'
import './Shifts.css'

export function HomePage() {
  const { user, logout } = useAuth()

  return (
    <div className="home-page">
      <div className="home-header">
        <h1>Welcome{user?.firstName ? `, ${user.firstName}` : ''}</h1>
        <button onClick={logout}>Log out</button>
      </div>
      {user?.role === 'Venue' ? <VenueHome /> : <BartenderHome />}
    </div>
  )
}
