import { createRouter, Link } from '@tanstack/react-router';
import { BlockSkeleton } from '@webshop/ui';
import { routeTree } from './routeTree.gen';

const NotFoundPage = () => (
  <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
    <h1 className="font-semibold text-lg">Page not found</h1>
    <Link to="/" className="text-muted-foreground text-sm underline underline-offset-4">
      Go to the overview
    </Link>
  </div>
);

/** Start calls this once when it renders the SPA shell at build time and once in the browser. */
export function getRouter() {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: 'intent',
    defaultNotFoundComponent: NotFoundPage,
    // The SPA shell shows this where the page goes until the app starts in the browser.
    defaultPendingComponent: () => <BlockSkeleton label="Loading" />,
  });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
