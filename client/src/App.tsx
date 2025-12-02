import { Switch, Route, Redirect } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth";
import Dashboard from "@/pages/dashboard";
import HealthPage from "@/pages/health";
import ReportsPage from "@/pages/reports"; // Import ReportsPage
import AnimalDetailsPage from "@/pages/animal-details";
import AnimalsPage from "@/pages/animals";
import SettingsPage from "@/pages/settings";
import { useStore } from "@/lib/store";
import SyncIndicator from "@/components/sync-indicator"; // Import SyncIndicator
import ErrorBoundary from "@/components/error-boundary"; // Import ErrorBoundary

function PrivateRoute({ component: Component, ...rest }: any) {
  const isAuthenticated = useStore(state => state.isAuthenticated);
  return isAuthenticated ? <Component {...rest} /> : <Redirect to="/login" />;
}

function Router() {
  const isAuthenticated = useStore(state => state.isAuthenticated);

  return (
    <Switch>
      <Route path="/login">
        {isAuthenticated ? <Redirect to="/" /> : <AuthPage />}
      </Route>

      <Route path="/">
        {isAuthenticated ? (
          <ErrorBoundary>
            <Dashboard />
          </ErrorBoundary>
        ) : (
          <Redirect to="/login" />
        )}
      </Route>

      <Route path="/animals">
         {isAuthenticated ? (
           <ErrorBoundary>
             <AnimalsPage />
           </ErrorBoundary>
         ) : (
           <Redirect to="/login" />
         )}
      </Route>

      <Route path="/animals/:id">
         {isAuthenticated ? (
           <ErrorBoundary>
             <AnimalDetailsPage />
           </ErrorBoundary>
         ) : (
           <Redirect to="/login" />
         )}
      </Route>

      <Route path="/health">
         {isAuthenticated ? (
           <ErrorBoundary>
             <HealthPage />
           </ErrorBoundary>
         ) : (
           <Redirect to="/login" />
         )}
      </Route>

      <Route path="/reports"> {/* Add Reports route */}
         {isAuthenticated ? (
           <ErrorBoundary>
             <ReportsPage />
           </ErrorBoundary>
         ) : (
           <Redirect to="/login" />
         )}
      </Route>

      <Route path="/settings">
         {isAuthenticated ? (
           <ErrorBoundary>
             <SettingsPage />
           </ErrorBoundary>
         ) : (
           <Redirect to="/login" />
         )}
      </Route>

      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router />
      <SyncIndicator /> {/* Add SyncIndicator */}
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;