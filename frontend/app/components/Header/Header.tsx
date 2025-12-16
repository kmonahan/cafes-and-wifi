import { Link } from 'react-router'
import { Button } from '~/components/ui/button'

interface HeaderProps {
  isLoggedIn?: boolean
}

function Header({ isLoggedIn }: HeaderProps) {
  return (
    <header className="py-4 border-b-1 mb-8">
      <div className="flex justify-between max-w-6xl mx-auto px-8 items-center">
        <Link to="/" className="font-handwritten text-4xl">
          Cafes and WiFi
        </Link>
        {isLoggedIn ? (
          <Button asChild={true}>
            <Link to="/add-cafe">Add Cafe</Link>
          </Button>
        ) : <Link to="/login">Log In</Link>}
      </div>
    </header>
  )
}

export default Header;
