import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Bell, 
  BellRing, 
  Check, 
  CheckCheck, 
  Trash2,
  Settings,
  AlertTriangle,
  CheckCircle,
  Clock,
  MessageSquare,
  Zap,
  Calendar,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Event, EventType } from "@shared/schema";
import { cn } from "@/lib/utils";

interface NotificationCenterProps {
  className?: string;
}

export function NotificationCenter({ className }: NotificationCenterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch unread count for badge
  const { data: unreadData } = useQuery<{ count: number }>({
    queryKey: ["/api/events/unread-count", { userId: "user@dockdirect.com" }],
    refetchInterval: 2000, // Poll every 2 seconds
  });

  // Fetch all events
  const { data: allEvents = [], isLoading } = useQuery<Event[]>({
    queryKey: ["/api/events", { userId: "user@dockdirect.com" }],
    refetchInterval: 3000, // Poll every 3 seconds
  });

  // Filter events by tab
  const getFilteredEvents = () => {
    switch (activeTab) {
      case "unread":
        return allEvents.filter(event => !event.read);
      case "tasks":
        return allEvents.filter(event => 
          ["task_created", "task_updated", "task_completed", "approval_needed", "changes_requested"].includes(event.type)
        );
      case "agents":
        return allEvents.filter(event => 
          ["message_received"].includes(event.type) || event.description.includes("agent")
        );
      case "urgent":
        return allEvents.filter(event => 
          ["deadline_approaching", "changes_requested"].includes(event.type) || 
          event.title.toLowerCase().includes("urgent") ||
          event.title.toLowerCase().includes("critical")
        );
      default:
        return allEvents;
    }
  };

  const filteredEvents = getFilteredEvents();
  const unreadCount = unreadData?.count || 0;

  // Mark event as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: async (eventId: string) => {
      const response = await apiRequest("POST", `/api/events/${eventId}/read`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      queryClient.invalidateQueries({ queryKey: ["/api/events/unread-count"] });
    },
  });

  // Mark all as read mutation
  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/events/mark-all-read", {
        userId: "user@dockdirect.com"
      });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      queryClient.invalidateQueries({ queryKey: ["/api/events/unread-count"] });
      toast({
        title: "All notifications marked as read",
        description: `${data.count} notifications cleared.`,
      });
    },
  });

  const getEventIcon = (eventType: EventType) => {
    switch (eventType) {
      case "task_created":
        return <Clock className="h-4 w-4 text-blue-500" />;
      case "task_updated":
        return <Zap className="h-4 w-4 text-yellow-500" />;
      case "task_completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "approval_needed":
        return <Clock className="h-4 w-4 text-orange-500" />;
      case "changes_requested":
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case "deadline_approaching":
        return <Calendar className="h-4 w-4 text-red-600" />;
      case "message_received":
        return <MessageSquare className="h-4 w-4 text-blue-500" />;
      default:
        return <Bell className="h-4 w-4 text-gray-500" />;
    }
  };

  const getEventPriority = (event: Event) => {
    if (event.type === "deadline_approaching" || event.type === "changes_requested") {
      return "high";
    }
    if (event.type === "approval_needed") {
      return "medium";
    }
    return "low";
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - new Date(date).getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    const hours = Math.floor(diffInMinutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const handleEventClick = (event: Event) => {
    if (!event.read) {
      markAsReadMutation.mutate(event.id);
    }
  };

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn("relative premium-button glass-effect hover:shadow-lg", className)}
          data-testid="notification-bell"
        >
          {unreadCount > 0 ? (
            <BellRing className="h-4 w-4" />
          ) : (
            <Bell className="h-4 w-4" />
          )}
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs animate-bounce-in"
              style={{boxShadow: 'var(--shadow-md)'}}
              data-testid="notification-count"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      
      <PopoverContent className="w-96 p-0 glass-effect animate-scale-in" align="end" style={{boxShadow: 'var(--shadow-xl)'}}>
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground">Notifications</h3>
            <div className="flex items-center space-x-2">
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleMarkAllAsRead}
                  disabled={markAllAsReadMutation.isPending}
                  data-testid="mark-all-read"
                >
                  <CheckCheck className="h-4 w-4 mr-1" />
                  Mark all read
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                data-testid="close-notifications"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="px-4 pt-2">
            <TabsList className="grid w-full grid-cols-4 bg-muted/50">
              <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
              <TabsTrigger value="unread" className="text-xs">
                Unread
                {unreadCount > 0 && (
                  <Badge variant="secondary" className="ml-1 h-4 w-4 p-0 text-xs">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="tasks" className="text-xs">Tasks</TabsTrigger>
              <TabsTrigger value="urgent" className="text-xs">Urgent</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value={activeTab} className="m-0 p-0">
            <ScrollArea className="h-96">
              {isLoading ? (
                <div className="p-4 text-center text-muted-foreground">
                  Loading notifications...
                </div>
              ) : filteredEvents.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No notifications</p>
                  <p className="text-xs mt-1">You're all caught up!</p>
                </div>
              ) : (
                <div className="space-y-1 p-2">
                  {filteredEvents.map((event) => {
                    const priority = getEventPriority(event);
                    return (
                      <div
                        key={event.id}
                        className={cn(
                          "p-3 rounded-lg cursor-pointer transition-all duration-200 hover:bg-muted/50",
                          !event.read && "bg-primary/5 border-l-2 border-primary",
                          priority === "high" && "border-l-red-500",
                          priority === "medium" && "border-l-orange-500"
                        )}
                        onClick={() => handleEventClick(event)}
                        data-testid={`notification-${event.id}`}
                      >
                        <div className="flex items-start space-x-3">
                          <div className="flex-shrink-0 mt-0.5">
                            {getEventIcon(event.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className={cn(
                                "text-sm font-medium text-foreground truncate",
                                !event.read && "font-semibold"
                              )}>
                                {event.title}
                              </p>
                              <div className="flex items-center space-x-1">
                                {!event.read && (
                                  <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                                )}
                                <span className="text-xs text-muted-foreground">
                                  {formatTimeAgo(event.createdAt)}
                                </span>
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                              {event.description}
                            </p>
                            {event.taskId && (
                              <Badge variant="outline" className="mt-2 text-xs">
                                {event.taskId}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>

        {filteredEvents.length > 0 && (
          <>
            <Separator />
            <div className="p-3 bg-muted/30">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{filteredEvents.length} notifications</span>
                <Button variant="ghost" size="sm" className="h-6 text-xs">
                  <Settings className="h-3 w-3 mr-1" />
                  Settings
                </Button>
              </div>
            </div>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}