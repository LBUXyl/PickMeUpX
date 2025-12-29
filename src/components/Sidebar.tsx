'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useSidebar } from '@/contexts/SidebarContext';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Users,
  UserPlus,
  Package,
  Clock,
  Home,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Menu,
  Building2,
  MapPin,
  Calendar,
  Settings,
  LayoutDashboard,
  GraduationCap,
  FileText,
  ClipboardList,
  PanelLeftClose,
  PanelLeft,
  BarChart3,
  CalendarDays,
  ShoppingCart
} from 'lucide-react';

interface MenuItem {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  children?: { title: string; href: string; icon?: React.ComponentType<{ className?: string }> }[];
}

const parentMenuItems: MenuItem[] = [
  {
    title: 'Dashboard',
    icon: Home,
    href: '/portal',
  },
  {
    title: 'Enrollment',
    icon: GraduationCap,
    children: [
      { title: 'Students', href: '/portal/students', icon: Users },
      { title: 'Guardians', href: '/portal/guardians', icon: UserPlus },
    ],
  },
  {
    title: 'Packages',
    icon: Package,
    children: [
      { title: 'Browse Packages', href: '/portal/packages', icon: Package },
      { title: 'My Purchases', href: '/portal/purchases', icon: FileText },
    ],
  },
  {
    title: 'Extra Hours',
    icon: Clock,
    href: '/portal/hours',
  },
  {
    title: 'Consent Forms',
    icon: ClipboardList,
    href: '/portal/consent-forms',
  },
];

const adminMenuItems: MenuItem[] = [
  {
    title: 'Dashboard',
    icon: LayoutDashboard,
    href: '/admin',
  },
  {
    title: 'Companies',
    icon: Building2,
    href: '/admin/companies',
  },
  {
    title: 'Organization',
    icon: Building2,
    children: [
      { title: 'Clubs', href: '/admin/clubs', icon: Building2 },
      { title: 'Locations', href: '/admin/locations', icon: MapPin },
      { title: 'Packages', href: '/admin/packages', icon: Package },
      { title: 'Classes', href: '/admin/classes', icon: GraduationCap },
    ],
  },
  {
    title: 'Management',
    icon: Settings,
    children: [
      { title: 'Students', href: '/admin/students', icon: Users },
      { title: 'Guardians', href: '/admin/guardians', icon: UserPlus },
      { title: 'Years', href: '/admin/years', icon: Calendar },
    ],
  },
  {
    title: 'Orders',
    icon: ShoppingCart,
    href: '/admin/orders',
  },
  {
    title: 'Rosters',
    icon: CalendarDays,
    href: '/admin/rosters',
  },
  {
    title: 'Reports',
    icon: BarChart3,
    href: '/admin/reports',
  },
  {
    title: 'Forms & Attendance',
    icon: ClipboardList,
    children: [
      { title: 'Consent Forms', href: '/admin/consent-forms', icon: FileText },
      { title: 'Attendance', href: '/admin/attendance', icon: ClipboardList },
    ],
  },
  {
    title: 'Settings',
    icon: Settings,
    href: '/admin/settings',
  },
];

