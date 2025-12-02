import { Switch, Route, Redirect } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth";
import Dashboard from "@/pages/dashboard";
import HealthPage from "@/pages/health";
import AnimalDetailsPage from "@/pages/animal-details";
import AnimalsPage from "@/pages/animals";
import SettingsPage from "@/pages/settings";
import { useStore } from "@/lib/store";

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
        {isAuthenticated ? <Dashboard /> : <Redirect to="/login" />}
      </Route>

      <Route path="/animals">
         {isAuthenticated ? <AnimalsPage /> : <Redirect to="/login" />}
      </Route>

      <Route path="/animals/:id">
         {isAuthenticated ? <AnimalDetailsPage /> : <Redirect to="/login" />}
      </Route>

      <Route path="/health">
         {isAuthenticated ? <HealthPage /> : <Redirect to="/login" />}
      </Route>

      <Route path="/settings">
         {isAuthenticated ? <SettingsPage /> : <Redirect to="/login" />}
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
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
