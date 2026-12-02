'use client'

import {
  ArrowUUpLeftIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CaretUpDownIcon,
  ChatsCircleIcon,
  LightbulbIcon,
  MagnifyingGlassIcon,
  MusicNotesIcon,
  MapTrifoldIcon,
  SignOutIcon,
  TrophyIcon,
} from '@phosphor-icons/react'
import { cn } from 'cn'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { type ReactNode, useEffect, useId, useState, useTransition } from 'react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Kbd } from '@/components/ui/kbd'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { animalPhoto, PROVINCES } from '@/features/province/province-data'
import type { Province } from '@/features/province/types/province'
import { copy } from '@/lib/copy/es-ar'

import { logout } from '../admin-actions'

const s = copy.adminShell
const PROVINCES_PATH = '/admin/provincias/'

const SECTIONS = [
  { href: '/admin/musica', label: copy.music.nav, icon: MusicNotesIcon },
  { href: '/admin/puntajes', label: copy.scoresAdmin.nav, icon: TrophyIcon },
] as const

/** The province whose pages are open, if any. */
function currentProvince(pathname: string): Province | undefined {
  if (!pathname.startsWith(PROVINCES_PATH)) return undefined
  const code = Number(pathname.slice(PROVINCES_PATH.length).split('/')[0])
  return PROVINCES.find((p) => p.code === code)
}

/**
 * The admin's frame, from ReUI's app-shell-2: a floating, icon-collapsible
 * sidebar (⌘K search, the animals as a nested menu, the other sections),
 * and a breadcrumb header over the page.
 */
export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider
      // The provider sets its width inline, so a class can't override it.
      style={{ '--sidebar-width': '20rem' } as React.CSSProperties}
      className={cn(
        '[--sidebar-border:transparent]',
        '[&_[data-slot=sidebar-inner]]:border [&_[data-slot=sidebar-inner]]:border-border/80',
        '[&_[data-slot=sidebar-inner]]:shadow-xs [&_[data-slot=sidebar-inner]]:shadow-black/5',
        '[&_[data-slot=sidebar-menu-button][data-active]]:border [&_[data-slot=sidebar-menu-button][data-active]]:border-border/60!',
        '[&_[data-slot=sidebar-menu-button][data-active]]:shadow-xs! [&_[data-slot=sidebar-menu-button][data-active]]:shadow-black/5!',
        '**:data-[slot=sidebar-menu-button]:hover:bg-transparent! [&_[data-slot=sidebar-menu-button][data-active]]:bg-background! [&_[data-slot=sidebar-menu-button][data-active]]:hover:bg-background!',
        '[&_[data-slot=sidebar-menu-button][data-active]]:text-foreground [&_[data-slot=sidebar-menu-button][data-active]>svg]:text-primary [&_[data-slot=sidebar-menu-button][data-active]>svg]:opacity-100',
        '**:data-[slot=sidebar-menu-button]:text-sidebar-foreground/80 **:data-[slot=sidebar-menu-button]:hover:text-foreground',
        '[&_[data-collapsible=icon]_[data-slot=sidebar-menu-button][data-active]>svg]:-ml-px',
        '[&_[data-slot=sidebar-menu-button]:hover>svg]:opacity-100 [&_[data-slot=sidebar-menu-button]>svg]:opacity-60',
        '[&_[data-slot=sidebar-menu-sub-button][data-active]]:border [&_[data-slot=sidebar-menu-sub-button][data-active]]:border-border/60!',
        '[&_[data-slot=sidebar-menu-sub-button][data-active]]:shadow-xs! [&_[data-slot=sidebar-menu-sub-button][data-active]]:shadow-black/5!',
        '**:data-[slot=sidebar-menu-sub-button]:hover:bg-transparent! [&_[data-slot=sidebar-menu-sub-button][data-active]]:bg-background! [&_[data-slot=sidebar-menu-sub-button][data-active]]:hover:bg-background!',
        '[&_[data-slot=sidebar-menu-sub-button][data-active]]:text-foreground',
        '**:data-[slot=sidebar-menu-sub-button]:text-sidebar-foreground/80 **:data-[slot=sidebar-menu-sub-button]:hover:text-foreground'
      )}
    >
      <AppSidebar />
      <SidebarInset>
        <AppHeader />
        <div className="flex flex-1 flex-col gap-4 py-2 pr-4 pl-4 md:pl-2">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}

function Logo() {
  return (
    <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-sm">
      🦊
    </span>
  )
}

