import { Link, useLocation } from '@tanstack/react-router';
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from '@ui-sdk/react/navigation-menu';
import { buttonOutline, cn, ThemeToggle } from '@webshop/ui';
import { ShoppingCart, Store } from 'lucide-react';
import { CustomerPicker } from '@/components/CustomerPicker';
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

/** The top bar: the name, the sections, who is shopping, the theme and the cart. */
export function ShopHeader() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const count = cartCount(useStoredValue(cartStore));

  return (
    <header className="sticky top-0 z-40 border-b bg-page/80 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-3 px-4 md:gap-6 md:px-8">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 font-semibold text-[15px] tracking-tight"
        >
          <span
            aria-hidden
            className="flex size-7 items-center justify-center rounded-lg border border-foreground/10 bg-foreground/[0.06] shadow-xs"
          >
            <Store className="size-4" strokeWidth={1.75} />
          </span>
          Webshop
        </Link>
        <NavigationMenu aria-label="Main" className="hidden min-w-0 sm:block">
          <NavigationMenuList className="flex items-center gap-1">
            {NAV.map((item) => (
              <NavigationMenuItem key={item.to}>
                <NavigationMenuLink
                  render={<Link to={item.to} activeOptions={{ exact: item.exact }} />}
                  current={isCurrent(pathname, item.to, item.exact)}
                  className="inline-flex h-8 items-center whitespace-nowrap rounded-lg px-3 font-medium text-muted-foreground text-sm transition-colors hover:bg-foreground/[0.04] hover:text-foreground aria-[current=page]:bg-foreground/[0.07] aria-[current=page]:text-foreground aria-[current=page]:shadow-[inset_0_0_0_1px_var(--color-border)]"
                >
                  {item.label}
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>
        <div className="ml-auto flex min-w-0 items-center gap-2">
          <CustomerPicker />
          <ThemeToggle />
          <Link
            to="/cart"
            className={cn(buttonOutline, 'gap-2')}
            aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}
          >
            <ShoppingCart aria-hidden />
            <span className="hidden sm:inline">Cart</span>
            <span
              data-testid="cart-count"
              className={cn(
                'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-medium font-mono text-[11px] tabular-nums',
                count > 0 ? 'bg-primary text-primary-foreground' : 'bg-foreground/[0.06]',
              )}
            >
              {count}
            </span>
          </Link>
        </div>
      </div>
      <nav aria-label="Sections" className="flex gap-1 border-t px-4 py-1.5 sm:hidden">
        {NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.exact }}
            className="rounded-md px-2.5 py-1 font-medium text-muted-foreground text-sm aria-[current=page]:bg-foreground/[0.07] aria-[current=page]:text-foreground"
            aria-current={isCurrent(pathname, item.to, item.exact) ? 'page' : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
