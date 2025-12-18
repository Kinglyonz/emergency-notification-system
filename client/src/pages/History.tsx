import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { Loader2, ArrowLeft, Mail, MessageSquare, Download } from "lucide-react";
import { format } from "date-fns";

export default function History() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();

  // Fetch user messages
  const { data: messages, isLoading } = trpc.messages.list.useQuery();
  const { data: exportData, refetch: refetchExport } = trpc.messages.export.useQuery(undefined, { enabled: false });

  // CSV export function
  const handleExport = async () => {
    const result = await refetchExport();
    if (!result.data || result.data.length === 0) {
      alert("No messages to export");
      return;
    }

    // Create CSV content
    const headers = ["Date", "School", "Subject", "Type", "Recipients", "Status"];
    const rows = result.data.map((msg: any) => [
      format(new Date(msg.createdAt), "yyyy-MM-dd HH:mm:ss"),
      msg.schoolName,
      msg.subject,
      msg.messageType.toUpperCase(),
      msg.recipientCount.toString(),
      msg.status,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(",")),
    ].join("\n");

    // Download CSV
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `message-history-${format(new Date(), "yyyy-MM-dd")}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/dashboard")}
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Message History</h1>
              <p className="text-muted-foreground">View your sent messages and delivery status</p>
            </div>
          </div>
          {messages && messages.length > 0 && (
            <Button onClick={handleExport} variant="outline" className="gap-2">
              <Download className="w-4 h-4" />
              Export to CSV
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : messages && messages.length > 0 ? (
          <div className="space-y-4">
            {messages.map((message) => (
              <Card 
                key={message.id} 
                className="hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => navigate(`/history/${message.id}`)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        {message.messageType === "email" ? (
                          <Mail className="w-4 h-4 text-blue-500" />
                        ) : (
                          <MessageSquare className="w-4 h-4 text-green-500" />
                        )}
                        <CardTitle className="text-lg">{message.subject}</CardTitle>
                      </div>
                      <CardDescription>
                        School ID {message.schoolId} • {message.messageType.toUpperCase()}
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-semibold">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            message.status === "sent"
                              ? "bg-green-100 text-green-800"
                              : message.status === "failed"
                              ? "bg-red-100 text-red-800"
                              : message.status === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {message.status.charAt(0).toUpperCase() + message.status.slice(1)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        {format(new Date(message.createdAt), "MMM d, yyyy h:mm a")}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-2">{message.content}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center h-64">
              <MessageSquare className="w-12 h-12 text-muted-foreground mb-4" />
              <p className="text-lg font-semibold mb-2">No messages yet</p>
              <p className="text-muted-foreground mb-4">Start by composing your first message</p>
              <Button onClick={() => navigate("/compose")}>
                Compose Message
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
