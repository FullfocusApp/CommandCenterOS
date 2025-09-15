import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  MessageSquare, 
  Zap,
  Calendar,
  Bell
} from "lucide-react";
import type { Event, EventType } from "@shared/schema";

interface ToastNotificationProviderProps {
  children: React.ReactNode;
}

export function ToastNotificationProvider({ children }: ToastNotificationProviderProps) {
  const { toast } = useToast();
  const lastNotificationId = useRef<string | null>(null);
  const processedEventIds = useRef<Set<string>>(new Set());

  // Poll for events every 2 seconds
  const { data: events = [] } = useQuery<Event[]>({
    queryKey: ["/api/events", { userId: "user@dockdirect.com" }],
    refetchInterval: 2000,
    refetchIntervalInBackground: true,
  });

  // Get notification settings for different event types
  const getNotificationSettings = (eventType: EventType) => {
    switch (eventType) {
      case "deadline_approaching":
        return {
          shouldNotify: true,
          variant: "destructive" as const,
          icon: Calendar,
          sound: true,
          priority: "high" as const,
        };
      case "changes_requested":
        return {
          shouldNotify: true,
          variant: "destructive" as const,
          icon: AlertTriangle,
          sound: true,
          priority: "high" as const,
        };
      case "approval_needed":
        return {
          shouldNotify: true,
          variant: "default" as const,
          icon: Clock,
          sound: false,
          priority: "medium" as const,
        };
      case "task_completed":
        return {
          shouldNotify: true,
          variant: "default" as const,
          icon: CheckCircle,
          sound: false,
          priority: "medium" as const,
        };
      case "task_created":
        return {
          shouldNotify: false, // Don't show toast for task creation (less important)
          variant: "default" as const,
          icon: Clock,
          sound: false,
          priority: "low" as const,
        };
      case "task_updated":
        return {
          shouldNotify: false, // Don't show toast for task updates (too frequent)
          variant: "default" as const,
          icon: Zap,
          sound: false,
          priority: "low" as const,
        };
      case "message_received":
        return {
          shouldNotify: false, // Let chat handle its own notifications
          variant: "default" as const,
          icon: MessageSquare,
          sound: false,
          priority: "low" as const,
        };
      default:
        return {
          shouldNotify: false,
          variant: "default" as const,
          icon: Bell,
          sound: false,
          priority: "low" as const,
        };
    }
  };

  // Play notification sound (if enabled)
  const playNotificationSound = (priority: "high" | "medium" | "low") => {
    try {
      // Only play sound for high priority notifications
      if (priority === "high") {
        // Create a simple notification sound using Web Audio API
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
      }
    } catch (error) {
      console.log("Could not play notification sound:", error);
    }
  };

  // Process new events and show toast notifications
  useEffect(() => {
    if (!events.length) return;

    // Find the most recent unprocessed event
    const newEvents = events.filter(event => 
      !processedEventIds.current.has(event.id) && 
      !event.read
    );

    if (newEvents.length === 0) return;

    // Process only the most recent event to avoid spam
    const mostRecentEvent = newEvents.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];

    const settings = getNotificationSettings(mostRecentEvent.type);

    if (settings.shouldNotify) {
      const IconComponent = settings.icon;
      
      // Calculate description content based on whether we have an icon
      const descriptionContent = IconComponent ? (
        <div className="flex items-start space-x-2">
          <IconComponent className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <span>{mostRecentEvent.description}</span>
        </div>
      ) : mostRecentEvent.description;
      
      // Show toast notification
      toast({
        title: mostRecentEvent.title,
        description: descriptionContent,
        variant: settings.variant,
        duration: settings.priority === "high" ? 8000 : 5000, // High priority stays longer
        action: mostRecentEvent.taskId ? (
          <div className="flex items-center space-x-2">
            <span className="text-xs bg-background/20 px-2 py-1 rounded">
              {mostRecentEvent.taskId}
            </span>
          </div>
        ) : undefined,
      });

      // Play sound if enabled
      if (settings.sound) {
        playNotificationSound(settings.priority);
      }

      // Request browser notification permission for high priority events
      if (settings.priority === "high" && "Notification" in window && Notification.permission === "granted") {
        new Notification(mostRecentEvent.title, {
          body: mostRecentEvent.description,
          icon: "/favicon.ico", // Add your icon path
          tag: mostRecentEvent.id, // Prevent duplicate notifications
          requireInteraction: true, // Keep notification until user interacts
        });
      }
    }

    // Mark all new events as processed
    newEvents.forEach(event => {
      processedEventIds.current.add(event.id);
    });

    // Keep only last 100 processed IDs to prevent memory leak
    if (processedEventIds.current.size > 100) {
      const allIds = Array.from(processedEventIds.current);
      processedEventIds.current = new Set(allIds.slice(-50));
    }

  }, [events, toast]);

  // Request notification permission on component mount
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().then(permission => {
        console.log("Notification permission:", permission);
      });
    }
  }, []);

  return <>{children}</>;
}

// Export hook for manual toast notifications
export const useEventToast = () => {
  const { toast } = useToast();

  const showEventToast = (event: Event, customSettings?: { 
    variant?: "default" | "destructive";
    duration?: number;
  }) => {
    const defaultSettings = {
      variant: "default" as const,
      duration: 5000,
    };
    
    const settings = { ...defaultSettings, ...customSettings };
    
    toast({
      title: event.title,
      description: event.description,
      variant: settings.variant,
      duration: settings.duration,
      action: event.taskId ? (
        <div className="flex items-center space-x-2">
          <span className="text-xs bg-background/20 px-2 py-1 rounded">
            {event.taskId}
          </span>
        </div>
      ) : undefined,
    });
  };

  return { showEventToast };
};