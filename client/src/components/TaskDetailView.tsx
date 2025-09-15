import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Task, QualityMetrics } from "@shared/schema";

interface TaskDetailViewProps {
  selectedTask: Task | null;
}

export function TaskDetailView({ selectedTask }: TaskDetailViewProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: qualityMetrics } = useQuery<QualityMetrics>({
    queryKey: ["/api/tasks", selectedTask?.id, "quality"],
    enabled: !!selectedTask,
  });

  const approveMutation = useMutation({
    mutationFn: async (taskId: string) => {
      const response = await apiRequest("POST", `/api/tasks/${taskId}/approve`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/chat/messages"] });
      toast({
        title: "Task Approved",
        description: "The task has been approved and merged successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to approve task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const requestChangesMutation = useMutation({
    mutationFn: async ({ taskId, feedback }: { taskId: string; feedback?: string }) => {
      const response = await apiRequest("POST", `/api/tasks/${taskId}/request-changes`, {
        feedback,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/chat/messages"] });
      toast({
        title: "Changes Requested",
        description: "Your feedback has been sent to the agents.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to request changes. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleApproval = () => {
    if (selectedTask) {
      approveMutation.mutate(selectedTask.id);
    }
  };

  const handleChangesRequested = () => {
    if (selectedTask) {
      requestChangesMutation.mutate({ taskId: selectedTask.id });
    }
  };

  const getAgentDetails = (agent: string) => {
    switch (agent) {
      case "Gemini":
        return { color: "bg-blue-500", role: "Context Analysis" };
      case "Codex":
        return { color: "bg-green-500", role: "Code Generation" };
      case "Claude":
        return { color: "bg-purple-500", role: "Code Review" };
      default:
        return { color: "bg-gray-500", role: "Unknown" };
    }
  };

  if (!selectedTask) {
    return (
      <main className="col-span-5 bg-card rounded-xl border border-border shadow-sm flex flex-col">
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground text-sm" data-testid="no-task-selected">
            Select a task to see details
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="col-span-5 bg-card rounded-xl border border-border shadow-sm flex flex-col">
      <div className="p-6 border-b border-border">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h2 className="text-xl font-semibold mb-2" data-testid="task-title">
              {selectedTask.title}
            </h2>
            <p className="text-sm text-muted-foreground mb-3" data-testid="task-description">
              {selectedTask.notes}
            </p>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-xs text-muted-foreground">Branch:</span>
                <code className="text-xs bg-muted px-2 py-1 rounded font-mono" data-testid="task-branch">
                  {selectedTask.branch}
                </code>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-muted-foreground">Execution Quality:</span>
                <span className="text-xs font-semibold text-foreground" data-testid="execution-quality">
                  {selectedTask.execQuality > 0 ? `${selectedTask.execQuality}%` : "--%"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Agent Coordination Section */}
        <div className="bg-muted/30 rounded-lg p-4 mb-6">
          <h3 className="text-sm font-medium mb-3">Agent Coordination</h3>
          <div className="grid grid-cols-3 gap-4">
            {selectedTask.agents.map((agent) => {
              const agentDetails = getAgentDetails(agent);
              return (
                <div key={agent} className="flex items-center space-x-2">
                  <div className={`w-8 h-8 ${agentDetails.color} rounded-lg flex items-center justify-center`}>
                    <span className="text-white text-xs font-medium">
                      {agent === "Gemini" ? "G" : agent === "Codex" ? "C" : "Cl"}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-medium">{agent}</p>
                    <p className="text-xs text-muted-foreground">{agentDetails.role}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex-1 p-6 overflow-y-auto">
        {/* Before/After Visuals */}
        {selectedTask.visuals.before || selectedTask.visuals.after ? (
          <div className="mb-6">
            <h3 className="text-sm font-medium mb-3">Visual Changes</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-2">Before</p>
                <div className="border border-border rounded-lg p-4 bg-muted/20">
                  <div className="bg-white border border-gray-300 p-4 dark:bg-gray-900 dark:border-gray-700">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-12 h-12 bg-gray-300 rounded dark:bg-gray-600"></div>
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-gray-100">Acme Shipping Co.</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Premium Carrier</p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 mb-3 dark:text-gray-300">Standard shipping rates apply</p>
                    <button className="bg-blue-600 text-white px-4 py-2 text-sm">Select Carrier</button>
                  </div>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-2">After</p>
                <div className="border border-border rounded-lg p-4 bg-muted/20">
                  <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm dark:bg-gray-900 dark:border-gray-700">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                        <span className="text-white text-sm">🚢</span>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-gray-100">Acme Shipping Co.</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Premium Carrier</p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 mb-4 dark:text-gray-300">Standard shipping rates apply. Fast, reliable delivery.</p>
                    <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 text-sm rounded-lg transition-colors">
                      Select Carrier
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Quality Metrics */}
        {qualityMetrics && (
          <div className="mb-6">
            <h3 className="text-sm font-medium mb-3">Quality Breakdown</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Tests</span>
                <div className="flex items-center space-x-2">
                  <Progress value={qualityMetrics.tests} className="w-20" />
                  <span className="text-xs font-medium w-8">{qualityMetrics.tests}%</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Visual</span>
                <div className="flex items-center space-x-2">
                  <Progress value={qualityMetrics.visual} className="w-20" />
                  <span className="text-xs font-medium w-8">{qualityMetrics.visual}%</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Performance</span>
                <div className="flex items-center space-x-2">
                  <Progress value={qualityMetrics.performance} className="w-20" />
                  <span className="text-xs font-medium w-8">{qualityMetrics.performance}%</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Security</span>
                <div className="flex items-center space-x-2">
                  <Progress value={qualityMetrics.security} className="w-20" />
                  <span className="text-xs font-medium w-8">{qualityMetrics.security}%</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">UX</span>
                <div className="flex items-center space-x-2">
                  <Progress value={qualityMetrics.ux} className="w-20" />
                  <span className="text-xs font-medium w-8">{qualityMetrics.ux}%</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Bar */}
      <div className="p-6 border-t border-border bg-muted/20">
        <div className="flex items-center justify-between">
          {selectedTask.pr ? (
            <Button
              variant="link"
              asChild
              className="text-primary hover:text-primary/80 p-0"
              data-testid="view-pr-link"
            >
              <a href={selectedTask.pr} target="_blank" rel="noopener noreferrer">
                <Github className="h-4 w-4 mr-1" />
                View PR
                <ExternalLink className="h-3 w-3 ml-1" />
              </a>
            </Button>
          ) : (
            <div></div>
          )}
          <div className="flex items-center space-x-3">
            <Button
              variant="secondary"
              onClick={handleChangesRequested}
              disabled={requestChangesMutation.isPending}
              data-testid="request-changes-button"
            >
              Request Changes
            </Button>
            <Button
              onClick={handleApproval}
              disabled={approveMutation.isPending}
              data-testid="approve-button"
            >
              Approve & Merge
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
