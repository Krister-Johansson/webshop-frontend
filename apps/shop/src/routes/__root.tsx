import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router';
import { Preferences } from '@ui-sdk/react/preferences';
import { BRAND_NAME, BrandLockup, colorScheme } from '@webshop/ui';
import { WebshopApolloProvider } from '@webshop/ui/apollo';
import { LucideProvider } from 'lucide-react';
import type { ReactNode } from 'react';
import { ShopHeader } from '@/components/ShopHeader';
import { API_URL, CLIENT_NAME } from '@/config';
import appCss from '@/styles.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: BRAND_NAME },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
    ],
  }),
  shellComponent: RootDocument,
  component: RootComponent,
});

/** The HTML document. UI SDK `Preferences` sets the saved color scheme on <html> before paint. */
function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <Preferences preferences={[colorScheme]}>{children}</Preferences>
        <Scripts />
      </body>
    </html>
  );
}

/** Icons are 16px with a 1.5px stroke; a `size-*` class overrides. */
function RootComponent() {
  return (
    <LucideProvider size={16} strokeWidth={1.5}>
      <WebshopApolloProvider uri={API_URL} clientName={CLIENT_NAME}>
        <div className="flex min-h-full flex-col">
          <ShopHeader />
          <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 pt-8 pb-20 md:px-8">
            <Outlet />
          </main>
          <ShopFooter />
        </div>
      </WebshopApolloProvider>
    </LucideProvider>
  );
}

/** The brand, what the shop is, and the small print. */
function ShopFooter() {
  return (
    <footer className="border-t bg-background">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 md:flex-row md:items-start md:justify-between md:px-8">
        <div className="flex max-w-sm flex-col gap-3">
          <BrandLockup subtitle="Outdoor gear" />
          <p className="text-muted-foreground text-sm">
            Tents, packs and layers for long days outside, shipped across the Nordic countries.
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-x-12 gap-y-4 text-sm sm:grid-cols-3">
          <div className="flex flex-col gap-1">
            <dt className="font-medium">Shipping</dt>
            <dd className="text-muted-foreground">SE, NO, DK and FI</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="font-medium">Payment</dt>
            <dd className="text-muted-foreground">Charged when the parcel ships</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="font-medium">Prices</dt>
            <dd className="text-muted-foreground">In Swedish kronor</dd>
          </div>
        </dl>
      </div>
      <div className="border-t">
        <p className="mx-auto flex w-full max-w-6xl flex-wrap justify-between gap-2 px-4 py-4 text-muted-foreground text-xs md:px-8">
          <span>
            © {new Date().getFullYear()} {BRAND_NAME}. A demo shop.
          </span>
          <span>Product photos from Unsplash.</span>
        </p>
      </div>
    </footer>
  );
}
