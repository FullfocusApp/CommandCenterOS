import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Zap, AlertTriangle, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RecentlyUpdatedBadge } from "@/components/ActivityIndicator";
import type { Task } from "@shared/schema";

interface TaskSidebarProps {
  selectedTask: Task | null;
  onTaskSelect: (task: Task) => void;
  compact?: boolean;
}

export function TaskSidebar({ selectedTask, onTaskSelect, compact = false }: TaskSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
    refetchInterval: 4000, // Poll every 4 seconds for live updates
  });

  const filteredTasks = tasks.filter(task =>
    task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    task.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending_review":
        return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300";
      case "auto_merged":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300";
      case "approved":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300";
      case "changes_requested":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300";
      case "in_progress":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300";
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

  if (isLoading) {
    return (
      <div className="flex-1 p-4">
        <div className="animate-pulse space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-800 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      {!compact && (
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            type="text"
            placeholder="Search tasks..."
            className="pl-10 bg-[#1c2128] border-gray-700 text-gray-200 placeholder-gray-400"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="search-tasks"
          />
        </div>
      )}
      
      <div className="flex-1 space-y-2 overflow-y-auto">
        {filteredTasks.map((task) => (
          <Button
            key={task.id}
            variant="ghost"
            className={`w-full text-left p-3 h-auto flex-col items-start rounded-md transition-all duration-200 ${
              selectedTask?.id === task.id
                ? "bg-blue-500/10 border border-blue-500/30 text-gray-100"
                : "bg-[#1c2128] border border-gray-800 hover:bg-gray-800 text-gray-200"
            }`}
            onClick={() => onTaskSelect(task)}
            data-testid={`task-${task.id}`}
          >
            <div className="flex items-start justify-between w-full mb-2">
              <div className="flex-1">
                <h4 className="font-medium text-sm mb-1">
                  {task.title}
                </h4>
                <p className="text-xs text-gray-400">{task.id}</p>
              </div>
              <div className="flex items-center space-x-1">
                {task.status === "pending_review" && (
                  <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
                )}
                {task.status === "auto_merged" && (
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                )}
                {task.status === "in_progress" && (
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                )}
                {task.status === "changes_requested" && (
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                )}
              </div>
            </div>
            
            <div className="flex items-center justify-between w-full mb-2">
              <div className="flex items-center space-x-2">
                <Badge 
                  variant="secondary" 
                  className={`text-xs px-2 py-0.5 ${
                    task.status === "pending_review" ? "bg-amber-500/20 text-amber-400" :
                    task.status === "auto_merged" ? "bg-green-500/20 text-green-400" :
                    task.status === "approved" ? "bg-green-500/20 text-green-400" :
                    task.status === "changes_requested" ? "bg-red-500/20 text-red-400" :
                    task.status === "in_progress" ? "bg-blue-500/20 text-blue-400" :
                    "bg-gray-500/20 text-gray-400"
                  }`}
                  data-testid={`status-${task.id}`}
                >
                  {task.status.replace("_", " ")}
                </Badge>
                <RecentlyUpdatedBadge 
                  updatedAt={task.updatedAt} 
                  threshold={5}
                  className="text-xs"
                />
              </div>
              <div className="text-xs font-medium text-gray-300">
                {task.execQuality > 0 ? `${task.execQuality}%` : "--%"}
              </div>
            </div>
            
            <div className="w-full bg-gray-800 rounded-full h-1 mb-2">
              <div 
                className="h-1 rounded-full transition-all duration-300"
                style={{
                  width: `${task.execQuality}%`,
                  background: task.execQuality >= 80 
                    ? "#22c55e" 
                    : task.execQuality >= 60 
                    ? "#f59e0b" 
                    : "#ef4444"
                }}
              ></div>
            </div>
            
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center space-x-1">
                {task.agents.map((agent) => (
                  <div
                    key={agent}
                    className={`w-4 h-4 ${getAgentColor(agent)} rounded text-white text-xs flex items-center justify-center font-medium`}
                    title={agent}
                    data-testid={`agent-${agent.toLowerCase()}-${task.id}`}
                  >
                    {agent === "Gemini" ? "G" : agent === "Codex" ? "C" : "Cl"}
                  </div>
                ))}
              </div>
              <div className="text-xs text-gray-500">
                {getTimeAgo(task.updatedAt)}
              </div>
            </div>
          </Button>
        ))}
      </div>
    </div>
  );
}
