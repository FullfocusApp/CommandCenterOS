import { Switch, Route, useLocation } from "wouter";
import { useEffect } from "react";
import Dashboard from "@/pages/dashboard";
import NotFound from "@/pages/not-found";
import { useAuth } from "@/app/auth/AuthProvider";
import { LoginPage } from "@/features/auth/LoginPage";
import { OS } from "@/os/OS";

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground">
      <p>Loading workspace�</p>
    </div>
  );
}

export function AppRouter() {
  const { user, isLoading } = useAuth();
  const [location, navigate] = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/login");
    }
  }, [isLoading, user, navigate]);

  useEffect(() => {
    if (!isLoading && user && location === "/login") {
      navigate("/");
    }
  }, [isLoading, user, location, navigate]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return (
      <Switch>
        <Route path="/login" component={LoginPage} />
        <Route component={LoginPage} />
      </Switch>
    );
  }

  return (
    <Switch>
      <Route path="/" component={OS} />
      <Route path="/dashboard" component={Dashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}