function AppSidebar() {
  return (
    <Sidebar collapsible="icon" variant="floating">
      <SidebarHeader className="flex flex-row items-center justify-between in-data-[state=collapsed]:flex-col in-data-[state=collapsed]:items-start in-data-[state=collapsed]:justify-center">
        <Link href="/admin" className="inline-flex min-h-10 items-center gap-2 px-0.5 transition-all duration-200 ease-linear">
          <Logo />
          <span className="font-heading text-base in-data-[state=collapsed]:hidden">Pancracio</span>
        </Link>
        <SidebarTrigger className="opacity-60 hover:opacity-100 [&_svg]:transition-transform [&_svg]:duration-200 in-data-[state=collapsed]:[&_svg]:rotate-180" />
      </SidebarHeader>

      <SidebarContent>
        <div className="py-2 pt-2">
          <SearchForm />
        </div>
        <NavMain />
        <div className="mt-auto">
          <NavSecondary />
        </div>
      </SidebarContent>

      <SidebarFooter>
        <div className="px-1">
          <Separator />
        </div>
        <NavAccount />
      </SidebarFooter>
    </Sidebar>
  )
}

function AnimalAvatar({ province, className }: { province: Province; className?: string }) {
  return (
    <Avatar className={cn('size-5 rounded-md after:rounded-md', className)}>
      <AvatarImage src={animalPhoto(province.code)} alt="" className="rounded-md object-cover" />
      <AvatarFallback className="rounded-md text-[0.6rem]">{province.animal.slice(0, 2)}</AvatarFallback>
    </Avatar>
  )
}

const PROVINCE_SECTIONS = [
  { suffix: '', label: copy.characters.talk, icon: ChatsCircleIcon },
  { suffix: '/pistas', label: copy.characters.cluesTab, icon: LightbulbIcon },
  { suffix: '/musica', label: copy.characters.musicTab, icon: MusicNotesIcon },
] as const

const SLIDE_MS = 300

/** The sidebar's levels, shallow to deep: the admin, the provinces, one province. */
type Level = 'root' | 'provinces' | 'province'
const DEPTH: Record<Level, number> = { root: 0, provinces: 1, province: 2 }

/** Where the page is: a province's pages, the provinces overview, or elsewhere. */
function levelFor(pathname: string): Level {
  if (currentProvince(pathname)) return 'province'
  return pathname === '/admin' ? 'provinces' : 'root'
}

/**
 * A drill-down menu instead of an accordion: each level slides over the last
 * ("Provincias" → the list → one province's pages), with a back row on top.
 * The page decides the level; the back rows move without leaving the page.
 */
