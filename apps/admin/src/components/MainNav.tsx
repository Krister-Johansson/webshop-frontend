import { Link, useLocation } from '@tanstack/react-router';
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from '@ui-sdk/react/navigation-menu';
import { CreditCard, LayoutGrid, Package, Receipt, Truck, Users } from 'lucide-react';

const ITEMS = [
  { to: '/', label: 'Overview', exact: true, icon: LayoutGrid },
  { to: '/orders', label: 'Orders', exact: false, icon: Receipt },
  { to: '/items', label: 'Items', exact: false, icon: Package },
  { to: '/customers', label: 'Customers', exact: false, icon: Users },
  { to: '/payments', label: 'Payments', exact: false, icon: CreditCard },
  { to: '/deliveries', label: 'Deliveries', exact: false, icon: Truck },
] as const;

const isCurrent = (pathname: string, to: string, exact: boolean) =>
  exact ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);

/** The admin's sections, in the sidebar. The section of the current page is highlighted. */
export function MainNav() {
  const pathname = useLocation({ select: (location) => location.pathname });

  return (
    <NavigationMenu aria-label="Main" orientation="vertical" className="min-w-0">
      <NavigationMenuList className="flex flex-col gap-1">
        {ITEMS.map(({ icon: Icon, ...item }) => (
          <NavigationMenuItem key={item.to}>
            <NavigationMenuLink
              render={<Link to={item.to} activeOptions={{ exact: item.exact }} />}
              current={isCurrent(pathname, item.to, item.exact)}
              className="group inline-flex h-9 w-full items-center gap-2.5 whitespace-nowrap rounded-lg px-3 font-medium text-muted-foreground text-sm transition-colors hover:bg-foreground/[0.04] hover:text-foreground aria-[current=page]:bg-foreground/[0.07] aria-[current=page]:text-foreground aria-[current=page]:shadow-[inset_0_0_0_1px_var(--color-border)]"
            >
              <Icon
                aria-hidden
                className="size-4 shrink-0 opacity-70 transition-opacity group-hover:opacity-100 group-aria-[current=page]:opacity-100"
              />
              {item.label}
            </NavigationMenuLink>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
}
