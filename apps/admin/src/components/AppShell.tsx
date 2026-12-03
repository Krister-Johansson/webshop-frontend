import { Link } from '@tanstack/react-router';
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from '@ui-sdk/react/drawer';
import { BrandLockup, buttonOutline, buttonSmall, cn, ThemeToggle } from '@webshop/ui';
import { ExternalLink, Menu, X } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { MainNav } from '@/components/MainNav';
import { SHOP_URL } from '@/config';

/**
 * The frame of every page: a sidebar with the name and the sections, and beside it a 56px header
 * that stays on top while the page scrolls, over the page in a centered container. Below the md
 * breakpoint the sidebar opens as a drawer from a menu button in the header.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r bg-page/60 md:flex">
        <Sidebar />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b bg-page/75 backdrop-blur-xl backdrop-saturate-150">
          <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center gap-3 px-4 md:px-8">
            <SidebarDrawer />
            <span className="font-medium text-muted-foreground text-sm">Back office</span>
            <a
              href={SHOP_URL}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonOutline, buttonSmall, 'ml-auto')}
            >
              Open the shop
              <ExternalLink aria-hidden className="size-3.5" />
            </a>
            <ThemeToggle />
          </div>
        </header>
        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-4 pt-7 pb-12 md:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

/** The name with its mark, linking to the overview. */
function Brand() {
  return (
    <Link to="/" aria-label="Norrstig back office, to the overview" className="min-w-0">
      <BrandLockup subtitle="Back office" />
    </Link>
  );
}

/** What the sidebar holds, in the page's sidebar and in the drawer alike. */
function Sidebar({ close }: { close?: ReactNode }) {
  return (
    <>
      <div className="flex h-14 shrink-0 items-center justify-between gap-2 border-b px-4">
        <Brand />
        {close}
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
        <MainNav />
      </div>
    </>
  );
}

/** Below the md breakpoint: a menu button in the header that opens the sidebar as a drawer. */
function SidebarDrawer() {
  const [open, setOpen] = useState(false);
  return (
    <Drawer side="start" open={open} onOpenChange={setOpen}>
      <DrawerTrigger
        aria-label="Open the menu"
        className={cn(buttonOutline, buttonSmall, 'w-8 px-0 md:hidden')}
      >
        <Menu aria-hidden className="size-4" />
      </DrawerTrigger>
      <DrawerBackdrop className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
      <DrawerContent
        className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r bg-page shadow-raised"
        // A link in the drawer leads to another page, so the drawer closes behind it.
        onClick={(event) => {
          if (event.target instanceof Element && event.target.closest('a[href]')) setOpen(false);
        }}
      >
        <DrawerTitle className="sr-only">Menu</DrawerTitle>
        <Sidebar
          close={
            <DrawerClose
              aria-label="Close the menu"
              className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X aria-hidden className="size-4" />
            </DrawerClose>
          }
        />
      </DrawerContent>
    </Drawer>
  );
}