function NavMain() {
  const pathname = usePathname()
  const current = currentProvince(pathname)
  const [picked, setPicked] = useState<Level | null>(null)
  const [seenPath, setSeenPath] = useState(pathname)
  if (seenPath !== pathname) {
    setSeenPath(pathname)
    setPicked(null)
  }
  const level = picked ?? levelFor(pathname)

  // The level leaving stays until it has slid out, then it's removed (so the
  // sidebar is only as tall as what shows). `from` says which side the new one enters.
  const [shown, setShown] = useState(level)
  const [from, setFrom] = useState<Level>(level)
  const [sliding, setSliding] = useState(false)
  if (shown !== level) {
    setFrom(shown)
    setShown(level)
    setSliding(true)
  }
  useEffect(() => {
    if (!sliding) return
    const id = window.setTimeout(() => setSliding(false), SLIDE_MS + 50)
    return () => window.clearTimeout(id)
  }, [sliding])

  // Keep the last province on its panel while it slides away.
  const [lastProvince, setLastProvince] = useState(current)
  if (current && current !== lastProvince) setLastProvince(current)

  const panel = (mine: Level) => {
    const active = mine === level
    const deeper = DEPTH[mine] > DEPTH[level]
    const entersFromRight = DEPTH[mine] > DEPTH[from]
    return {
      inert: !active,
      className: cn(
        '[grid-area:1/1] min-w-0 transition-[translate,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none',
        entersFromRight
          ? 'starting:translate-x-full starting:opacity-0'
          : 'starting:-translate-x-full starting:opacity-0',
        active ? 'translate-x-0 opacity-100' : deeper ? 'translate-x-full opacity-0' : '-translate-x-full opacity-0',
        !active && !sliding && 'hidden'
      ),
    }
  }

  // Switching province keeps the same page (Diálogos, Pistas or Música).
  const suffix = current ? pathname.slice(`${PROVINCES_PATH}${current.code}`.length) : ''

  return (
    <div className="grid overflow-x-clip">
      <div {...panel('root')}>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip={copy.characters.nav} onClick={() => setPicked('provinces')}>
                  <MapTrifoldIcon weight="fill" />
                  <span>{copy.characters.nav}</span>
                  <CaretRightIcon weight="bold" aria-hidden className="ml-auto size-3.5 shrink-0 opacity-60" />
                </SidebarMenuButton>
              </SidebarMenuItem>
              {SECTIONS.map(({ href, label, icon: Icon }) => (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton tooltip={label} isActive={pathname.startsWith(href)} render={<Link href={href} />}>
                    <Icon weight="fill" />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </div>

      <div {...panel('provinces')}>
        <SidebarGroup>
          <BackRow label={s.subtitle} onBack={() => setPicked('root')} />
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip={s.allProvinces} isActive={pathname === '/admin'} render={<Link href="/admin" />}>
                  <MapTrifoldIcon weight="fill" />
                  <span>{s.allProvinces}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {PROVINCES.map((p) => (
                <SidebarMenuItem key={p.code}>
                  <SidebarMenuButton
                    tooltip={`${p.name} · ${p.animal}`}
                    isActive={current?.code === p.code}
                    render={<Link href={`${PROVINCES_PATH}${p.code}${suffix}`} />}
                  >
                    <AnimalAvatar province={p} className="size-4 rounded-sm after:rounded-sm" />
                    <span>{p.name}</span>
                    <CaretRightIcon weight="bold" aria-hidden className="ml-auto size-3 shrink-0 opacity-40" />
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </div>

      <div {...panel('province')}>
        {lastProvince && (
          <ProvinceLevel province={lastProvince} pathname={pathname} onBack={() => setPicked('provinces')} />
        )}
      </div>
    </div>
  )
}

/** The row on top of a deeper level: back to the one before. */
function BackRow({ label, onBack }: { label: string; onBack: () => void }) {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size="sm" tooltip={label} onClick={onBack} className="text-muted-foreground">
          <CaretLeftIcon weight="bold" />
          <span>{label}</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

/** One province's level: back to the list, who lives there, its pages. */
function ProvinceLevel({ province, pathname, onBack }: { province: Province; pathname: string; onBack: () => void }) {
  return (
    <SidebarGroup>
      <BackRow label={copy.characters.nav} onBack={onBack} />
      <div className="flex items-center gap-2.5 px-2 pt-3 pb-2 in-data-[state=collapsed]:hidden">
        <AnimalAvatar province={province} className="size-9 rounded-lg after:rounded-lg" />
        <div className="grid min-w-0">
          <span className="truncate text-sm font-medium">{province.name}</span>
          <span className="truncate text-xs text-muted-foreground">{province.animal}</span>
        </div>
      </div>
      <SidebarGroupContent>
        <SidebarMenu>
          {PROVINCE_SECTIONS.map(({ suffix, label, icon: Icon }) => {
            const href = `${PROVINCES_PATH}${province.code}${suffix}`
            return (
              <SidebarMenuItem key={suffix}>
                <SidebarMenuButton
                  tooltip={`${province.name} · ${label}`}
                  isActive={pathname === href}
                  render={<Link href={href} />}
                >
                  <Icon weight="fill" />
                  <span>{label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

function NavSecondary() {
  return (
    <SidebarGroup>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            size="sm"
            tooltip={copy.admin.backToGame}
            render={<Link href="/" />}
            className="h-8! in-data-[state=collapsed]:h-8! [&_svg]:size-3.5"
          >
            <ArrowUUpLeftIcon weight="bold" />
            <span>{copy.admin.backToGame}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroup>
  )
}

/** The footer menu (ReUI's workspace switcher slot): who's in, and signing out. */
function NavAccount() {
  const [pending, start] = useTransition()
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger render={<SidebarMenuButton aria-label={s.menu} />}>
            <Logo />
            <span className="truncate text-sm font-medium in-data-[state=collapsed]:hidden">{copy.admin.brand}</span>
            <CaretUpDownIcon weight="bold" aria-hidden className="ml-auto size-3.5 opacity-60 in-data-[state=collapsed]:hidden" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="start" side="top" sideOffset={8}>
            <DropdownMenuGroup>
              <DropdownMenuItem render={<Link href="/" />}>
                <ArrowUUpLeftIcon weight="bold" />
                {copy.admin.backToGame}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled={pending} onClick={() => start(() => logout())}>
                <SignOutIcon weight="bold" />
                {copy.admin.logout}
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

interface SearchResult {
  href: string
  label: string
  detail?: string
  province?: Province
}

const SEARCHABLE: SearchResult[] = [
  { href: '/admin', label: copy.characters.nav },
  ...SECTIONS.map(({ href, label }) => ({ href, label })),
  ...PROVINCES.map((p) => ({ href: `${PROVINCES_PATH}${p.code}`, label: p.name, detail: p.animal, province: p })),
]

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}

/** ReUI's ⌘K search, over the animals, provinces and sections. */
function SearchForm() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const inputId = useId()

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const q = normalize(query.trim())
  const results = q
    ? SEARCHABLE.filter((r) => normalize(`${r.label} ${r.detail ?? ''}`).includes(q)).slice(0, 8)
    : SEARCHABLE.slice(0, 8)

  const go = (href: string) => {
    setOpen(false)
    setQuery('')
    router.push(href)
  }

  return (
    <>
      <SidebarGroup className="py-0">
        <SidebarGroupContent className="relative">
          <Button
            type="button"
            variant="outline"
            className="h-8 w-full justify-start pl-7 font-normal transition-[width] duration-200 ease-linear hover:bg-background in-data-[state=collapsed]:w-8! in-data-[state=collapsed]:pl-4! in-data-[state=collapsed]:text-transparent"
            onClick={() => setOpen(true)}
          >
            {s.search}
          </Button>
          <MagnifyingGlassIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 opacity-50 select-none"
          />
          <Kbd className="absolute top-1/2 right-2 -translate-y-1/2 in-data-[state=collapsed]:hidden">⌘K</Kbd>
        </SidebarGroupContent>
      </SidebarGroup>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md gap-0 p-0 **:data-[slot=dialog-close]:top-3 **:data-[slot=dialog-close]:right-3 **:data-[slot=dialog-close]:opacity-60">
          <DialogHeader className="sr-only">
            <DialogTitle>{s.searchTitle}</DialogTitle>
            <DialogDescription>{s.searchHint}</DialogDescription>
          </DialogHeader>
          <form
            className="relative flex items-center gap-3 border-b border-border px-4 py-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (results[0]) go(results[0].href)
            }}
          >
            <MagnifyingGlassIcon aria-hidden className="pointer-events-none size-4 opacity-60 select-none" />
            <Input
              id={inputId}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 border-none bg-transparent p-0 shadow-none outline-none focus-visible:ring-0"
              autoFocus
              placeholder={s.searchPlaceholder}
              aria-label={s.searchTitle}
            />
          </form>
          <ul className="grid max-h-80 gap-0.5 overflow-y-auto p-2">
            {results.length === 0 && <li className="px-2 py-6 text-center text-sm text-muted-foreground">{s.noResults}</li>}
            {results.map((r) => (
              <li key={r.href}>
                <button
                  type="button"
                  onClick={() => go(r.href)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                >
                  {r.province ? <AnimalAvatar province={r.province} className="size-6" /> : <span className="size-6" />}
                  <span className="font-medium">{r.label}</span>
                  {r.detail && <span className="ml-auto text-xs text-muted-foreground">{r.detail}</span>}
                </button>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  )
}

/** ReUI app-shell-2's header: the breadcrumb trail, with the animal's photo on its page. */
function AppHeader() {
  const pathname = usePathname()
  const province = currentProvince(pathname)
  const section = SECTIONS.find((x) => pathname.startsWith(x.href))

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 pt-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
      <div className="flex items-center gap-2 pr-4 pl-4 md:pl-2">
        <SidebarTrigger className="-ml-1 flex opacity-60 hover:opacity-100 md:hidden" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/admin" />} className="flex items-center gap-2">
                <span aria-hidden className="flex size-5 items-center justify-center rounded-sm bg-primary text-[0.7rem]">
                  🦊
                </span>
                {s.subtitle}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            {province ? (
              <>
                <BreadcrumbItem className="hidden sm:inline-flex">
                  <BreadcrumbLink render={<Link href="/admin" />}>{copy.characters.nav}</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden sm:inline-flex" />
                <BreadcrumbItem>
                  <BreadcrumbLink render={<Link href={`${PROVINCES_PATH}${province.code}`} />} className="flex items-center gap-2">
                    <AnimalAvatar province={province} />
                    {province.name}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>
                    {PROVINCE_SECTIONS.find((x) => pathname === `${PROVINCES_PATH}${province.code}${x.suffix}`)?.label}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </>
            ) : (
              <BreadcrumbItem>
                <BreadcrumbPage>{section?.label ?? copy.characters.nav}</BreadcrumbPage>
              </BreadcrumbItem>
            )}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </header>
  )
}
