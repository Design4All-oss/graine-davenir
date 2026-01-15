"use client";

import Link from "next/link"
import Image from "next/image"
import {
  Bell,
  Home,
  Users,
  LogOut,
  Settings,
  FileCheck2,
  BarChart,
  History,
  Check,
  LifeBuoy,
  Menu,
  Bug,
} from "lucide-react"
import { usePathname } from 'next/navigation'
import { cn } from "@/lib/utils"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import React, { useState, useEffect } from "react";
import { SettingsModal } from "./components/settings-modal";
import { getAvatarUrl } from '@/lib/storage-utils';
import { NotificationManager } from '@/components/admin/NotificationManager';
import { useEnvironment } from '@/components/ui/client-only';
import { supabase } from '@/supabase/config';
import { useRouter } from 'next/navigation';


const getLinkClass = (pathname: string, path: string) => {
    return cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-[#0D2332]",
        pathname === path ? "bg-muted text-[#020659]" : "text-[#0D2332]"
    );
}

interface AdminUser {
    adminId?: string;
    name: string;
    email: string;
    profile_photo_url: string | null;
    role: string;
}

const defaultUser: AdminUser = {
    adminId: undefined,
    name: "Admin Principal",
    email: "admin@example.com",
    profile_photo_url: null,
    role: "superadmin"
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [pendingCount, setPendingCount] = useState(0);
  const [assistanceCount, setAssistanceCount] = useState(0);
  const [user, setUser] = useState<AdminUser>(defaultUser);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const environment = useEnvironment();

  // Apply theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (savedTheme === 'light') {
      document.documentElement.classList.remove('dark');
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      router.push('/admin/login');
    } catch (error) {
      console.error('Error logging out:', error);
      router.push('/admin/login');
    }
  };

  // Fetch pending submissions count
  useEffect(() => {
    const fetchPendingCount = async () => {
      try {
        const response = await fetch('/api/admin/submissions?status=pending&limit=1000');
        if (response.ok) {
          const data = await response.json();
          setPendingCount(data.submissions?.length || 0);
        }
      } catch (error) {
        console.error('Error fetching pending count:', error);
      }
    };

    fetchPendingCount();
    // Refresh count every 30 seconds
    const interval = setInterval(fetchPendingCount, 30000);
    return () => clearInterval(interval);
  }, []);

  // Fetch assistance tickets count
  useEffect(() => {
    const fetchAssistanceCount = async () => {
      try {
        const response = await fetch('/api/admin/assistance');
        if (response.ok) {
          const data = await response.json();
          // Compter uniquement les tickets avec le statut 'ouvert'
          const openTickets = data.tickets?.filter((ticket: any) => ticket.status === 'ouvert').length || 0;
          setAssistanceCount(openTickets);
        }
      } catch (error) {
        console.error('Error fetching assistance count:', error);
      }
    };

    fetchAssistanceCount();
    // Refresh count every 30 seconds
    const interval = setInterval(fetchAssistanceCount, 30000);
    return () => clearInterval(interval);
  }, []);

  // Fetch admin profile
  useEffect(() => {
    const fetchAdminProfile = async () => {
      try {
        const response = await fetch('/api/admin/profile');
        if (response.ok) {
          const data = await response.json();
          setUser({
            adminId: data.profile.adminId,
            name: data.profile.name,
            email: data.profile.email,
            profile_photo_url: data.profile.avatar, // Use the avatar field from API response
            role: data.profile.role
          });
          // Load avatar URL
          const url = await getAvatarUrl(data.profile.avatar, data.profile.email);
          setAvatarUrl(url);
        }
      } catch (error) {
        console.error('Error fetching admin profile:', error);
      }
    };

    fetchAdminProfile();
  }, []);


  if (pathname === '/admin/login') {
    return <>{children}</>
  }

  const navLinks = (
    <>
      <Link
        href="/admin"
        className={getLinkClass(pathname, "/admin")}
      >
        <Home className="h-4 w-4" />
        Tableau de bord
      </Link>
      <Link
        href="/admin/adherents"
        className={getLinkClass(pathname, "/admin/adherents")}
      >
        <Users className="h-4 w-4" />
        Adhérents{" "}
      </Link>
       <Link
        href="/admin/demandes-en-attente"
        className={getLinkClass(pathname, "/admin/demandes-en-attente")}
      >
        <FileCheck2 className="h-4 w-4" />
        Demandes en attente
        {pendingCount > 0 && (
          <Badge className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: '#E63030', color: 'white' }}>
            {pendingCount}
          </Badge>
        )}
      </Link>
      <Link
        href="/admin/statistiques"
        className={getLinkClass(pathname, "/admin/statistiques")}
      >
        <BarChart className="h-4 w-4" />
        Statistiques
      </Link>
      <Link
        href="/admin/historique"
        className={getLinkClass(pathname, "/admin/historique")}
      >
        <History className="h-4 w-4" />
        Historique
      </Link>
       <Link
        href="/admin/assistance"
        className={getLinkClass(pathname, "/admin/assistance")}
      >
        <LifeBuoy className="h-4 w-4" />
        Assistance
        {assistanceCount > 0 && (
          <Badge className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: '#E63030', color: 'white' }}>
            {assistanceCount}
          </Badge>
        )}
      </Link>
      <Link
        href="/admin/notifications"
        className={getLinkClass(pathname, "/admin/notifications")}
      >
        <Bell className="h-4 w-4" />
        Notifications
      </Link>
    </>
  );

  const notificationsMenu = <NotificationManager />;

  return (
    <>
    <SettingsModal 
      isOpen={isSettingsOpen} 
      onOpenChange={setIsSettingsOpen} 
      user={user} 
    />
    <div className="min-h-screen w-full">
      <div className="hidden md:flex md:w-56 lg:w-72 flex-col fixed inset-y-0 z-50 border-r bg-muted/40">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link href="/" className="flex items-center gap-1 font-semibold">
              <Image src="/logo.png" alt="Graines d'Avenir Logo" width={32} height={32} />
              <span className="">Graines d'Avenir</span>
            </Link>
            <div className="ml-auto">
              {notificationsMenu}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
              {navLinks}
            </nav>
          </div>
          <div className="mt-auto p-4 border-t">
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="w-full justify-start gap-2 px-2 text-left h-auto">
                    <Avatar className="h-9 w-9">
                        <AvatarImage src={avatarUrl} alt={user.name} />
                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{user.name}</span>
                      <span className="text-xs text-muted-foreground">{user.email}</span>
                    </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="mb-2 w-56">
                <DropdownMenuLabel>Mon Compte</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => setIsSettingsOpen(true)}>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Paramètres</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="flex items-center w-full cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Déconnexion</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
      <div className="flex flex-col md:pl-56 lg:pl-72">
        <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6 md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="shrink-0"
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col p-0">
              <SheetHeader className="border-b p-4">
                <SheetTitle className="sr-only">Menu de navigation</SheetTitle>
                 <Link
                  href="#"
                  className="flex items-center gap-1 text-lg font-semibold"
                >
                  <Image src="/logo.png" alt="Graines d'Avenir Logo" width={32} height={32} />
                  <span className="">Graines d'Avenir</span>
                </Link>
              </SheetHeader>
              <nav className="grid gap-2 text-base font-medium p-4">
                {navLinks}
              </nav>
            </SheetContent>
          </Sheet>

           <div className="w-full flex-1 flex items-center justify-end gap-2">
              {notificationsMenu}
              <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full">
                  <Avatar className="h-8 w-8">
                      <AvatarImage src={avatarUrl} alt={user.name} />
                      <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span className="sr-only">Toggle user menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Mon Compte</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => setIsSettingsOpen(true)}>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Paramètres</span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Déconnexion</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
           </div>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          {children}
        </main>
      </div>
    </div>
    </>
  );
}