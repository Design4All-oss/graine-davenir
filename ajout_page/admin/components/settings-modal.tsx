
"use client";

import { useState, useRef, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getAvatarUrl } from '@/lib/storage-utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle, Trash2, User, Lock, Palette, Bell, Users, Upload, Camera } from "lucide-react";

interface SettingsModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  user: {
    adminId?: string;
    name: string;
    email: string;
    profile_photo_url: string | null;
    role: string;
  };
}

const profileFormSchema = z.object({
  name: z.string().min(2, { message: "Le nom est requis." }),
  email: z.string().email({ message: "Email invalide." }),
});

const passwordFormSchema = z.object({
    currentPassword: z.string().min(1, { message: "Mot de passe actuel requis." }),
    newPassword: z.string()
        .min(12, { message: "Le nouveau mot de passe doit contenir au moins 12 caractères." })
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
            message: "Le mot de passe doit contenir au moins une majuscule, une minuscule, un chiffre et un caractère spécial."
        }),
    confirmPassword: z.string()
}).refine(data => data.newPassword === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
});

const addAdminFormSchema = z.object({
    name: z.string().min(2, { message: "Le nom est requis." }),
    email: z.string().email({ message: "Email invalide." }),
    role: z.enum(["admin", "member"]),
});


const initialAdmins = [
    { id: "1", name: "Admin Principal", email: "admin@example.com", role: "superadmin", avatar: "https://i.pravatar.cc/150?u=a042581f4e29026704d" },
    { id: "2", name: "Modérateur", email: "moderateur@example.com", role: "admin", avatar: "https://i.pravatar.cc/150?u=a042581f4e29026704e" },
]

