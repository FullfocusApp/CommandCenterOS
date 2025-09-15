import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Wifi, WifiOff, AlertCircle, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ConnectionStatusProps {
  className?: string;
}

export function ConnectionStatus({ className }: ConnectionStatusProps) {
  const [status, setStatus] = useState<"connected" | "disconnected" | "reconnecting" | "error">("connected");
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [retryCount, setRetryCount] = useState(0);
  const queryClient = useQueryClient();

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    let intervalId: NodeJS.Timeout;

    // Monitor network status
    const handleOnline = () => {
      setStatus("connected");
      setRetryCount(0);
      setLastUpdate(new Date());
    };

    const handleOffline = () => {
      setStatus("disconnected");
    };

    // Test connection by trying to fetch a simple endpoint
    const testConnection = async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

        const response = await fetch('/api/events/unread-count?userId=user@dockdirect.com', {
          signal: controller.signal,
          method: 'HEAD', // Lightweight request
        });
        
        clearTimeout(timeoutId);

        if (response.ok) {
          if (status !== "connected") {
            setStatus("connected");
            setRetryCount(0);
            // Invalidate queries to refresh data after reconnection
            queryClient.invalidateQueries();
          }
          setLastUpdate(new Date());
        } else {
          throw new Error(`HTTP ${response.status}`);
        }
      } catch (error) {
        console.log("Connection test failed:", error);
        if (status === "connected") {
          setStatus("reconnecting");
          setRetryCount(prev => prev + 1);
        } else if (status === "reconnecting" && retryCount >= 3) {
          setStatus("error");
        }
      }
    };

    // Test connection every 10 seconds
    intervalId = setInterval(testConnection, 10000);

    // Listen for online/offline events
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial connection test
    testConnection();

    return () => {
      clearTimeout(timeoutId);
      clearInterval(intervalId);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [queryClient, status, retryCount]);

  const getStatusConfig = () => {
    switch (status) {
      case "connected":
        return {
          icon: CheckCircle,
          color: "text-green-500",
          bgColor: "bg-green-100 dark:bg-green-900/20",
          label: "Connected",
          pulse: false,
        };
      case "reconnecting":
        return {
          icon: Wifi,
          color: "text-yellow-500",
          bgColor: "bg-yellow-100 dark:bg-yellow-900/20",
          label: `Reconnecting... (${retryCount}/3)`,
          pulse: true,
        };
      case "disconnected":
        return {
          icon: WifiOff,
          color: "text-gray-500",
          bgColor: "bg-gray-100 dark:bg-gray-900/20",
          label: "Offline",
          pulse: false,
        };
      case "error":
        return {
          icon: AlertCircle,
          color: "text-red-500",
          bgColor: "bg-red-100 dark:bg-red-900/20",
          label: "Connection error",
          pulse: true,
        };
      default:
        return {
          icon: Wifi,
          color: "text-gray-500",
          bgColor: "bg-gray-100 dark:bg-gray-900/20",
          label: "Unknown",
          pulse: false,
        };
    }
  };

  const config = getStatusConfig();
  const IconComponent = config.icon;

  const formatLastUpdate = () => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - lastUpdate.getTime()) / 1000);
    
    if (diffInSeconds < 60) return "Just now";
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes}m ago`;
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge 
          variant="outline"
          className={cn(
            "flex items-center space-x-1.5 px-3 py-1.5 cursor-pointer glass-effect",
            "transition-all duration-300 hover:scale-105 hover:shadow-md",
            config.bgColor,
            config.pulse && "status-indicator active",
            className
          )}
          data-testid="connection-status"
        >
          <IconComponent className={cn("h-3 w-3", config.color)} />
          <span className={cn("text-xs font-medium", config.color)}>
            {status === "connected" ? "Live" : config.label}
          </span>
          {status === "connected" && (
            <div className="status-indicator active w-1.5 h-1.5 bg-green-500 rounded-full" />
          )}
        </Badge>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        <div className="space-y-1">
          <p className="font-medium">{config.label}</p>
          <p className="text-xs text-muted-foreground">
            Last update: {formatLastUpdate()}
          </p>
          {status === "error" && (
            <p className="text-xs text-red-400">
              Check your internet connection
            </p>
          )}
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

interface LiveDataIndicatorProps {
  isPolling: boolean;
  lastFetch?: Date;
  className?: string;
}

export function LiveDataIndicator({ isPolling, lastFetch, className }: LiveDataIndicatorProps) {
  const formatLastFetch = () => {
    if (!lastFetch) return "Never";
    
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - lastFetch.getTime()) / 1000);
    
    if (diffInSeconds < 10) return "Just now";
    if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes}m ago`;
  };

  return (
    <div className={cn("flex items-center space-x-2 text-xs text-muted-foreground", className)}>
      <div className={cn(
        "w-2 h-2 rounded-full transition-all duration-300",
        isPolling ? "bg-blue-500 animate-pulse" : "bg-gray-400"
      )} />
      <span>Live data</span>
      {lastFetch && (
        <span className="text-muted-foreground/70">
          • {formatLastFetch()}
        </span>
      )}
    </div>
  );
}