import {
  LayoutDashboard,
  ArrowDownUp,
  CreditCard,
  Bell,
  MessageCircle,
  Settings,
  LogOut,
  TrendingUp,
  AlertTriangle,
  Target,
  BarChart3,
  Zap,
  Trophy,
  Compass,
  Receipt,
  Shield,
  User,
  Flame,
  BookOpen,
  Brain,
  Heart,
  Users,
  Clock,
  AlertOctagon,
  Calculator,
  Cpu,
  MapPin,
  Handshake,
  Wand2,
  BarChart2,
  Dna
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const menuItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Transactions",
    url: "/transactions",
    icon: ArrowDownUp,
  },
  {
    title: "Subscriptions",
    url: "/subscriptions",
    icon: CreditCard,
  },
  {
    title: "Alerts",
    url: "/alerts",
    icon: Bell,
  },
  {
    title: "Price Tracker",
    url: "/price-tracker",
    icon: TrendingUp,
  },
  {
    title: "Regret Tracker",
    url: "/regret-tracker",
    icon: AlertTriangle,
  },
  {
    title: "Goals",
    url: "/goals",
    icon: Target,
  },
  {
    title: "Analytics",
    url: "/analytics",
    icon: BarChart3,
  },
  {
    title: "Bill Negotiator",
    url: "/bill-negotiator",
    icon: Zap,
  },
  {
    title: "Leaderboard",
    url: "/leaderboard",
    icon: Trophy,
  },
  {
    title: "Wealth Roadmap",
    url: "/wealth-roadmap",
    icon: Compass,
  },
  {
    title: "Receipt Reader",
    url: "/receipt-reader",
    icon: Receipt,
  },
  {
    title: "Fraud Detector",
    url: "/fraud-detector",
    icon: Shield,
  },
  {
    title: "Personality Profile",
    url: "/personality",
    icon: User,
  },
  {
    title: "Habit Correction",
    url: "/habits",
    icon: Flame,
  },
  {
    title: "Financial Stories",
    url: "/storyteller",
    icon: BookOpen,
  },
  {
    title: "Financial Twin",
    url: "/financial-twin",
    icon: Brain,
  },
  {
    title: "Emotional Spending",
    url: "/emotional-spending",
    icon: Heart,
  },
  {
    title: "Peer Comparison",
    url: "/peer-comparison",
    icon: Users,
  },
  {
    title: "Time Value Tracker",
    url: "/time-value",
    icon: Clock,
  },
  {
    title: "Addiction Detector",
    url: "/addiction-detector",
    icon: AlertOctagon,
  },
  {
    title: "Goal Solver",
    url: "/goal-solver",
    icon: Calculator,
  },
  {
    title: "Autonomous Agent",
    url: "/autonomous-agent",
    icon: Cpu,
  },
  {
    title: "Spending Interceptor",
    url: "/spending-interceptor",
    icon: MapPin,
  },
  {
    title: "Multiplayer Finance",
    url: "/multiplayer-finance",
    icon: Handshake,
  },
  {
    title: "Auto-Pilot",
    url: "/autopilot",
    icon: Wand2,
  },
  {
    title: "Social Comparison",
    url: "/social-comparison",
    icon: BarChart2,
  },
  {
    title: "Wealth DNA Score™",
    url: "/wealth-dna",
    icon: Dna,
  },
  {
    title: "AI Assistant",
    url: "/chat",
    icon: MessageCircle,
  },
];

export function AppSidebar() {
  const [location, setLocation] = useLocation();
  const { user, signOut } = useAuth();

  const getUserInitials = () => {
    if (user?.displayName) {
      return user.displayName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase();
    }
    return user?.email?.[0].toUpperCase() || "U";
  };

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-lg font-bold px-4 py-6">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">F</span>
              </div>
              Finote
            </div>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={`link-${item.title.toLowerCase().replace(" ", "-")}`}
                  >
                    <a href={item.url} onClick={(e) => { e.preventDefault(); setLocation(item.url); }}>
                      <item.icon />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <a href="/settings" onClick={(e) => { e.preventDefault(); setLocation("/settings"); }} data-testid="link-settings">
                <Settings />
                <span>Settings</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={signOut} data-testid="button-signout">
              <LogOut />
              <span>Sign Out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="p-4 border-t">
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user?.photoURL || undefined} />
              <AvatarFallback>{getUserInitials()}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate" data-testid="text-user-name">
                {user?.displayName || "User"}
              </p>
              <p className="text-xs text-muted-foreground truncate" data-testid="text-user-email">
                {user?.email}
              </p>
            </div>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
