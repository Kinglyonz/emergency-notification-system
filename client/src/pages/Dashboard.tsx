import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import DashboardLayout from "@/components/DashboardLayout";
import { MessageSquare, Send, History, Users, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  
  // Fetch real stats from API
  const { data: statsData } = trpc.messages.stats.useQuery();

  const stats = [
    { 
      label: "Messages Sent", 
      value: statsData?.totalMessages?.toString() || "0", 
      icon: Send, 
      color: "from-red-500 to-red-600" 
    },
    { 
      label: "Recipients Reached", 
      value: statsData?.totalRecipients?.toString() || "0", 
      icon: Users, 
      color: "from-orange-500 to-orange-600" 
    },
    { 
      label: "Delivery Rate", 
      value: statsData?.deliveryRate ? `${statsData.deliveryRate}%` : "—", 
      icon: MessageSquare, 
      color: "from-yellow-500 to-yellow-600" 
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 rounded-2xl p-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">
                Welcome back, {user?.name?.split(" ")[0]}!
              </h1>
              <p className="text-lg text-muted-foreground">
                Connect with state and local representatives for schools in Prince George's County.
              </p>
            </div>
            <Button
              onClick={() => setLocation("/compose")}
              size="lg"
              className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2 whitespace-nowrap"
            >
              <MessageSquare className="w-5 h-5" />
              New Message
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {stats.map((stat, idx) => (
            <Card key={idx} className="border-border/60 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                    <p className="text-3xl font-bold text-foreground mt-2">{stat.value}</p>
                  </div>
                  <div className={`h-12 w-12 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Compose Message Card */}
          <Card className="border-border/60 shadow-sm hover:shadow-md transition-all hover:border-primary/40 cursor-pointer group">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-primary" />
                    Compose Message
                  </CardTitle>
                  <CardDescription className="mt-2">
                    Create and send a new message to representatives
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => setLocation("/compose")}
                variant="outline"
                className="w-full border-border/60 hover:bg-primary/5 group-hover:border-primary/40"
              >
                Get Started
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </CardContent>
          </Card>

          {/* Message History Card */}
          <Card className="border-border/60 shadow-sm hover:shadow-md transition-all hover:border-primary/40 cursor-pointer group">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <History className="w-5 h-5 text-primary" />
                    Message History
                  </CardTitle>
                  <CardDescription className="mt-2">
                    View your sent messages and delivery status
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => setLocation("/history")}
                variant="outline"
                className="w-full border-border/60 hover:bg-primary/5 group-hover:border-primary/40"
              >
                View History
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* How It Works */}
        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle>How ENS Works</CardTitle>
            <CardDescription>Get started in 4 simple steps</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  step: "1",
                  title: "Select a School",
                  description: "Choose a Prince George's County school",
                },
                {
                  step: "2",
                  title: "Review Representatives",
                  description: "See all local and state representatives for that school",
                },
                {
                  step: "3",
                  title: "Compose Message",
                  description: "Write your message and choose email or SMS",
                },
                {
                  step: "4",
                  title: "Send & Track",
                  description: "Send to all representatives and track delivery",
                },
              ].map((item, idx) => (
                <div key={idx} className="relative">
                  <div className="flex flex-col items-center text-center">
                    <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold mb-3">
                      {item.step}
                    </div>
                    <h3 className="font-semibold text-foreground mb-1">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </div>
                  {idx < 3 && (
                    <div className="hidden lg:block absolute top-5 -right-3 w-6 h-0.5 bg-gradient-to-r from-primary to-transparent"></div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Info Section */}
        <Card className="border-border/60 shadow-sm bg-card/50">
          <CardHeader>
            <CardTitle className="text-lg">About ENS</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 bg-background rounded-lg border border-border/40">
                <p className="text-sm font-medium text-muted-foreground mb-1">Total Schools</p>
                <p className="text-2xl font-bold text-foreground">40+</p>
              </div>
              <div className="p-4 bg-background rounded-lg border border-border/40">
                <p className="text-sm font-medium text-muted-foreground mb-1">Total Representatives</p>
                <p className="text-2xl font-bold text-foreground">112+</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Emergency Notification System (ENS) connects you with state senators, state delegates, and municipal officials based on your school's location in Prince George's County.
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