interface SidebarProps {
  isAdmin?: boolean;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

function SidebarContent({ isAdmin = false, isCollapsed = false, onToggleCollapse }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { openMenuItems, toggleMenuItem } = useSidebar();
  const menuItems = isAdmin ? adminMenuItems : parentMenuItems;

  const isActive = (href: string) => pathname === href;
  const isParentActive = (children: { href: string }[]) =>
    children.some(child => pathname === child.href);

  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex flex-col h-full py-4">
        <div className={cn(
          "px-4 mb-6 flex items-center transition-all duration-300",
          isCollapsed ? "justify-center" : "justify-between"
        )}>
          {!isCollapsed && (
            <h2 className="text-lg font-bricolage font-extrabold text-primary animate-fade-in">
              {isAdmin ? 'Admin Panel' : 'Parent Portal'}
            </h2>
          )}
          {onToggleCollapse && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleCollapse}
              className="h-8 w-8 hover:bg-primary/10 transition-all duration-200 hover:scale-105"
            >
              {isCollapsed ? (
                <PanelLeft className="w-4 h-4 transition-transform duration-200" />
              ) : (
                <PanelLeftClose className="w-4 h-4 transition-transform duration-200" />
              )}
            </Button>
          )}
        </div>

        <nav className={cn("flex-1 space-y-1 transition-all duration-300 overflow-y-auto", isCollapsed ? "px-1" : "px-2")}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isOpen = openMenuItems.includes(item.title);
            const hasChildren = item.children && item.children.length > 0;
            const active = item.href ? isActive(item.href) : hasChildren && isParentActive(item.children!);

            if (hasChildren && !isCollapsed) {
              return (
                <Collapsible key={item.title} open={isOpen} onOpenChange={() => toggleMenuItem(item.title)}>
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      className={cn(
                        'w-full justify-between hover:bg-primary/10 hover:text-orange-squash rounded-lg transition-all duration-200 hover:scale-[1.02]',
                        active && 'bg-primary/10 text-primary'
                      )}
                    >
                      <div className="flex items-center">
                        <Icon className="w-5 h-5 mr-3 transition-transform duration-200" />
                        <span className="font-medium">{item.title}</span>
                      </div>
                      <ChevronDown className={cn(
                        "w-4 h-4 transition-transform duration-300",
                        isOpen ? "rotate-0" : "-rotate-90"
                      )} />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="ml-4 mt-1 space-y-1 animate-accordion-down">
                    {item.children?.map((child) => {
                      const ChildIcon = child.icon;
                      return (
                        <Button
                          key={child.href}
                          variant="ghost"
                          className={cn(
                            'w-full justify-start hover:bg-primary/10 hover:text-orange-squash rounded-lg pl-6 transition-all duration-200 hover:translate-x-1',
                            isActive(child.href) && 'bg-primary/15 text-primary font-semibold'
                          )}
                          onClick={() => router.push(child.href)}
                        >
                          {ChildIcon && <ChildIcon className="w-4 h-4 mr-3" />}
                          <span>{child.title}</span>
                        </Button>
                      );
                    })}
                  </CollapsibleContent>
                </Collapsible>
              );
            }

            // Collapsed state with tooltip
            if (isCollapsed) {
              return (
                <Tooltip key={item.title}>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      className={cn(
                        'w-full justify-center hover:bg-primary/10 hover:text-orange-squash rounded-lg p-2 transition-all duration-200 hover:scale-110',
                        active && 'bg-primary/15 text-primary font-semibold'
                      )}
                      onClick={() => item.href && router.push(item.href)}
                    >
                      <Icon className="w-5 h-5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="animate-fade-in">
                    <p>{item.title}</p>
                  </TooltipContent>
                </Tooltip>
              );
            }

            return (
              <Button
                key={item.title}
                variant="ghost"
                className={cn(
                  'w-full justify-start hover:bg-primary/10 hover:text-orange-squash rounded-lg transition-all duration-200 hover:translate-x-1',
                  active && 'bg-primary/15 text-primary font-semibold'
                )}
                onClick={() => item.href && router.push(item.href)}
              >
                <Icon className="w-5 h-5 mr-3 transition-transform duration-200" />
                <span className="font-medium">{item.title}</span>
              </Button>
            );
          })}
        </nav>

        {/* Copyright Footer */}
        {!isCollapsed && (
          <div className="px-4 pt-4 border-t border-border/50 mt-2">
            <p className="text-xs text-muted-foreground text-center">
              Crafted by AE9XS
            </p>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}

export function Sidebar({ isAdmin = false }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { isCollapsed, toggleCollapse } = useSidebar();

  return (
    <>
      {/* Mobile Sidebar Trigger */}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden fixed left-4 top-20 z-40 bg-white shadow-md rounded-full transition-all duration-300 hover:scale-110 hover:shadow-lg"
          >
            <Menu className="w-5 h-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0 bg-white flex flex-col">
          <SheetHeader className="sr-only">
            <SheetTitle>{isAdmin ? 'Admin Menu' : 'Parent Menu'}</SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto">
            <SidebarContent isAdmin={isAdmin} />
          </div>
          <div className="px-4 py-4 border-t border-border/50">
            <p className="text-xs text-muted-foreground text-center">
              Crafted by AE9XS
            </p>
          </div>
        </SheetContent>
      </Sheet>

      {/* Desktop Sidebar */}
      <aside 
        className={cn(
          "hidden lg:block fixed left-0 top-16 bottom-0 bg-white/90 backdrop-blur-sm border-r border-leafy-green/20 z-30 transition-all duration-300 ease-in-out overflow-hidden shadow-lg",
          isCollapsed ? "w-16" : "w-64"
        )}
      >
        <SidebarContent isAdmin={isAdmin} isCollapsed={isCollapsed} onToggleCollapse={toggleCollapse} />
      </aside>
    </>
  );
}
