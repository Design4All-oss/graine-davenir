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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle, Trash2, User, Lock, Palette, Bell, Users, Camera, Edit2, Check, X, Loader2 } from "lucide-react";
import { updateProfile, updatePassword, updateNotificationSettings } from "@/app/actions/settings-actions";
import { createAdmin, getAdmins, deleteAdmin } from "@/app/actions/auth-actions";
import { updateAdminEmail, updateAdminProfile } from "@/app/actions/update-admin-actions";

interface SettingsModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  user: {
    adminId?: string;
    name: string;
    email: string;
    avatarUrl?: string; // Corrigé pour correspondre à AdminLayoutClient
    role: string;
    emailNotifications: boolean;
    systemNotifications: boolean;
  };
  onUserUpdated?: (updates: Partial<SettingsModalProps['user']>) => void;
}

const profileFormSchema = z.object({
  name: z.string().min(2, { message: "Le nom est requis." }),
  email: z.string().email({ message: "Email invalide." }),
});

const passwordFormSchema = z.object({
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
  email: z.string().email({ message: "Email invalide." }),
  password: z.string().min(12, { message: "Mot de passe trop court." }),
  role: z.enum(["admin", "moderator", "secretary", "super_admin"]),
});

export function SettingsModal({
  isOpen,
  onOpenChange,
  user,
  onUserUpdated,
}: SettingsModalProps) {
  const { toast } = useToast();
  const [avatarPreview, setAvatarPreview] = useState<string | null>(user.avatarUrl || null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const [prefEmail, setPrefEmail] = useState(user.emailNotifications);
  const [prefSystem, setPrefSystem] = useState(user.systemNotifications);
  const [isUpdatingPrefs, setIsUpdatingPrefs] = useState(false);
  const [adminList, setAdminList] = useState<any[]>([]);
  const [isLoadingAdmins, setIsLoadingAdmins] = useState(false);
  const [editingAdminId, setEditingAdminId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ email: "", full_name: "", role: "" });
  const [isSubmittingProfile, setIsSubmittingProfile] = useState(false);
  const [isSubmittingPassword, setIsSubmittingPassword] = useState(false);
  const [isSubmittingAdmin, setIsSubmittingAdmin] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check theme on mount (client-side only)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("theme");
      if (savedTheme === "dark") {
        setIsDarkTheme(true);
      } else if (savedTheme === "light") {
        setIsDarkTheme(false);
      } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        setIsDarkTheme(true);
      }
    }
  }, []);

  const fetchAdmins = async () => {
    setIsLoadingAdmins(true);
    const list = await getAdmins();
    setAdminList(list);
    setIsLoadingAdmins(false);
  };

  useEffect(() => {
    if (isOpen && user.role === 'super_admin') {
      fetchAdmins();
    }
  }, [isOpen, user.role]);

  const profileForm = useForm<z.infer<typeof profileFormSchema>>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { name: user.name, email: user.email },
  });

  const passwordForm = useForm<z.infer<typeof passwordFormSchema>>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  const addAdminForm = useForm<z.infer<typeof addAdminFormSchema>>({
    resolver: zodResolver(addAdminFormSchema),
    defaultValues: { email: "", password: "", role: "moderator" },
  });

  async function onProfileSubmit(values: z.infer<typeof profileFormSchema>) {
    setIsSubmittingProfile(true);
    // If super-admin is changing their email, use Admin API
    if (user.role === 'super_admin' && values.email !== user.email && user.adminId) {
      const emailResult = await updateAdminEmail(user.adminId, values.email);
      if (emailResult.error) {
        toast({ title: "Erreur", description: emailResult.error, variant: "destructive" });
        setIsSubmittingProfile(false);
        return;
      }
    }

    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("email", values.email);

    const result = await updateProfile(formData);
    if (result.error) {
      toast({ title: "Erreur", description: result.error, variant: "destructive" });
    } else {
      toast({ title: "Profil mis à jour", description: "Vos informations ont été enregistrées." });
      if (onUserUpdated) {
        onUserUpdated({ name: values.name, email: values.email });
      }
    }
    setIsSubmittingProfile(false);
  }

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("avatar", file);
    formData.append("email", user.email);
    formData.append("name", user.name);

    const result = await updateProfile(formData);
    if (result.error) {
      toast({ title: "Erreur", description: result.error, variant: "destructive" });
    } else {
      // Preview locally
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setAvatarPreview(result);
        if (onUserUpdated) {
          onUserUpdated({ avatarUrl: result });
        }
      };
      reader.readAsDataURL(file);
      toast({ title: "Photo mise à jour", description: "Votre photo de profil a été enregistrée." });
    }
    setIsUploading(false);
  }

  async function onPasswordSubmit(values: z.infer<typeof passwordFormSchema>) {
    setIsSubmittingPassword(true);
    const formData = new FormData();
    formData.append("newPassword", values.newPassword);
    formData.append("confirmPassword", values.confirmPassword);

    const result = await updatePassword(formData);
    if (result.error) {
      toast({ title: "Erreur", description: result.error, variant: "destructive" });
    } else {
      toast({ title: "Succès", description: "Mot de passe modifié avec succès." });
      passwordForm.reset();
    }
    setIsSubmittingPassword(false);
  }

  async function onAddAdminSubmit(values: z.infer<typeof addAdminFormSchema>) {
    setIsSubmittingAdmin(true);
    const formData = new FormData();
    formData.append("email", values.email);
    formData.append("password", values.password);
    formData.append("role", values.role);

    const result = await createAdmin(formData);
    if (result.error) {
      toast({ title: "Erreur", description: result.error, variant: "destructive" });
    } else {
      toast({ title: "Administrateur ajouté", description: `${values.email} a été créé.` });
      addAdminForm.reset();
      fetchAdmins(); // Refresh list
    }
    setIsSubmittingAdmin(false);
  }

  async function handleDeleteAdmin(adminId: string, email: string) {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer le compte de ${email} ?`)) return;

    const result = await deleteAdmin(adminId);
    if (result.error) {
      toast({ title: "Erreur", description: result.error, variant: "destructive" });
    } else {
      toast({ title: "Succès", description: "Administrateur supprimé." });
      fetchAdmins();
    }
  }

  function startEditingAdmin(admin: any) {
    setEditingAdminId(admin.id);
    setEditForm({
      email: admin.email,
      full_name: admin.full_name || "",
      role: admin.role
    });
  }

  function cancelEditingAdmin() {
    setEditingAdminId(null);
    setEditForm({ email: "", full_name: "", role: "" });
  }

  async function saveAdminEdit(adminId: string) {
    setIsSavingEdit(true);
    const admin = adminList.find(a => a.id === adminId);
    if (!admin) {
      setIsSavingEdit(false);
      return;
    }

    // Check if email changed
    if (editForm.email !== admin.email) {
      const emailResult = await updateAdminEmail(adminId, editForm.email);
      if (emailResult.error) {
        toast({ title: "Erreur", description: emailResult.error, variant: "destructive" });
        setIsSavingEdit(false);
        return;
      }
    }

    // Check if name or role changed
    const profileChanges: any = {};
    if (editForm.full_name !== (admin.full_name || "")) {
      profileChanges.full_name = editForm.full_name;
    }
    if (editForm.role !== admin.role) {
      profileChanges.role = editForm.role;
    }

    if (Object.keys(profileChanges).length > 0) {
      const profileResult = await updateAdminProfile(adminId, profileChanges);
      if (profileResult.error) {
        toast({ title: "Erreur", description: profileResult.error, variant: "destructive" });
        setIsSavingEdit(false);
        return;
      }
    }

    toast({ title: "Succès", description: "Administrateur modifié." });
    setEditingAdminId(null);
    setIsSavingEdit(false);
    fetchAdmins();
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

  async function handleNotificationPrefChange(type: 'email' | 'system', checked: boolean) {
    if (type === 'email') setPrefEmail(checked);
    else setPrefSystem(checked);

    setIsUpdatingPrefs(true);
    const formData = new FormData();
    formData.append("emailNotifications", type === 'email' ? checked.toString() : prefEmail.toString());
    formData.append("systemNotifications", type === 'system' ? checked.toString() : prefSystem.toString());

    const result = await updateNotificationSettings(formData);
    if (result.error) {
      toast({ title: "Erreur", description: "Impossible de mettre à jour les préférences.", variant: "destructive" });
      // Revert UI on error
      if (type === 'email') setPrefEmail(!checked);
      else setPrefSystem(!checked);
    }
    setIsUpdatingPrefs(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="w-[90vw] sm:max-w-4xl max-h-[90vh] flex flex-col p-0 rounded-lg">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle>Paramètres</DialogTitle>
          <DialogDescription>
            Gérez les paramètres de votre compte et de l'association.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="profile" className="flex flex-col sm:flex-row flex-1 overflow-hidden">
          <TabsList className="flex-col justify-start p-6 border-b sm:border-r sm:border-b-0 h-auto hidden sm:flex">
            <TabsTrigger value="profile" className="w-full justify-start gap-2">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Profil</span>
            </TabsTrigger>
            <TabsTrigger value="appearance" className="w-full justify-start gap-2">
              <Palette className="h-4 w-4" />
              <span className="hidden sm:inline">Apparence</span>
            </TabsTrigger>
            <TabsTrigger value="notifications" className="w-full justify-start gap-2">
              <Bell className="h-4 w-4" />
              <span className="hidden sm:inline">Notifications</span>
            </TabsTrigger>
            {user.role === 'super_admin' &&
              <TabsTrigger value="admins" className="w-full justify-start gap-2">
                <Users className="h-4 w-4" />
                <span className="hidden sm:inline">Gestion Admins</span>
              </TabsTrigger>
            }
          </TabsList>

          <div className="flex-1 overflow-y-auto p-6">
            <TabsList className="sm:hidden w-full overflow-x-auto justify-start h-auto mb-6">
              <TabsTrigger value="profile">Profil</TabsTrigger>
              <TabsTrigger value="appearance">Apparence</TabsTrigger>
              <TabsTrigger value="notifications">Notifications</TabsTrigger>
              {user.role === 'super_admin' && <TabsTrigger value="admins">Admins</TabsTrigger>}
            </TabsList>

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
                </div>
                <Form {...profileForm}>
                  <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
                    <FormField control={profileForm.control} name="name" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nom</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="p-4 border rounded-md bg-muted/50">
                      <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Email</p>
                      <p className="text-sm font-medium">{user.email}</p>
                      <p className="text-xs text-muted-foreground mt-2 italic">L'email ne peut être changé que par un super-administrateur.</p>
                    </div>
                    <Button type="submit" disabled={isSubmittingProfile}>
                      {isSubmittingProfile && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Enregistrer les modifications
                    </Button>
                  </form>
                </Form>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Sécurité</h3>
                <Form {...passwordForm}>
                  <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField control={passwordForm.control} name="newPassword" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nouveau mot de passe</FormLabel>
                          <FormControl><Input type="password" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={passwordForm.control} name="confirmPassword" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Confirmer le mot de passe</FormLabel>
                          <FormControl><Input type="password" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>
                    <Button type="submit" disabled={isSubmittingPassword}>
                      {isSubmittingPassword && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Changer le mot de passe
                    </Button>
                  </form>
                </Form>
              </div>
            </TabsContent>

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
              </div>
            </TabsContent>

            <TabsContent value="notifications" className="space-y-6 mt-0">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Canaux de notification</h3>
                <div className="p-4 border rounded-lg bg-muted/50 text-sm">
                  Les alertes système s'affichent automatiquement dans le centre de notifications si elles sont activées.
                </div>

                <div className="flex items-center justify-between rounded-lg border p-4 opacity-50 cursor-not-allowed">
                  <div>
                    <p className="text-sm font-medium">Notifications Système</p>
                    <p className="text-xs text-muted-foreground">Alertes dans l'application (Toujours activé pour les admins).</p>
                  </div>
                  <Switch checked={prefSystem} onCheckedChange={(c) => handleNotificationPrefChange('system', c)} disabled={isUpdatingPrefs || true} />
                </div>

                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div>
                    <p className="text-sm font-medium">Alertes Email</p>
                    <p className="text-xs text-muted-foreground">Recevoir un email pour les nouvelles adhésions.</p>
                  </div>
                  <Switch checked={prefEmail} onCheckedChange={(c) => handleNotificationPrefChange('email', c)} disabled={isUpdatingPrefs} />
                </div>
              </div>
            </TabsContent>

            {user.role === 'super_admin' && (
              <TabsContent value="admins" className="space-y-8 mt-0">
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Ajouter un collaborateur</h3>
                  <Form {...addAdminForm}>
                    <form onSubmit={addAdminForm.handleSubmit(onAddAdminSubmit)} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField control={addAdminForm.control} name="email" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl><Input type="email" placeholder="adresse@email.com" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={addAdminForm.control} name="password" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Mot de passe temporaire</FormLabel>
                            <FormControl><Input type="password" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                      </div>
                      <FormField control={addAdminForm.control} name="role" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Rôle</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="admin">Administrateur</SelectItem>
                              <SelectItem value="moderator">Modérateur</SelectItem>
                              <SelectItem value="secretary">Secrétaire</SelectItem>
                              <SelectItem value="super_admin">Super Administrateur</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )} />
                      <Button type="submit" disabled={isSubmittingAdmin}>
                        {isSubmittingAdmin ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <PlusCircle className="mr-2 h-4 w-4" />
                        )}
                        Créer le compte
                      </Button>
                    </form>
                  </Form>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Collaborateurs existants</h3>
                  <div className="border rounded-lg overflow-hidden">
                    <div className="bg-muted px-4 py-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      <span>Email / Nom</span>
                      <span>Rôle / Actions</span>
                    </div>
                    <div className="divide-y">
                      {isLoadingAdmins ? (
                        <div className="p-4 text-center text-sm text-muted-foreground italic">Chargement...</div>
                      ) : adminList.length === 0 ? (
                        <div className="p-4 text-center text-sm text-muted-foreground">Aucun autre administrateur.</div>
                      ) : (
                        adminList.map((adm) => (
                          <div key={adm.id} className="px-4 py-3">
                            {editingAdminId === adm.id ? (
                              // Edit Mode
                              <div className="space-y-3">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  <div>
                                    <label className="text-xs font-medium text-muted-foreground">Email</label>
                                    <Input
                                      type="email"
                                      value={editForm.email}
                                      onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                      className="h-8 text-sm"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-xs font-medium text-muted-foreground">Nom complet</label>
                                    <Input
                                      value={editForm.full_name}
                                      onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                                      className="h-8 text-sm"
                                    />
                                  </div>
                                </div>
                                {adm.role !== 'super_admin' && (
                                  <div>
                                    <label className="text-xs font-medium text-muted-foreground">Rôle</label>
                                    <Select value={editForm.role} onValueChange={(val) => setEditForm({ ...editForm, role: val })}>
                                      <SelectTrigger className="h-8 text-sm">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="admin">Administrateur</SelectItem>
                                        <SelectItem value="moderator">Modérateur</SelectItem>
                                        <SelectItem value="secretary">Secrétaire</SelectItem>
                                        <SelectItem value="super_admin">Super Administrateur</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                )}
                                <div className="flex gap-2">
                                  <Button size="sm" onClick={() => saveAdminEdit(adm.id)} className="h-7" disabled={isSavingEdit}>
                                    {isSavingEdit ? (
                                      <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                    ) : (
                                      <Check className="h-3 w-3 mr-1" />
                                    )}
                                    Enregistrer
                                  </Button>
                                  <Button size="sm" variant="outline" onClick={cancelEditingAdmin} className="h-7" disabled={isSavingEdit}>
                                    <X className="h-3 w-3 mr-1" /> Annuler
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              // View Mode
                              <div className="flex items-center justify-between hover:bg-muted/30 transition-colors rounded px-2 py-1">
                                <div className="flex items-center gap-3">
                                  <Avatar className="h-8 w-8">
                                    {adm.profile_photo_url ? (
                                      <img src={adm.profile_photo_url} alt={adm.email} className="h-full w-full object-cover rounded-full" />
                                    ) : (
                                      <AvatarFallback>{adm.full_name?.charAt(0) || adm.email?.charAt(0)}</AvatarFallback>
                                    )}
                                  </Avatar>
                                  <div>
                                    <p className="text-sm font-medium">{adm.email}</p>
                                    <p className="text-xs text-muted-foreground">{adm.full_name}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs px-2 py-1 rounded bg-muted font-medium uppercase">{adm.role}</span>
                                  {(adm.role !== 'super_admin' || adm.id === user.adminId) && (
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8"
                                      onClick={() => startEditingAdmin(adm)}
                                    >
                                      <Edit2 className="h-4 w-4" />
                                    </Button>
                                  )}
                                  {adm.id !== user.adminId && (
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 text-destructive hover:text-white hover:bg-destructive"
                                      onClick={() => handleDeleteAdmin(adm.id, adm.email)}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>
            )}
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
