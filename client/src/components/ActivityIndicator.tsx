import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ActivityIndicatorProps {
  status: "active" | "idle" | "busy" | "updating" | "recent";
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
  animate?: boolean;
}

export function ActivityIndicator({ 
  status, 
  size = "md", 
  showLabel = false, 
  className,
  animate = true 
}: ActivityIndicatorProps) {
  const [pulseCount, setPulseCount] = useState(0);

  // Trigger pulse animation for active status
  useEffect(() => {
    if (status === "active" && animate) {
      const interval = setInterval(() => {
        setPulseCount(prev => prev + 1);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [status, animate]);

  const getStatusConfig = () => {
    switch (status) {
      case "active":
        return {
          color: "bg-green-500",
          label: "Active",
          pulse: true,
          glow: true,
        };
      case "busy":
        return {
          color: "bg-orange-500",
          label: "Busy",
          pulse: true,
          glow: false,
        };
      case "idle":
        return {
          color: "bg-gray-400",
          label: "Idle",
          pulse: false,
          glow: false,
        };
      case "updating":
        return {
          color: "bg-blue-500",
          label: "Updating",
          pulse: true,
          glow: true,
        };
      case "recent":
        return {
          color: "bg-yellow-500",
          label: "Recent",
          pulse: false,
          glow: true,
        };
      default:
        return {
          color: "bg-gray-400",
          label: "Unknown",
          pulse: false,
          glow: false,
        };
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case "sm":
        return "w-2 h-2";
      case "lg":
        return "w-4 h-4";
      default:
        return "w-3 h-3";
    }
  };

  const config = getStatusConfig();

  const dotClasses = cn(
    "status-indicator rounded-full transition-all duration-300 relative",
    getSizeClasses(),
    config.color,
    animate && config.pulse && "active",
    animate && config.glow && "shadow-md",
    config.color === "bg-green-500" && config.glow && "shadow-green-400/60",
    config.color === "bg-blue-500" && config.glow && "shadow-blue-400/60",
    config.color === "bg-orange-500" && config.glow && "shadow-orange-400/60",
    config.color === "bg-yellow-500" && config.glow && "shadow-yellow-400/60",
    className
  );

  if (showLabel) {
    return (
      <div className="flex items-center space-x-2">
        <div className={dotClasses} />
        <span className="text-xs text-muted-foreground">{config.label}</span>
      </div>
    );
  }

  return <div className={dotClasses} />;
}

interface RecentlyUpdatedBadgeProps {
  updatedAt: Date;
  threshold?: number; // minutes
  className?: string;
}

export function RecentlyUpdatedBadge({ 
  updatedAt, 
  threshold = 5, 
  className 
}: RecentlyUpdatedBadgeProps) {
  const [isRecent, setIsRecent] = useState(false);

  useEffect(() => {
    const checkIfRecent = () => {
      const now = new Date();
      const diffInMinutes = Math.floor((now.getTime() - new Date(updatedAt).getTime()) / (1000 * 60));
      setIsRecent(diffInMinutes <= threshold);
    };

    checkIfRecent();
    
    // Check every minute
    const interval = setInterval(checkIfRecent, 60000);
    return () => clearInterval(interval);
  }, [updatedAt, threshold]);

  if (!isRecent) return null;

  return (
    <Badge 
      variant="secondary" 
      className={cn(
        "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 animate-pulse",
        "text-xs px-2 py-0.5",
        className
      )}
    >
      Recently Updated
    </Badge>
  );
}

interface AgentActivityPulseProps {
  agentType: "Gemini" | "Codex" | "Claude";
  isActive: boolean;
  lastActivity?: Date;
  className?: string;
}

export function AgentActivityPulse({ 
  agentType, 
  isActive, 
  lastActivity,
  className 
}: AgentActivityPulseProps) {
  const [showActivity, setShowActivity] = useState(false);

  useEffect(() => {
    if (lastActivity) {
      const now = new Date();
      const diffInMinutes = Math.floor((now.getTime() - new Date(lastActivity).getTime()) / (1000 * 60));
      setShowActivity(diffInMinutes <= 2); // Show activity if last activity was within 2 minutes
    }
  }, [lastActivity]);

  const getAgentColor = () => {
    switch (agentType) {
      case "Gemini":
        return "border-blue-500 text-blue-700 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/20";
      case "Codex":
        return "border-green-500 text-green-700 dark:text-green-400 bg-green-50/50 dark:bg-green-950/20";
      case "Claude":
        return "border-orange-500 text-orange-700 dark:text-orange-400 bg-orange-50/50 dark:bg-orange-950/20";
      default:
        return "border-gray-500 text-gray-700 dark:text-gray-400 bg-gray-50/50 dark:bg-gray-950/20";
    }
  };

  return (
    <div className={cn("relative agent-badge", className)}>
      <div className={cn(
        "rounded-full border-2 px-3 py-1.5 text-xs font-semibold transition-all duration-300 glass-effect",
        getAgentColor(),
        isActive && "shadow-md",
        showActivity && "animate-scale-in shadow-lg",
        isActive && "active"
      )}>
        {agentType}
        <ActivityIndicator 
          status={isActive ? "active" : "idle"} 
          size="sm" 
          className="ml-2 inline-block" 
        />
      </div>
      
      {showActivity && (
        <div className={cn(
          "absolute -top-1 -right-1 w-3 h-3 rounded-full",
          agentType === "Gemini" && "bg-blue-400 shadow-blue-400/50",
          agentType === "Codex" && "bg-green-400 shadow-green-400/50", 
          agentType === "Claude" && "bg-orange-400 shadow-orange-400/50"
        )} style={{
          animation: "agentRipple 2s infinite"
        }} />
      )}
    </div>
  );
}

interface LiveCounterProps {
  count: number;
  label: string;
  trend?: "up" | "down" | "stable";
  className?: string;
}

export function LiveCounter({ count, label, trend, className }: LiveCounterProps) {
  const [prevCount, setPrevCount] = useState(count);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (count !== prevCount) {
      setIsAnimating(true);
      const timer = setTimeout(() => {
        setIsAnimating(false);
        setPrevCount(count);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [count, prevCount]);

  const getTrendIcon = () => {
    switch (trend) {
      case "up":
        return "↗";
      case "down":
        return "↘";
      case "stable":
        return "→";
      default:
        return null;
    }
  };

  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <span className={cn(
        "text-lg font-bold transition-all duration-300",
        isAnimating && "scale-110 text-primary"
      )}>
        {count}
      </span>
      <span className="text-sm text-muted-foreground">{label}</span>
      {trend && (
        <span className={cn(
          "text-xs",
          trend === "up" && "text-green-500",
          trend === "down" && "text-red-500",
          trend === "stable" && "text-gray-500"
        )}>
          {getTrendIcon()}
        </span>
      )}
    </div>
  );
}