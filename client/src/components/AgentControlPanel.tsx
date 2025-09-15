import { useQuery } from "@tanstack/react-query";
import { Bot, Clock, Cpu, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { AgentStatus, Task } from "@shared/schema";

export function AgentControlPanel() {
  const { data: agents = [] } = useQuery<AgentStatus[]>({
    queryKey: ["/api/agents"],
  });

  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const getAgentColor = (type: string) => {
    switch (type) {
      case "Gemini": return "bg-blue-500";
      case "Codex": return "bg-green-500";
      case "Claude": return "bg-purple-500";
      default: return "bg-gray-500";
    }
  };

  const getAgentRole = (type: string) => {
    switch (type) {
      case "Gemini": return "Context Analysis & Planning";
      case "Codex": return "Code Generation & Implementation";
      case "Claude": return "Code Review & Quality Assurance";
      default: return "Unknown";
    }
  };

  const getAgentCurrentTask = (agent: AgentStatus) => {
    if (!agent.currentTask) return null;
    return tasks.find(task => task.id === agent.currentTask);
  };

  const formatLastActivity = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - new Date(date).getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    const hours = Math.floor(diffInMinutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="p-6 bg-[#0e1116]">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-100 mb-2">Agent Control Panel</h2>
        <p className="text-sm text-gray-400">Monitor and coordinate your AI agents in real-time</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {agents.map((agent) => {
          const currentTask = getAgentCurrentTask(agent);
          return (
            <div
              key={agent.type}
              className="bg-[#161b22] border border-gray-800 rounded-lg p-6 hover:border-gray-700 transition-colors"
            >
              {/* Agent Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 ${getAgentColor(agent.type)} rounded-lg flex items-center justify-center`}>
                    <Bot className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-100">{agent.type}</h3>
                    <p className="text-xs text-gray-400">{getAgentRole(agent.type)}</p>
                  </div>
                </div>
                <Badge 
                  variant={agent.status === "active" ? "default" : "secondary"}
                  className={`${
                    agent.status === "active" 
                      ? "bg-green-500/20 text-green-400 border-green-500/30" 
                      : agent.status === "busy"
                      ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
                      : "bg-gray-500/20 text-gray-400 border-gray-500/30"
                  }`}
                >
                  {agent.status}
                </Badge>
              </div>

              {/* Current Task */}
              {currentTask ? (
                <div className="mb-4 p-3 bg-[#0e1116] rounded-md border border-gray-800">
                  <div className="flex items-center space-x-2 mb-2">
                    <Cpu className="h-4 w-4 text-blue-400" />
                    <span className="text-sm font-medium text-gray-200">Current Task</span>
                  </div>
                  <p className="text-sm text-gray-300 mb-2">{currentTask.title}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">{currentTask.id}</span>
                    <div className="flex items-center space-x-1">
                      <span className="text-xs text-gray-400">Quality:</span>
                      <span className="text-xs font-medium text-gray-200">
                        {currentTask.execQuality}%
                      </span>
                    </div>
                  </div>
                  <Progress 
                    value={currentTask.execQuality} 
                    className="h-1 mt-2"
                  />
                </div>
              ) : (
                <div className="mb-4 p-3 bg-[#0e1116] rounded-md border border-gray-800">
                  <div className="flex items-center space-x-2 mb-2">
                    <Clock className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-400">No active task</span>
                  </div>
                </div>
              )}

              {/* Agent Stats */}
              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">Last Activity</span>
                  <span className="text-xs text-gray-300">{formatLastActivity(agent.lastActivity)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">Tasks Completed Today</span>
                  <span className="text-xs text-gray-300">3</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">Avg Quality Score</span>
                  <span className="text-xs text-gray-300">87%</span>
                </div>
              </div>

              {/* Agent Actions */}
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-[#0e1116] border-gray-700 text-gray-300 hover:bg-[#1c2128]"
                  disabled={agent.status === "busy"}
                >
                  <Zap className="h-3 w-3 mr-1" />
                  {agent.status === "active" ? "Pause" : "Activate"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-[#0e1116] border-gray-700 text-gray-300 hover:bg-[#1c2128]"
                >
                  ⚙️
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Coordination Timeline */}
      <div className="mt-8">
        <h3 className="text-lg font-semibold text-gray-100 mb-4">Recent Coordination</h3>
        <div className="bg-[#161b22] border border-gray-800 rounded-lg p-4">
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-gray-300">Gemini analyzed user requirements for DD-004</span>
              <span className="text-xs text-gray-500">2m ago</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-300">Codex generated performance optimization patches</span>
              <span className="text-xs text-gray-500">5m ago</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span className="text-sm text-gray-300">Claude completed security review for DD-003</span>
              <span className="text-xs text-gray-500">8m ago</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}