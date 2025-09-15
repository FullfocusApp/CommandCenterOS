import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Star, AlertTriangle, Bug, Info, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Task, SeverityLevel } from "@shared/schema";

interface RequestChangesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task | null;
}

export function RequestChangesModal({ open, onOpenChange, task }: RequestChangesModalProps) {
  const [rating, setRating] = useState<number>(0);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [severity, setSeverity] = useState<SeverityLevel | "">("");
  const [feedback, setFeedback] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const requestChangesMutation = useMutation({
    mutationFn: async ({ taskId, rating, severity, feedback }: { 
      taskId: string; 
      rating: number; 
      severity: SeverityLevel; 
      feedback: string 
    }) => {
      const response = await apiRequest("POST", `/api/tasks/${taskId}/request-changes`, {
        rating,
        severity,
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
      handleClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to request changes. Please try again.",
        variant: "destructive",
      });
    },
  });

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (rating === 0) {
      newErrors.rating = "Please select a rating";
    }

    if (!severity) {
      newErrors.severity = "Please select a severity level";
    }

    if (!feedback.trim()) {
      newErrors.feedback = "Feedback is required";
    } else if (feedback.trim().length < 10) {
      newErrors.feedback = "Feedback must be at least 10 characters";
    } else if (feedback.trim().length > 300) {
      newErrors.feedback = "Feedback must not exceed 300 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!task) return;

    if (validateForm()) {
      requestChangesMutation.mutate({
        taskId: task.id,
        rating,
        severity: severity as SeverityLevel,
        feedback: feedback.trim(),
      });
    }
  };

  const handleClose = () => {
    setRating(0);
    setHoveredRating(0);
    setSeverity("");
    setFeedback("");
    setErrors({});
    onOpenChange(false);
  };

  const getSeverityDetails = (level: SeverityLevel) => {
    switch (level) {
      case "critical":
        return {
          icon: AlertTriangle,
          color: "text-red-500",
          bgColor: "bg-red-50 dark:bg-red-900/20",
          borderColor: "border-red-200 dark:border-red-800",
          description: "Blocking issues that prevent functionality"
        };
      case "major":
        return {
          icon: Bug,
          color: "text-orange-500",
          bgColor: "bg-orange-50 dark:bg-orange-900/20",
          borderColor: "border-orange-200 dark:border-orange-800",
          description: "Significant issues affecting user experience"
        };
      case "minor":
        return {
          icon: Info,
          color: "text-blue-500",
          bgColor: "bg-blue-50 dark:bg-blue-900/20",
          borderColor: "border-blue-200 dark:border-blue-800",
          description: "Small improvements or non-critical fixes"
        };
      case "cosmetic":
        return {
          icon: Palette,
          color: "text-purple-500",
          bgColor: "bg-purple-50 dark:bg-purple-900/20",
          borderColor: "border-purple-200 dark:border-purple-800",
          description: "Visual or style improvements"
        };
    }
  };

  const getRatingText = (value: number) => {
    switch (value) {
      case 1: return "Needs major improvements";
      case 2: return "Below expectations";
      case 3: return "Meets basic requirements";
      case 4: return "Good work";
      case 5: return "Excellent work";
      default: return "";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]" data-testid="request-changes-modal">
        <DialogHeader>
          <DialogTitle>Request Changes</DialogTitle>
          <DialogDescription>
            Rate the current implementation and provide specific feedback for the agents.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Rating Section */}
          <div className="space-y-2">
            <Label htmlFor="rating" className="text-sm font-medium">
              Rating <span className="text-red-500">*</span>
            </Label>
            <div className="flex items-center space-x-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className="p-1 rounded transition-colors hover:bg-muted"
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  onClick={() => setRating(star)}
                  data-testid={`star-${star}`}
                >
                  <Star
                    className={`h-6 w-6 transition-colors ${
                      star <= (hoveredRating || rating)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
              {(hoveredRating || rating) > 0 && (
                <span className="ml-3 text-sm text-muted-foreground">
                  {getRatingText(hoveredRating || rating)}
                </span>
              )}
            </div>
            {errors.rating && (
              <p className="text-sm text-red-500" data-testid="rating-error">
                {errors.rating}
              </p>
            )}
          </div>

          {/* Severity Section */}
          <div className="space-y-2">
            <Label htmlFor="severity" className="text-sm font-medium">
              Severity <span className="text-red-500">*</span>
            </Label>
            <Select value={severity} onValueChange={(value) => setSeverity(value as SeverityLevel)} data-testid="severity-select">
              <SelectTrigger className={errors.severity ? "border-red-500" : ""}>
                <SelectValue placeholder="Select severity level" />
              </SelectTrigger>
              <SelectContent>
                {(["critical", "major", "minor", "cosmetic"] as const).map((level) => {
                  const details = getSeverityDetails(level);
                  const Icon = details.icon;
                  return (
                    <SelectItem key={level} value={level} data-testid={`severity-${level}`}>
                      <div className="flex items-center space-x-2">
                        <Icon className={`h-4 w-4 ${details.color}`} />
                        <div>
                          <div className="font-medium capitalize">{level}</div>
                          <div className="text-xs text-muted-foreground">
                            {details.description}
                          </div>
                        </div>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            {errors.severity && (
              <p className="text-sm text-red-500" data-testid="severity-error">
                {errors.severity}
              </p>
            )}
          </div>

          {/* Feedback Section */}
          <div className="space-y-2">
            <Label htmlFor="feedback" className="text-sm font-medium">
              Feedback <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="feedback"
              placeholder="Describe the specific changes needed..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              className={`resize-none ${errors.feedback ? "border-red-500" : ""}`}
              rows={4}
              data-testid="feedback-textarea"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Minimum 10 characters required</span>
              <span className={feedback.length > 300 ? "text-red-500" : ""}>
                {feedback.length}/300
              </span>
            </div>
            {errors.feedback && (
              <p className="text-sm text-red-500" data-testid="feedback-error">
                {errors.feedback}
              </p>
            )}
          </div>

          {/* Summary */}
          {rating > 0 && severity && feedback.trim().length >= 10 && (
            <div 
              className={`p-3 rounded-lg border ${
                severity ? getSeverityDetails(severity as SeverityLevel).bgColor : ""
              } ${
                severity ? getSeverityDetails(severity as SeverityLevel).borderColor : ""
              }`}
            >
              <div className="text-sm">
                <div className="font-medium mb-1">Review Summary</div>
                <div className="space-y-1 text-muted-foreground">
                  <div>Rating: {rating}/5 stars - {getRatingText(rating)}</div>
                  <div>Severity: {severity && (
                    <span className="capitalize">{severity}</span>
                  )}</div>
                  <div>Feedback: {feedback.trim().length} characters</div>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="space-x-2">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={requestChangesMutation.isPending}
            data-testid="cancel-button"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={requestChangesMutation.isPending}
            data-testid="submit-changes-button"
          >
            {requestChangesMutation.isPending ? "Submitting..." : "Submit Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}