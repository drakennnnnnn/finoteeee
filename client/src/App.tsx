import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider } from "@/contexts/ThemeProvider";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import NotFound from "@/pages/not-found";
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import Dashboard from "@/pages/Dashboard";
import Transactions from "@/pages/Transactions";
import Subscriptions from "@/pages/Subscriptions";
import Alerts from "@/pages/Alerts";
import Chat from "@/pages/Chat";
import Settings from "@/pages/Settings";
import PriceTracker from "@/pages/PriceTracker";
import RegretTracker from "@/pages/RegretTracker";
import Goals from "@/pages/Goals";
import Analytics from "@/pages/Analytics";
import BillNegotiator from "@/pages/BillNegotiator";
import Leaderboard from "@/pages/Leaderboard";
import WealthRoadmap from "@/pages/WealthRoadmap";
import ReceiptReader from "@/pages/ReceiptReader";
import FraudDetector from "@/pages/FraudDetector";
import PersonalityProfile from "@/pages/PersonalityProfile";
import HabitCorrection from "@/pages/HabitCorrection";
import FinancialStoryTeller from "@/pages/FinancialStoryTeller";
import FinancialTwin from "@/pages/FinancialTwin";
import EmotionalSpending from "@/pages/EmotionalSpending";
import PeerComparison from "@/pages/PeerComparison";
import TimeValueTracker from "@/pages/TimeValueTracker";
import AddictionDetector from "@/pages/AddictionDetector";
import GoalSolver from "@/pages/GoalSolver";
import AutonomousAgent from "@/pages/AutonomousAgent";
import SpendingInterceptor from "@/pages/SpendingInterceptor";
import MultiplayerFinance from "@/pages/MultiplayerFinance";
import AutoPilot from "@/pages/AutoPilot";
import SocialComparison from "@/pages/SocialComparison";
import WealthDNAScore from "@/pages/WealthDNAScore";

function AuthRoutes() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/" component={Login} />
    </Switch>
  );
}

function AppRoutes() {
  return (
    <Switch>
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/transactions" component={Transactions} />
      <Route path="/subscriptions" component={Subscriptions} />
      <Route path="/alerts" component={Alerts} />
      <Route path="/price-tracker" component={PriceTracker} />
      <Route path="/regret-tracker" component={RegretTracker} />
      <Route path="/goals" component={Goals} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/bill-negotiator" component={BillNegotiator} />
      <Route path="/leaderboard" component={Leaderboard} />
      <Route path="/wealth-roadmap" component={WealthRoadmap} />
      <Route path="/receipt-reader" component={ReceiptReader} />
      <Route path="/fraud-detector" component={FraudDetector} />
      <Route path="/personality" component={PersonalityProfile} />
      <Route path="/habits" component={HabitCorrection} />
      <Route path="/storyteller" component={FinancialStoryTeller} />
      <Route path="/financial-twin" component={FinancialTwin} />
      <Route path="/emotional-spending" component={EmotionalSpending} />
      <Route path="/peer-comparison" component={PeerComparison} />
      <Route path="/time-value" component={TimeValueTracker} />
      <Route path="/addiction-detector" component={AddictionDetector} />
      <Route path="/goal-solver" component={GoalSolver} />
      <Route path="/autonomous-agent" component={AutonomousAgent} />
      <Route path="/spending-interceptor" component={SpendingInterceptor} />
      <Route path="/multiplayer-finance" component={MultiplayerFinance} />
      <Route path="/autopilot" component={AutoPilot} />
      <Route path="/social-comparison" component={SocialComparison} />
      <Route path="/wealth-dna" component={WealthDNAScore} />
      <Route path="/chat" component={Chat} />
      <Route path="/settings" component={Settings} />
      <Route path="/" component={Dashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function MainLayout() {
  const [location] = useLocation();
  const isAuthPage = location === "/login" || location === "/register";

  if (isAuthPage) {
    return <AuthRoutes />;
  }

  const style = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <ProtectedRoute>
      <SidebarProvider style={style as React.CSSProperties}>
        <div className="flex h-screen w-full">
          <AppSidebar />
          <div className="flex flex-col flex-1 overflow-hidden">
            <header className="flex items-center justify-between p-4 border-b">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <ThemeToggle />
            </header>
            <main className="flex-1 overflow-y-auto">
              <AppRoutes />
            </main>
          </div>
        </div>
      </SidebarProvider>
    </ProtectedRoute>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <MainLayout />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
