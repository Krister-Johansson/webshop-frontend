import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router';
import { Preferences } from '@ui-sdk/react/preferences';
import { colorScheme } from '@webshop/ui';
import { WebshopApolloProvider } from '@webshop/ui/apollo';
import { LucideProvider } from 'lucide-react';
import type { ReactNode } from 'react';
import { AppShell } from '@/components/AppShell';
import { API_URL, CLIENT_NAME } from '@/config';
import appCss from '@/styles.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Norrstig admin' },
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
        <AppShell>
          <Outlet />
        </AppShell>
      </WebshopApolloProvider>
    </LucideProvider>
  );
}
