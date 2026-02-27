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
    LifeBuoy,
    Menu,
    CreditCard,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion";
import { usePathname, useRouter } from 'next/navigation'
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
import { SettingsModal } from "@/components/admin/SettingsModal";
import { NotificationManager } from '@/components/admin/NotificationManager';
import { logout } from "@/app/actions/auth-actions";
import { useToast } from "@/hooks/use-toast";

interface AdminUser {
    name: string;
    email: string;
    avatarUrl?: string;
    role: string;
    emailNotifications: boolean;
    systemNotifications: boolean;
}

interface AdminLayoutClientProps {
    children: React.ReactNode;
    user: AdminUser;
    pendingCount: number;
    assistanceCount: number;
    notificationsCount: number;
}

export function AdminLayoutClient({ children, user, pendingCount, assistanceCount, notificationsCount }: AdminLayoutClientProps) {
    const pathname = usePathname();
    const router = useRouter();
    const { toast } = useToast();
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [currentUser, setCurrentUser] = useState<AdminUser>(user);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Sync state if server prop changes (after router.refresh())
    useEffect(() => {
        setCurrentUser(user);
    }, [user]);

    const handleUserUpdate = (updates: Partial<AdminUser>) => {
        setCurrentUser(prev => ({ ...prev, ...updates }));
        router.refresh();
    };

    // Logout handler
    const handleLogoutClick = async () => {
        try {
            await logout();
            router.push('/login/admin');
            toast({ title: "Déconnexion", description: "Vous avez été déconnecté avec succès." });
        } catch (error) {
            toast({ title: "Erreur", description: "Impossible de se déconnecter.", variant: "destructive" });
        }
    };

    const getLinkClass = (path: string) => {
        return cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-200 group relative overflow-hidden",
            pathname === path
                ? "bg-white/20 text-white backdrop-blur-sm"
                : "text-white/70 hover:text-white hover:bg-white/10",
            isCollapsed && "justify-center px-2"
        );
    }

    const navItems = [
        { href: "/admin", icon: Home, label: "Tableau de bord" },
        { href: "/admin/adherents", icon: Users, label: "Adhérents" },
        { href: "/admin/demandes-en-attente", icon: FileCheck2, label: "Demandes", count: pendingCount },
        { href: "/admin/contributions", icon: CreditCard, label: "Contributions" },
        { href: "/admin/statistiques", icon: BarChart, label: "Statistiques" },
        { href: "/admin/historique", icon: History, label: "Historique" },
        { href: "/admin/assistance", icon: LifeBuoy, label: "Assistance", count: assistanceCount },
        { href: "/admin/notifications", icon: Bell, label: "Notifications", count: notificationsCount },
    ];

    return (
        <>
            <SettingsModal
                isOpen={isSettingsOpen}
                onOpenChange={setIsSettingsOpen}
                user={currentUser as any}
                onUserUpdated={handleUserUpdate}
            />
            <div className="min-h-screen w-full flex bg-background">
                {/* Desktop Sidebar */}
                <motion.aside
                    initial={false}
                    animate={{ width: isCollapsed ? 80 : 280 }}
                    transition={{ duration: 0.3, type: "spring", stiffness: 100, damping: 20 }}
                    className="hidden md:flex flex-col fixed inset-y-0 z-50 h-[100dvh]"
                >
                    <div className="flex flex-col h-full bg-transparent p-4 pb-4">
                        {/* Header with Burger */}
                        <div className="h-12 flex items-center mb-8 pl-2 relative z-50">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setIsCollapsed(!isCollapsed)}
                                className="hover:bg-muted/20"
                            >
                                <Menu className="h-6 w-6 text-foreground" />
                            </Button>
                        </div>

                        {/* Main Colored Container */}
                        <div className="flex-1 bg-[#020659] rounded-tr-[40px] relative flex flex-col pt-16 pb-6 transition-all duration-300">
                            {/* Overflowing Admin Profile */}
                            <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 z-10">
                                {isMounted ? (
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <button className="flex flex-col items-center group">
                                                <div className="rounded-full p-1 bg-background ring-4 ring-background transition-transform group-hover:scale-105">
                                                    <Avatar className={cn("border-2 border-[#020659]", isCollapsed ? "h-12 w-12" : "h-20 w-20 transition-all duration-300")}>
                                                        <AvatarImage src={currentUser.avatarUrl} className="object-cover" />
                                                        <AvatarFallback className="bg-[#020659] text-white">
                                                            {currentUser.name.charAt(0)}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                </div>
                                            </button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="start" className="w-56 ml-12">
                                            <DropdownMenuLabel>Mon Compte</DropdownMenuLabel>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem onSelect={() => setIsSettingsOpen(true)}>
                                                <Settings className="mr-2 h-4 w-4" />
                                                Paramètres
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={handleLogoutClick} className="text-red-600">
                                                <LogOut className="mr-2 h-4 w-4" />
                                                Déconnexion
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                ) : (
                                    /* Static placeholder during hydration to prevent ID mismatch */
                                    <div className="rounded-full p-1 bg-background ring-4 ring-background">
                                        <Avatar className={cn("border-2 border-[#020659]", isCollapsed ? "h-12 w-12" : "h-20 w-20")}>
                                            <AvatarFallback className="bg-[#020659] text-white">
                                                {currentUser.name.charAt(0)}
                                            </AvatarFallback>
                                        </Avatar>
                                    </div>
                                )}
                            </div>

                            {/* Admin Name & Role */}
                            {!isCollapsed && (
                                <div className="text-center mb-8 px-4 animate-in fade-in duration-300">
                                    <h3 className="text-white font-bold text-lg truncate leading-tight">{currentUser.name}</h3>
                                    <p className="text-white/60 text-xs mt-1 truncate capitalize">{currentUser.role.replace('_', ' ')}</p>
                                </div>
                            )}

                            {/* Separator line if needed */}
                            <div className="mx-6 border-b border-white/10 mb-6" />

                            {/* Navigation */}
                            <nav className="flex-1 px-4 space-y-1 overflow-y-auto no-scrollbar">
                                {navItems.map((item) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={getLinkClass(item.href)}
                                        title={isCollapsed ? item.label : undefined}
                                    >
                                        <item.icon className="h-5 w-5 shrink-0" />
                                        {!isCollapsed && (
                                            <span className="truncate flex-1">{item.label}</span>
                                        )}
                                        {/* Notifications Badge */}
                                        {item.count !== undefined && item.count > 0 && (
                                            isCollapsed ? (
                                                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#E63030]" />
                                            ) : (
                                                <Badge className="ml-2 bg-[#E63030] text-white h-5 px-1.5 min-w-[1.25rem] justify-center">
                                                    {item.count}
                                                </Badge>
                                            )
                                        )}
                                    </Link>
                                ))}
                            </nav>

                            {/* Bottom Logo */}
                            <div className={cn("mt-auto pl-6 pr-0 pt-6 pb-4 flex items-center transition-all duration-300", isCollapsed ? "justify-center pr-2" : "justify-start")}>
                                <div className={cn(
                                    "flex items-center bg-white transition-all duration-300 overflow-hidden",
                                    isCollapsed
                                        ? "p-2 rounded-xl justify-center w-12 h-12" // Collapsed: simple square/circle
                                        : "py-3 pl-4 pr-6 rounded-l-full rounded-r-none w-full gap-3 translate-x-0" // Expanded: Tab effect
                                )}>
                                    <Image src="/logo.png" alt="Logo" width={32} height={32} className="object-contain shrink-0" />

                                    {!isCollapsed && (
                                        <div className="flex items-baseline text-[#020659] animate-in fade-in slide-in-from-left-2 duration-300 gap-1.5 whitespace-nowrap">
                                            <span className="font-bold text-sm leading-none tracking-wide">Graines</span>
                                            <span className="font-bold text-sm leading-none tracking-wide">d'Avenir</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.aside>

                {/* Mobile Sidebar & Main Content */}
                <div className={cn("flex flex-col flex-1 transition-all duration-300", isCollapsed ? "md:pl-[80px]" : "md:pl-[280px]")}>
                    <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 md:hidden">
                        {isMounted && (
                            <>
                                <Sheet>
                                    <SheetTrigger asChild>
                                        <Button variant="outline" size="icon"><Menu className="h-5 w-5" /></Button>
                                    </SheetTrigger>
                                    <SheetContent side="left" className="w-72 p-0 bg-[#020659] border-r-0 text-white">
                                        <div className="p-6 flex flex-col h-full">
                                            <div className="flex items-center gap-3 mb-8">
                                                <Avatar className="h-12 w-12 border-2 border-white/20">
                                                    <AvatarImage src={currentUser.avatarUrl} />
                                                    <AvatarFallback className="bg-white/10 text-white">{currentUser.name.charAt(0)}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-bold">{currentUser.name}</p>
                                                    <p className="text-xs text-white/60">{currentUser.email}</p>
                                                </div>
                                            </div>
                                            <nav className="space-y-2">
                                                {navItems.map((item) => (
                                                    <Link
                                                        key={item.href}
                                                        href={item.href}
                                                        className={cn(
                                                            "flex items-center gap-3 rounded-lg px-3 py-3 transition-colors",
                                                            pathname === item.href
                                                                ? "bg-white/20 text-white"
                                                                : "text-white/70 hover:text-white hover:bg-white/10"
                                                        )}
                                                    >
                                                        <item.icon className="h-5 w-5" />
                                                        <span>{item.label}</span>
                                                    </Link>
                                                ))}
                                            </nav>
                                            <div className="mt-auto pt-6 border-t border-white/10">
                                                <button onClick={handleLogoutClick} className="flex items-center gap-3 text-red-400 hover:text-red-300 w-full px-3 py-2">
                                                    <LogOut className="h-5 w-5" />
                                                    <span>Déconnexion</span>
                                                </button>
                                            </div>
                                        </div>
                                    </SheetContent>
                                </Sheet>
                                <div className="flex-1 flex justify-end">
                                    <NotificationManager />
                                </div>
                            </>
                        )}
                    </header>
                    <main className="p-4 lg:p-10 min-h-screen bg-gradient-to-br from-background via-background to-secondary/20">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={pathname}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                                className="w-full"
                            >
                                {children}
                            </motion.div>
                        </AnimatePresence>
                    </main>
                </div>
            </div>
        </>
    );
}
