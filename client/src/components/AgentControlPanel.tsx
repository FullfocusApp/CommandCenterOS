import { useQuery } from "@tanstack/react-query";
import { Bot, Clock, Cpu, Zap, DollarSign, Activity, BarChart3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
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

  const getTotalCost = () => {
    return agents.reduce((total, agent) => total + (agent.tokenUsage?.costUsd || 0), 0);
  };

  const getTotalTokens = () => {
    return agents.reduce((total, agent) => total + (agent.tokenUsage?.totalTokens || 0), 0);
  };

  return (
    <div className="p-6 bg-background h-full overflow-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-foreground mb-2">Agent Control Panel</h2>
        <p className="text-muted-foreground">Monitor and coordinate your AI agents in real-time</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
              <DollarSign className="h-4 w-4 mr-2" />
              Total Cost (Today)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">${getTotalCost().toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">Across all agents</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
              <BarChart3 className="h-4 w-4 mr-2" />
              Total Tokens
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{getTotalTokens().toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">Input + Output tokens</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
              <Activity className="h-4 w-4 mr-2" />
              Active Agents
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {agents.filter(a => a.status === "active").length}/{agents.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Currently working</p>
          </CardContent>
        </Card>
      </div>

      {/* Agent Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {agents.map((agent) => {
          const currentTask = getAgentCurrentTask(agent);
          return (
            <Card key={agent.type} className="bg-card border border-border">
              <CardHeader className="pb-4">
                {/* Agent Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 ${getAgentColor(agent.type)} rounded-lg flex items-center justify-center`}>
                      <Bot className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{agent.type}</h3>
                      <p className="text-xs text-muted-foreground">{getAgentRole(agent.type)}</p>
                    </div>
                  </div>
                  <Badge 
                    variant={agent.status === "active" ? "default" : "secondary"}
                    className={`${
                      agent.status === "active" 
                        ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400" 
                        : agent.status === "busy"
                        ? "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400"
                        : "bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400"
                    }`}
                  >
                    {agent.status}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Token Usage */}
                {agent.tokenUsage && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Token Usage</span>
                      <span className="text-sm font-medium text-foreground">
                        ${agent.tokenUsage.costUsd.toFixed(3)}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-muted/50 rounded p-2">
                        <div className="text-muted-foreground">Input</div>
                        <div className="font-medium text-foreground">{agent.tokenUsage.inputTokens.toLocaleString()}</div>
                      </div>
                      <div className="bg-muted/50 rounded p-2">
                        <div className="text-muted-foreground">Output</div>
                        <div className="font-medium text-foreground">{agent.tokenUsage.outputTokens.toLocaleString()}</div>
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Daily Usage</span>
                        <span className="text-foreground">{agent.tokenUsage.totalTokens.toLocaleString()} / 50,000</span>
                      </div>
                      <Progress 
                        value={(agent.tokenUsage.totalTokens / 50000) * 100} 
                        className="h-2"
                      />
                    </div>
                  </div>
                )}

                <Separator />

                {/* Current Task */}
                {currentTask ? (
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Cpu className="h-4 w-4 text-blue-500" />
                      <span className="text-sm font-medium text-foreground">Current Task</span>
                    </div>
                    <div className="bg-muted/30 rounded-lg p-3">
                      <p className="text-sm text-foreground font-medium">{currentTask.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">{currentTask.id}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-muted-foreground">Quality Score</span>
                        <span className="text-xs font-medium text-foreground">
                          {currentTask.execQuality}%
                        </span>
                      </div>
                      <Progress 
                        value={currentTask.execQuality} 
                        className="h-1.5 mt-1"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-muted-foreground">No active task</span>
                    </div>
                  </div>
                )}

                <Separator />

                {/* Performance Stats */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Avg Latency</span>
                    <span className="text-xs text-foreground">{agent.latencyMs || 0}ms</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Tool Calls</span>
                    <span className="text-xs text-foreground">{agent.toolCalls}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Last Activity</span>
                    <span className="text-xs text-foreground">{formatLastActivity(agent.lastActivity)}</span>
                  </div>
                </div>

                <Separator />

                {/* Recent Activity */}
                <div className="space-y-2">
                  <span className="text-sm font-medium text-foreground">Recent Activity</span>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {agent.activity && agent.activity.length > 0 ? (
                      agent.activity.slice(0, 3).map((activity, idx) => (
                        <div key={idx} className="text-xs space-y-1">
                          <div className="flex justify-between items-start">
                            <span className="text-foreground font-medium">{activity.action}</span>
                            <span className="text-muted-foreground">{formatLastActivity(activity.timestamp)}</span>
                          </div>
                          <p className="text-muted-foreground">{activity.detail}</p>
                          {activity.tokens && (
                            <div className="flex items-center space-x-1">
                              <Badge variant="outline" className="text-xs px-1 py-0">
                                {activity.tokens} tokens
                              </Badge>
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-muted-foreground">No recent activity</p>
                    )}
                  </div>
                </div>

                {/* Agent Actions */}
                <div className="flex space-x-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    disabled={agent.status === "busy"}
                  >
                    <Zap className="h-3 w-3 mr-1" />
                    {agent.status === "active" ? "Pause" : "Activate"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="px-2"
                  >
                    ⚙️
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}