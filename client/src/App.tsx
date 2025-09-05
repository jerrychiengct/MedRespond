import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import NotFound from "@/pages/not-found";
import NetworkStatus from "@/components/NetworkStatus";
import BasicMedicalNotesSelection from "@/pages/BasicMedicalNotesSelection";
import AdultMedicalNotes from "@/pages/AdultMedicalNotes";
import PediatricMedicalNotes from "@/pages/PediatricMedicalNotes";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/basic-medical-notes" component={BasicMedicalNotesSelection} />
      <Route path="/adult-medical-notes" component={AdultMedicalNotes} />
      <Route path="/pediatric-medical-notes" component={PediatricMedicalNotes} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <NetworkStatus />
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
