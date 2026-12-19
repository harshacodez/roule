import {
  MobileNav,
  MobileNavHeader,
  Navbar,
  NavbarButton,
  NavBody,
} from '@/components/ui/resizable-navbar'
import history from '@/history'
import { navigateToStore } from '@/lib/storeNavigation'
import { useUserStore } from '@/stores/userStore'
import { ShoppingCart } from 'lucide-react'
import { Button } from './ui/button'

export default function NavbarComponent() {
  const userStore = useUserStore()

  return (
    <div className="w-full dark sticky top-0 left-0 z-50">
      <Navbar>
        <NavBody>
          <div className="flex items-center gap-2">
            <img src="/roulelogo.webp" alt="roule.io" width="40" height="40" className="w-10 h-10" />
            <span className="text-xl font-bold">
              roule.<span className="text-primary">io</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            {userStore.user.isAnon || !userStore.user ? (
              <Button variant="secondary" onClick={() => history.push('/login')}>
                Login
              </Button>
            ) : (
              <Button onClick={() => history.push('/profile')}>Profile</Button>
            )}
            <NavbarButton
              variant="primary"
              className="flex items-center gap-2 bg-primary text-white"
              onClick={() => navigateToStore()}
            >
              Store <ShoppingCart className="size-4" />
            </NavbarButton>
          </div>
        </NavBody>

        <MobileNav>
          <MobileNavHeader className="flex-row items-center justify-between gap-2 min-h-12">
            <div className="flex items-center gap-2 shrink-0 min-w-0">
              <img src="/roulelogo.webp" alt="roule.io" width="40" height="40" className="w-10 h-10 shrink-0" />
              <span className="text-xl font-bold truncate">roule.<span className="text-primary">io</span></span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {userStore.user.isAnon || !userStore.user ? (
                <Button variant="secondary" size="sm" className="shrink-0" onClick={() => history.push('/login')}>
                  Login
                </Button>
              ) : (
                <Button size="sm" className="shrink-0" onClick={() => history.push('/profile')}>Profile</Button>
              )}
              <NavbarButton
                variant="primary"
                className="flex items-center gap-1.5 bg-primary text-white shrink-0 !px-3 !py-1.5 text-sm"
                onClick={() => navigateToStore()}
              >
                <ShoppingCart className="size-4 shrink-0" />
                Store
              </NavbarButton>
            </div>
          </MobileNavHeader>
        </MobileNav>
      </Navbar>
    </div>
  )
}