export function SettingsModal({
  isOpen,
  onOpenChange,
  user,
}: SettingsModalProps) {
  const { toast } = useToast();
  const [admins, setAdmins] = useState(initialAdmins);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(user.profile_photo_url);
  const [adminAvatarUrls, setAdminAvatarUrls] = useState<Record<string, string>>({});
  const [isUploading, setIsUploading] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check theme on mount (client-side only)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme');
      if (savedTheme === 'dark') {
        setIsDarkTheme(true);
      } else if (savedTheme === 'light') {
        setIsDarkTheme(false);
      } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        setIsDarkTheme(true);
      }
    }
  }, []);

  // Load admin avatar URLs
  useEffect(() => {
    const loadAvatarUrls = async () => {
      const urls: Record<string, string> = {};
      for (const admin of initialAdmins) {
        if (admin.avatar) {
          try {
            const url = await getAvatarUrl(admin.avatar, admin.email);
            if (url) {
              urls[admin.id] = url;
            }
          } catch (error) {
            console.error(`Error loading avatar for ${admin.email}:`, error);
          }
        }
      }
      setAdminAvatarUrls(urls);
    };

    loadAvatarUrls();
  }, []);

  const profileForm = useForm<z.infer<typeof profileFormSchema>>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { name: user.name, email: user.email },
  });

  const passwordForm = useForm<z.infer<typeof passwordFormSchema>>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  
  const addAdminForm = useForm<z.infer<typeof addAdminFormSchema>>({
    resolver: zodResolver(addAdminFormSchema),
    defaultValues: { name: "", email: "", role: "admin" },
  });

  function onProfileSubmit(values: z.infer<typeof profileFormSchema>) {
    console.log(values);
    toast({ title: "Profil mis à jour", description: "Vos informations ont été enregistrées." });
  }

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Preview the image
    const reader = new FileReader();
    reader.onload = (e) => {
      setAvatarPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Upload the file
    uploadAvatar(file);
  }

  async function uploadAvatar(file: File) {
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('name', user.name);
      formData.append('email', user.email);
      formData.append('avatar', file);

      const response = await fetch('/api/admin/profile/update', {
        method: 'PUT',
        body: formData,
      });

      const responseData = await response.json();
      
      if (!response.ok) {
        throw new Error(responseData.error || 'Erreur lors du téléchargement');
      }

      toast({ title: "Avatar mis à jour", description: "Votre photo de profil a été enregistrée." });
      
      // Update the avatar preview with the new URL
      if (responseData.profile?.avatar) {
        setAvatarPreview(responseData.profile.avatar);
      }
      
      // Update the user context if needed
      // This would require passing a setter function from the parent component
    } catch (error: any) {
      console.error('Upload error:', error);
      toast({ 
        title: "Erreur", 
        description: error.message || "Impossible de mettre à jour l'avatar.", 
        variant: "destructive" 
      });
    } finally {
      setIsUploading(false);
    }
  }

  function onPasswordSubmit(values: z.infer<typeof passwordFormSchema>) {
    // In a real application, validate current password and update with new one
    // This should be done via a secure API endpoint
    fetch('/api/auth/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + getCsrfToken(), // CSRF protection
      },
      body: JSON.stringify({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      }),
    })
    .then(response => {
      if (response.ok) {
        toast({ title: "Mot de passe modifié", description: "Votre mot de passe a été changé avec succès." });
        passwordForm.reset();
      } else {
        toast({ title: "Erreur", description: "Impossible de changer le mot de passe.", variant: "destructive" });
      }
    })
    .catch(() => {
      toast({ title: "Erreur", description: "Une erreur s'est produite.", variant: "destructive" });
    });
  }

  // CSRF token helper (should be implemented in your auth system)
  function getCsrfToken() {
    // In a real app, get this from your session or meta tag
    return document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
  }

  function onAddAdminSubmit(values: z.infer<typeof addAdminFormSchema>) {
    console.log(values);
    const newAdmin = {
        id: (admins.length + 1).toString(),
        ...values,
        avatar: `https://i.pravatar.cc/150?u=${values.email}`
    };
    setAdmins([...admins, newAdmin]);
    toast({ title: "Administrateur ajouté", description: `${values.name} a été ajouté avec le rôle ${values.role}.` });
    addAdminForm.reset();
  }

  function deleteAdmin(id: string) {
    setAdmins(admins.filter(admin => admin.id !== id));
    toast({ title: "Administrateur supprimé", variant: "destructive" });
  }

  function toggleTheme(checked: boolean) {
    setIsDarkTheme(checked);
    if (typeof window !== 'undefined') {
      if (checked) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
      }
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="w-[90vw] sm:max-w-4xl max-h-[90vh] flex flex-col p-0 rounded-lg">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle>Paramètres</DialogTitle>
          <DialogDescription>
            Gérez les paramètres de votre compte et de l'application.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="profile" className="flex flex-col sm:flex-row flex-1 overflow-hidden">
          <TabsList className="flex-col justify-start p-6 border-b sm:border-r sm:border-b-0 h-auto hidden sm:flex">
            <TabsTrigger value="profile" className="w-full justify-start gap-2">
                <User className="h-4 w-4"/>
                <span className="hidden sm:inline">Profil</span>
            </TabsTrigger>
            <TabsTrigger value="appearance" className="w-full justify-start gap-2">
                <Palette className="h-4 w-4"/>
                <span className="hidden sm:inline">Apparence</span>
            </TabsTrigger>
            <TabsTrigger value="notifications" className="w-full justify-start gap-2">
                <Bell className="h-4 w-4"/>
                <span className="hidden sm:inline">Notifications</span>
            </TabsTrigger>
            {user.role === 'superadmin' && 
            <TabsTrigger value="admins" className="w-full justify-start gap-2">
                <Users className="h-4 w-4"/>
                <span className="hidden sm:inline">Gestion Admins</span>
            </TabsTrigger>
            }
          </TabsList>
          
          <div className="flex-1 overflow-y-auto p-6">
          <TabsList className="sm:hidden w-full overflow-x-auto justify-start h-auto mb-6">
            <TabsTrigger value="profile">Profil</TabsTrigger>
            <TabsTrigger value="appearance">Apparence</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            {user.role === 'superadmin' && <TabsTrigger value="admins">Admins</TabsTrigger>}
          </TabsList>
          {/* Profil Tab */}
          <TabsContent value="profile" className="space-y-8 mt-0">
            <div className="space-y-4">
                <h3 className="text-lg font-medium">Informations du Profil</h3>
                <div className="flex flex-col items-center gap-4 mb-6">
                  <div className="relative">
                    <Avatar className="h-24 w-24">
                      <AvatarImage src={avatarPreview || undefined} alt={user.name} />
                      <AvatarFallback className="text-2xl">{user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <Button 
                      type="button"
                      variant="secondary" 
                      size="icon" 
                      className="absolute bottom-0 right-0 rounded-full h-8 w-8"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                    >
                      <Camera className="h-4 w-4" />
                    </Button>
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleAvatarChange}
                  />
                  {isUploading && (
                    <p className="text-sm text-muted-foreground">Téléchargement en cours...</p>
                  )}
                </div>
                 <Form {...profileForm}>
                    <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
                    <FormField control={profileForm.control} name="name" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Nom</FormLabel>
                            <FormControl><Input {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )}/>
                     <FormField control={profileForm.control} name="email" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl><Input type="email" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )}/>
                    <Button type="submit">Enregistrer les modifications</Button>
                    </form>
                </Form>
            </div>
             <div className="space-y-4">
                <h3 className="text-lg font-medium">Changer le mot de passe</h3>
                 <Form {...passwordForm}>
                    <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
                     <FormField control={passwordForm.control} name="currentPassword" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Mot de passe actuel</FormLabel>
                            <FormControl><Input type="password" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )}/>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField control={passwordForm.control} name="newPassword" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nouveau mot de passe</FormLabel>
                                <FormControl><Input type="password" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}/>
                        <FormField control={passwordForm.control} name="confirmPassword" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Confirmer le mot de passe</FormLabel>
                                <FormControl><Input type="password" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}/>
                    </div>
                    <Button type="submit">Changer le mot de passe</Button>
                    </form>
                </Form>
            </div>
          </TabsContent>
          
          {/* Appearance Tab */}
          <TabsContent value="appearance" className="space-y-6 mt-0">
             <div className="space-y-4">
                <h3 className="text-lg font-medium">Thème</h3>
                <div className="flex items-center justify-between rounded-lg border p-4">
                    <p className="text-sm font-medium">Thème Sombre</p>
                    <Switch
                        checked={isDarkTheme}
                        onCheckedChange={toggleTheme}
                    />
                </div>
                <p className="text-xs text-muted-foreground">
                    Basculez entre le thème clair et le thème sombre.
                </p>
            </div>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-6 mt-0">
             <div className="space-y-4">
                <h3 className="text-lg font-medium">Notifications par Email</h3>
                <div className="flex items-center justify-between rounded-lg border p-4">
                    <div>
                        <p className="text-sm font-medium">Nouvelles demandes</p>
                        <p className="text-xs text-muted-foreground">
                            Recevoir un email pour chaque nouvelle demande d'adhésion.
                        </p>
                    </div>
                    <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between rounded-lg border p-4">
                     <div>
                        <p className="text-sm font-medium">Messages de support</p>
                        <p className="text-xs text-muted-foreground">
                            Recevoir un email pour chaque nouveau ticket de support.
                        </p>
                    </div>
                    <Switch />
                </div>
                 <div className="flex items-center justify-between rounded-lg border p-4">
                     <div>
                        <p className="text-sm font-medium">Résumé hebdomadaire</p>
                        <p className="text-xs text-muted-foreground">
                            Recevoir un résumé des activités de la semaine.
                        </p>
                    </div>
                    <Switch />
                </div>
            </div>
          </TabsContent>

          {/* Admins Tab */}
          {user.role === 'superadmin' && (
             <TabsContent value="admins" className="space-y-8 mt-0">
                <div className="space-y-4">
                    <h3 className="text-lg font-medium">Liste des Administrateurs</h3>
                    <div className="space-y-2">
                        {admins.map(admin => (
                            <div key={admin.id} className="flex items-center justify-between rounded-lg border p-3">
                               <div className="flex items-center gap-3">
                                <Avatar className="h-9 w-9">
                                    <AvatarImage src={adminAvatarUrls[admin.id] || admin.avatar} alt={admin.name} />
                                    <AvatarFallback>{admin.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="text-sm font-medium">{admin.name}</p>
                                    <p className="text-xs text-muted-foreground">{admin.email} - <span className="capitalize font-semibold">{admin.role}</span></p>
                                </div>
                               </div>
                                {admin.role !== 'superadmin' && (
                                <Button variant="ghost" size="icon" onClick={() => deleteAdmin(admin.id)}>
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
                <div className="space-y-4">
                    <h3 className="text-lg font-medium">Ajouter un administrateur</h3>
                    <Form {...addAdminForm}>
                        <form onSubmit={addAdminForm.handleSubmit(onAddAdminSubmit)} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField control={addAdminForm.control} name="name" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Nom</FormLabel>
                                        <FormControl><Input placeholder="Nom complet" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                 <FormField control={addAdminForm.control} name="email" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Email</FormLabel>
                                        <FormControl><Input type="email" placeholder="adresse@email.com" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            </div>
                             <FormField control={addAdminForm.control} name="role" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Rôle</FormLabel>
                                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Sélectionner un rôle" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="admin">Administrateur</SelectItem>
                                            <SelectItem value="member">Membre</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <Button type="submit"><PlusCircle className="mr-2 h-4 w-4" />Ajouter l'administrateur</Button>
                        </form>
                    </Form>
                </div>
             </TabsContent>
          )}
          </div>

        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
