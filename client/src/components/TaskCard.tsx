import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Pause,
  Calendar,
  ExternalLink,
  Users
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Task } from "@shared/schema";

interface TaskCardProps {
  task: Task;
  onClick: (task: Task) => void;
  isDragging?: boolean;
  isMobile?: boolean;
}

export function TaskCard({ task, onClick, isDragging = false, isMobile = false }: TaskCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ 
    id: task.id,
    disabled: isMobile // Disable dragging on mobile to prevent conflicts
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending_review":
        return "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800";
      case "auto_merged":
        return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800";
      case "approved":
        return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800";
      case "changes_requested":
        return "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800";
      case "in_progress":
        return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/30 dark:text-gray-300 dark:border-gray-800";
    }
  };

  const getAgentColor = (agent: string) => {
    switch (agent) {
      case "Gemini":
        return "bg-blue-500";
      case "Codex":
        return "bg-green-500";
      case "Claude":
        return "bg-purple-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending_review":
        return <Clock className="h-3 w-3" />;
      case "changes_requested":
        return <AlertTriangle className="h-3 w-3" />;
      case "auto_merged":
      case "approved":
        return <CheckCircle className="h-3 w-3" />;
      case "in_progress":
        return <Pause className="h-3 w-3" />;
      default:
        return <Clock className="h-3 w-3" />;
    }
  };

  const getTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - new Date(date).getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    const hours = Math.floor(diffInMinutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const formatDueDate = (date: Date | undefined) => {
    if (!date) return null;
    const today = new Date();
    const dueDate = new Date(date);
    const diffInDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return "Due today";
    if (diffInDays === 1) return "Due tomorrow";
    if (diffInDays < 0) return `Overdue by ${Math.abs(diffInDays)} days`;
    if (diffInDays <= 7) return `Due in ${diffInDays} days`;
    return dueDate.toLocaleDateString();
  };

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date();

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`
        task-card group relative cursor-grab active:cursor-grabbing overflow-hidden
        ${isSortableDragging ? 'dragging opacity-75' : ''}
        ${isDragging ? 'dragging' : ''}
        ${isOverdue ? 'border-red-300 dark:border-red-700 priority-urgent' : ''}
        ${task.priority === 'urgent' ? 'priority-urgent' : ''}
        ${task.priority === 'high' ? 'priority-high' : ''}
        animate-fade-in-up ripple
      `}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onClick(task)}
      data-testid={`task-card-${task.id}`}
    >
      {/* Priority indicator stripe with enhanced styling */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-xl ${
        task.priority === 'urgent' ? 'bg-red-500 shadow-red-500/50' :
        task.priority === 'high' ? 'bg-orange-500 shadow-orange-500/50' :
        task.priority === 'medium' ? 'bg-blue-500 shadow-blue-500/50' :
        'bg-gray-400'
      }`} style={{
        boxShadow: task.priority === 'urgent' ? '0 0 8px rgba(239, 68, 68, 0.3)' : 'none'
      }} />
      
      {/* Gradient overlay for premium feel */}
      <div className="absolute inset-0 bg-premium-gradient-subtle opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-xl" />

      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-sm text-foreground truncate mb-1" data-testid={`task-title-${task.id}`}>
            {task.title}
          </h4>
          <p className="text-xs text-muted-foreground font-mono" data-testid={`task-id-${task.id}`}>
            {task.id}
          </p>
        </div>
        
        {/* Quick action button */}
        <Button
          variant="ghost"
          size="sm"
          className="premium-button h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-primary/10 z-10"
          onClick={(e) => {
            e.stopPropagation();
            onClick(task);
          }}
          data-testid={`task-details-${task.id}`}
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </Button>
      </div>

      {/* Status and Quality */}
      <div className="flex items-center justify-between mb-3">
        <Badge className={`text-xs px-2 py-0.5 border ${getStatusColor(task.status)}`} data-testid={`status-${task.id}`}>
          <span className="flex items-center space-x-1">
            {getStatusIcon(task.status)}
            <span>{task.status.replace("_", " ")}</span>
          </span>
        </Badge>
        <div className="text-xs font-medium text-foreground" data-testid={`quality-${task.id}`}>
          {task.execQuality > 0 ? `${task.execQuality}%` : "--%"}
        </div>
      </div>

      {/* Enhanced Progress bar */}
      <div className="w-full bg-muted rounded-full h-1.5 mb-3 overflow-hidden relative">
        <div 
          className="execution-quality-bar h-full transition-all duration-500 ease-out relative"
          style={{
            width: `${task.execQuality}%`,
            background: task.execQuality >= 80 
              ? "linear-gradient(90deg, #10b981, #22c55e)" 
              : task.execQuality >= 60 
              ? "linear-gradient(90deg, #f59e0b, #fbbf24)" 
              : "linear-gradient(90deg, #ef4444, #f87171)"
          }}
        >
          {/* Shimmer effect for active progress */}
          {task.status === 'in_progress' && (
            <div className="absolute inset-0 bg-white/30 animate-pulse rounded-full" />
          )}
        </div>
      </div>

      {/* Due date warning */}
      {task.dueDate && (
        <div className={`flex items-center space-x-1 mb-3 text-xs ${
          isOverdue ? 'text-red-600 dark:text-red-400' : 
          'text-muted-foreground'
        }`}>
          <Calendar className="h-3 w-3" />
          <span>{formatDueDate(task.dueDate)}</span>
        </div>
      )}

      {/* Description */}
      <p className="text-xs text-muted-foreground mb-3 line-clamp-2" data-testid={`description-${task.id}`}>
        {task.description}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between">
        {/* Agents with enhanced styling */}
        <div className="flex items-center space-x-1.5 relative z-10">
          {task.agents.slice(0, 3).map((agent, index) => (
            <div
              key={agent}
              className={`
                agent-badge w-6 h-6 ${getAgentColor(agent)} rounded-full text-white text-xs 
                flex items-center justify-center font-bold shadow-md
                ${task.status === 'in_progress' ? 'active' : ''}
                hover:scale-110 transition-all duration-200
              `}
              title={agent}
              data-testid={`agent-${agent.toLowerCase()}-${task.id}`}
              style={{
                zIndex: 10 - index,
                marginLeft: index > 0 ? '-4px' : '0'
              }}
            >
              {agent === "Gemini" ? "G" : agent === "Codex" ? "C" : "Cl"}
            </div>
          ))}
          {task.agents.length > 3 && (
            <div className="text-xs text-muted-foreground font-medium bg-muted/50 px-1.5 py-0.5 rounded">
              +{task.agents.length - 3}
            </div>
          )}
          {task.watchers && task.watchers.length > 0 && (
            <div className="flex items-center space-x-1 text-xs text-muted-foreground bg-muted/30 px-1.5 py-0.5 rounded-md">
              <Users className="h-3 w-3" />
              <span className="font-medium">{task.watchers.length}</span>
            </div>
          )}
        </div>
        
        {/* Last updated */}
        <div className="text-xs text-muted-foreground" data-testid={`updated-${task.id}`}>
          {getTimeAgo(task.updatedAt)}
        </div>
      </div>
    </div>
  );
}