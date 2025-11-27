import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, MapPin, Zap } from "lucide-react";
import { useState } from "react";

interface LocationAlert {
  location: string;
  averageSpend: number;
  lastVisit: string;
  todayAlert?: string;
  savings?: number;
}

export default function SpendingInterceptor() {
  const [currentLocation, setCurrentLocation] = useState("Home");

  const locationData: { [key: string]: LocationAlert } = {
    "Food Court": {
      location: "Food Court",
      averageSpend: 450,
      lastVisit: "2 days ago",
      todayAlert: "You usually spend ₹450 here. Skip dessert today → save ₹120",
      savings: 120,
    },
    "Shopping Mall": {
      location: "Shopping Mall",
      averageSpend: 2500,
      lastVisit: "1 week ago",
      todayAlert: "Alert: You've crossed your shopping budget. 3 shops nearby have sales going on.",
      savings: 0,
    },
    Zomato: {
      location: "Zomato App Open",
      averageSpend: 350,
      lastVisit: "Today",
      todayAlert: "You already ordered twice today (₹700). Save ₹200 by cooking at home.",
      savings: 200,
    },
    "Gym Area": {
      location: "Gym Area",
      averageSpend: 200,
      lastVisit: "3 days ago",
      todayAlert: "Great! You're at the gym. Your spending here is healthy.",
      savings: 0,
    },
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-spending-interceptor">Context-Aware Spending Interceptor</h1>
        <p className="text-muted-foreground mt-2">AI knows your location & alerts you before you overspend</p>
      </div>

      {/* Current Location Alert */}
      <Alert className="border-blue-300 bg-blue-50 dark:bg-blue-950">
        <MapPin className="h-4 w-4 text-blue-600" />
        <AlertDescription className="mt-2">
          <p className="font-semibold">📍 Your Current Location: {currentLocation}</p>
          <p className="text-sm mt-1">GPS-enabled smart spending protection active</p>
        </AlertDescription>
      </Alert>

      {/* Location-Based Alerts */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Smart Location Alerts</h2>
        {Object.values(locationData).map((location) => (
          <Card key={location.location} data-testid={`location-alert-${location.location.toLowerCase().replace(/\s/g, '-')}`}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    {location.location}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">Last visit: {location.lastVisit}</p>
                </div>
                <Badge variant="secondary">Avg: ₹{location.averageSpend}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Alert Message */}
              {location.todayAlert && (
                <Alert className="border-yellow-300 bg-yellow-50 dark:bg-yellow-950">
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  <AlertDescription className="mt-2">
                    <p className="text-sm">{location.todayAlert}</p>
                  </AlertDescription>
                </Alert>
              )}

              {/* Savings Opportunity */}
              {location.savings && location.savings > 0 && (
                <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950">
                  <p className="font-semibold text-green-700 dark:text-green-300">
                    💰 Potential savings: ₹{location.savings}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* How It Works */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            How Context-Aware Interceptor Works
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="space-y-2">
            <p className="font-semibold">🎯 Real-Time Location Detection</p>
            <p className="text-muted-foreground">Monitors where you are and what apps you're using</p>
          </div>
          <div className="space-y-2">
            <p className="font-semibold">📊 Pattern Analysis</p>
            <p className="text-muted-foreground">Knows your average spending at each location</p>
          </div>
          <div className="space-y-2">
            <p className="font-semibold">⚠️ Smart Warnings</p>
            <p className="text-muted-foreground">Alerts you BEFORE you overspend</p>
          </div>
          <div className="space-y-2">
            <p className="font-semibold">💡 Suggestions</p>
            <p className="text-muted-foreground">Provides alternatives and healthier options nearby</p>
          </div>
        </CardContent>
      </Card>

      {/* Blocked Locations */}
      <Card>
        <CardHeader>
          <CardTitle>High-Risk Locations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950">
            <div className="flex justify-between items-center">
              <span className="font-semibold">Amazon.in</span>
              <Badge variant="destructive">₹5,200 avg spend</Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1">You usually buy impulsively here</p>
          </div>
          <div className="p-3 rounded-lg bg-orange-50 dark:bg-orange-950">
            <div className="flex justify-between items-center">
              <span className="font-semibold">Instagram + Ads</span>
              <Badge variant="outline">Trigger for shopping</Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Social media leads to 30% more spending</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
