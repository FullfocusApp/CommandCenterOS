import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  Bot, 
  GitBranch, 
  Activity, 
  Settings, 
  Play, 
  Pause,
  BarChart3,
  FolderOpen,
  Terminal,
  Monitor,
  Users
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { TaskSidebar } from "@/components/TaskSidebar";
import { TaskDetailView } from "@/components/TaskDetailView";
import { PMChatInterface } from "@/components/PMChatInterface";
import { AgentControlPanel } from "@/components/AgentControlPanel";
import type { Task, AgentStatus } from "@shared/schema";

export default function Dashboard() {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [activeView, setActiveView] = useState("tasks");
  const [chatOpen, setChatOpen] = useState(true);

  const { data: agents = [] } = useQuery<AgentStatus[]>({
    queryKey: ["/api/agents"],
  });

  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const activeAgentsCount = agents.filter(agent => agent.status === "active").length;
  const inProgressTasks = tasks.filter(task => task.status === "in_progress").length;

  const handleTaskSelect = (task: Task) => {
    setSelectedTask(task);
  };

  return (
    <div className="h-screen bg-[#0e1116] text-gray-100 flex flex-col">
      {/* Top Status Bar - Replit style */}
      <div className="h-10 bg-[#1c2128] border-b border-gray-800 flex items-center justify-between px-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Bot className="h-4 w-4 text-blue-400" />
            <span className="text-sm font-medium text-gray-200">DockDirect AgentBoard</span>
          </div>
          <Separator orientation="vertical" className="h-4 bg-gray-700" />
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1">
              <div className={`w-2 h-2 rounded-full ${activeAgentsCount > 0 ? 'bg-green-500' : 'bg-gray-500'} animate-pulse`}></div>
              <span className="text-xs text-gray-400" data-testid="agents-status">
                {activeAgentsCount}/3 agents
              </span>
            </div>
            <div className="flex items-center space-x-1">
              <Activity className="h-3 w-3 text-blue-400" />
              <span className="text-xs text-gray-400">
                {inProgressTasks} active
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setChatOpen(!chatOpen)}
            className="text-gray-400 hover:text-gray-200"
          >
            <Terminal className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-gray-200"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Left Sidebar - Replit style file explorer but for tasks */}
        <div className="w-80 bg-[#161b22] border-r border-gray-800 flex flex-col">
          {/* Sidebar Header */}
          <div className="p-4 border-b border-gray-800">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-gray-200 flex items-center">
                <FolderOpen className="h-4 w-4 mr-2" />
                Active Tasks
              </h2>
              <Badge variant="secondary" className="bg-blue-500/20 text-blue-400">
                {tasks.length}
              </Badge>
            </div>
            
            {/* Quick Agent Status */}
            <div className="grid grid-cols-3 gap-2">
              {agents.map((agent) => (
                <div
                  key={agent.type}
                  className={`p-2 rounded-md border ${
                    agent.status === "active" 
                      ? "bg-green-500/10 border-green-500/30" 
                      : "bg-gray-800/50 border-gray-700"
                  }`}
                >
                  <div className="flex items-center space-x-1">
                    <div className={`w-6 h-6 rounded flex items-center justify-center text-xs font-medium ${
                      agent.type === "Gemini" ? "bg-blue-500" :
                      agent.type === "Codex" ? "bg-green-500" : "bg-purple-500"
                    }`}>
                      {agent.type === "Gemini" ? "G" : agent.type === "Codex" ? "C" : "Cl"}
                    </div>
                    <span className="text-xs text-gray-400">{agent.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Task List */}
          <TaskSidebar 
            selectedTask={selectedTask} 
            onTaskSelect={handleTaskSelect}
            compact={true}
          />
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col">
          {/* Tab Navigation - Replit style */}
          <Tabs value={activeView} onValueChange={setActiveView} className="flex-1 flex flex-col">
            <div className="bg-[#1c2128] border-b border-gray-800">
              <TabsList className="bg-transparent border-none h-10 p-0 m-0">
                <TabsTrigger 
                  value="tasks" 
                  className="data-[state=active]:bg-[#0e1116] data-[state=active]:text-gray-100 rounded-none border-r border-gray-800 px-4"
                >
                  <Monitor className="h-4 w-4 mr-2" />
                  Task Details
                </TabsTrigger>
                <TabsTrigger 
                  value="agents"
                  className="data-[state=active]:bg-[#0e1116] data-[state=active]:text-gray-100 rounded-none border-r border-gray-800 px-4"
                >
                  <Users className="h-4 w-4 mr-2" />
                  Agents
                </TabsTrigger>
                <TabsTrigger 
                  value="metrics"
                  className="data-[state=active]:bg-[#0e1116] data-[state=active]:text-gray-100 rounded-none px-4"
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Metrics
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Tab Content */}
            <div className="flex-1 bg-[#0e1116]">
              <TabsContent value="tasks" className="m-0 h-full">
                <TaskDetailView selectedTask={selectedTask} />
              </TabsContent>
              
              <TabsContent value="agents" className="m-0 h-full">
                <AgentControlPanel />
              </TabsContent>
              
              <TabsContent value="metrics" className="m-0 h-full">
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-200 mb-4">Execution Metrics</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-[#161b22] border border-gray-800 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-gray-300 mb-2">Auto-merge Rate</h4>
                      <div className="text-2xl font-bold text-green-400">87%</div>
                    </div>
                    <div className="bg-[#161b22] border border-gray-800 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-gray-300 mb-2">Avg Quality Score</h4>
                      <div className="text-2xl font-bold text-blue-400">84</div>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>

      {/* Bottom Chat Panel - Replit console style */}
      {chatOpen && (
        <div className="h-80 bg-[#161b22] border-t border-gray-800">
          <div className="h-8 bg-[#1c2128] border-b border-gray-800 flex items-center justify-between px-4">
            <div className="flex items-center space-x-2">
              <Terminal className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-300">PM Agent Console</span>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setChatOpen(false)}
              className="text-gray-400 hover:text-gray-200 h-6 w-6 p-0"
            >
              ×
            </Button>
          </div>
          <PMChatInterface />
        </div>
      )}
    </div>
  );
}