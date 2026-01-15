"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Bell, 
  Check, 
  AlertCircle, 
  CheckCircle, 
  Info, 
  AlertTriangle,
  Clock,
  ExternalLink
} from "lucide-react";
import { useNotificationsSimple } from '@/hooks/useNotificationsSimple';
import { useNotificationNavigation } from '@/hooks/useNotifications';
import { PremiumButton } from "@/components/ui/premium-button"

export default function NotificationsPage() {
  const { notifications, markAsRead, markAllAsRead, deleteNotification, refetch } = useNotificationsSimple({
    limit: 50,
    pollInterval: 30000 // 30 secondes
  });
  
  const { navigateToNotification } = useNotificationNavigation();
  const [selectedNotification, setSelectedNotification] = useState<string | null>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAsRead = async (id: string) => {
    await markAsRead(id);
    setSelectedNotification(null);
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
  };

  const handleDelete = async (id: string) => {
    await deleteNotification(id);
    if (selectedNotification === id) {
      setSelectedNotification(null);
    }
  };

  const handleNavigate = (notification: any) => {
    // Marquer comme lu si pas encore fait
    if (!notification.read) {
      handleMarkAsRead(notification.id);
    }
    
    // Navigation
    navigateToNotification(notification);
  };

  // Icône selon le type de notification
  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'application':
        return <Bell className="h-4 w-4 text-blue-500" />;
      case 'support':
        return <Info className="h-4 w-4 text-purple-500" />;
      default:
        return <Info className="h-4 w-4 text-blue-500" />;
    }
  };

  // Couleur de priorité
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-500';
      case 'high':
        return 'bg-orange-500';
      case 'normal':
        return 'bg-blue-500';
      case 'low':
        return 'bg-gray-400';
      default:
        return 'bg-blue-500';
    }
  };

  // Formatage de la date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      const diffInMinutes = Math.floor(diffInHours * 60);
      return `Il y a ${diffInMinutes} min`;
    } else if (diffInHours < 24) {
      return `Il y a ${Math.floor(diffInHours)}h`;
    } else {
      return date.toLocaleDateString('fr-FR');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="text-sm text-muted-foreground">
            Gérez vos notifications et restez informé des dernières activités.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <PremiumButton onClick={handleMarkAllAsRead} variant="outline" size="sm">
              <Check className="mr-2 h-4 w-4" />
              Tout marquer comme lu
            </PremiumButton>
          )}
          <PremiumButton onClick={refetch} variant="outline" size="sm">
            <Bell className="mr-2 h-4 w-4" />
            Actualiser
          </PremiumButton>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Liste des notifications
            {unreadCount > 0 && (
              <Badge variant="secondary">
                {unreadCount} non lu{unreadCount > 1 ? 's' : ''}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {notifications.length === 0 ? (
            <div className="text-center py-12">
              <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Aucune notification pour le moment</p>
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.map((notification) => (
                <div 
                  key={notification.id} 
                  className={`p-4 rounded-lg border transition-colors ${
                    !notification.read ? 'bg-accent/20' : 'hover:bg-accent/50'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    {/* Indicateur de priorité */}
                    <div 
                      className={`mt-1 h-10 w-1 rounded-full ${getPriorityColor(notification.priority)}`}
                      style={{ opacity: notification.read ? 0.3 : 1 }}
                    />
                    
                    {/* Icône et indicateur non lu */}
                    <div className="flex-shrink-0 mt-1 relative">
                      {getIcon(notification.type)}
                      {!notification.read && (
                        <div className="absolute -top-1 -right-1 h-2 w-2 bg-primary rounded-full" />
                      )}
                    </div>
                    
                    {/* Contenu principal */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <h3 className={`font-medium ${notification.read ? 'text-muted-foreground' : 'text-foreground'}`}>
                          {notification.title}
                        </h3>
                        <div className="flex items-center gap-2">
                          {!notification.read && (
                            <PremiumButton 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => handleMarkAsRead(notification.id)}
                            >
                              <Check className="h-4 w-4" />
                            </PremiumButton>
                          )}
                          <PremiumButton 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleDelete(notification.id)}
                          >
                            <AlertCircle className="h-4 w-4" />
                          </PremiumButton>
                        </div>
                      </div>
                      
                      {notification.description && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {notification.description}
                        </p>
                      )}
                      
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {formatDate(notification.created_at)}
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {notification.priority !== 'normal' && (
                            <Badge variant="outline" className="text-xs">
                              {notification.priority}
                            </Badge>
                          )}
                          <PremiumButton 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleNavigate(notification)}
                          >
                            <ExternalLink className="h-3 w-3" />
                          </PremiumButton>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}