import { Link, useLocation } from '@tanstack/react-router';
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from '@ui-sdk/react/navigation-menu';
import { BrandLockup, cn, ThemeToggle } from '@webshop/ui';
import { ShoppingBag, Truck } from 'lucide-react';
import { cartCount } from '@/lib/cart';
import { useStoredValue } from '@/lib/stored-value';
import { cartStore } from '@/lib/stores';

const NAV = [
  { to: '/', label: 'Shop', exact: true },
  { to: '/orders', label: 'My orders', exact: false },
] as const;

const isCurrent = (pathname: string, to: string, exact: boolean) =>
  exact
    ? pathname === to || pathname.startsWith('/items/')
    : pathname === to || pathname.startsWith(`${to}/`);

const navLink =
  'relative inline-flex h-9 items-center whitespace-nowrap px-1 font-medium text-muted-foreground text-sm transition-colors hover:text-foreground aria-[current=page]:text-foreground after:absolute after:inset-x-1 after:-bottom-[13px] after:h-0.5 after:rounded-full after:bg-transparent aria-[current=page]:after:bg-primary';

/** The strip above the header and the header itself: the name, the sections and the cart. */
export function ShopHeader() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const count = cartCount(useStoredValue(cartStore));

  return (
    <>
      <div className="bg-brand text-brand-foreground">
        <p className="mx-auto flex h-9 w-full max-w-6xl items-center justify-center gap-2 px-4 text-[13px] md:px-8">
          <Truck aria-hidden className="size-4 shrink-0" />
          <span className="truncate">
            We ship to Sweden, Norway, Denmark and Finland. You pay when your parcel ships.
          </span>
        </p>
      </div>
      <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4 md:gap-10 md:px-8">
          <Link to="/" aria-label="Norrstig, to the shop" className="shrink-0">
            <BrandLockup subtitle="Outdoor gear" />
          </Link>
          <NavigationMenu aria-label="Main" className="hidden min-w-0 sm:block">
            <NavigationMenuList className="flex items-center gap-6">
              {NAV.map((item) => (
                <NavigationMenuItem key={item.to}>
                  <NavigationMenuLink
                    render={<Link to={item.to} activeOptions={{ exact: item.exact }} />}
                    current={isCurrent(pathname, item.to, item.exact)}
                    className={navLink}
                  >
                    {item.label}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
          <div className="ml-auto flex items-center gap-1.5">
            <ThemeToggle />
            <Link
              to="/cart"
              className="relative inline-flex h-10 items-center gap-2 rounded-full border border-input bg-card pr-1.5 pl-3.5 font-medium text-sm shadow-xs transition-colors hover:border-foreground/20 hover:bg-accent"
              aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}
            >
              <ShoppingBag aria-hidden className="size-[18px]" />
              <span className="hidden sm:inline">Cart</span>
              <span
                data-testid="cart-count"
                className={cn(
                  'inline-flex size-7 items-center justify-center rounded-full font-medium text-xs tabular-nums transition-colors',
                  count > 0
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground',
                )}
              >
                {count}
              </span>
            </Link>
          </div>
        </div>
        <nav aria-label="Sections" className="flex gap-5 border-t px-4 sm:hidden">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.exact }}
              className={cn(navLink, 'after:-bottom-px')}
              aria-current={isCurrent(pathname, item.to, item.exact) ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
    </>
  );
}
