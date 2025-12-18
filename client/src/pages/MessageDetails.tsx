import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useLocation, useRoute } from "wouter";
import { Loader2, ArrowLeft, Mail, MessageSquare, Users, School, CheckCircle2, XCircle, Clock } from "lucide-react";
import { format } from "date-fns";

export default function MessageDetails() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();
  const [match, params] = useRoute("/history/:id");

  const messageId = params?.id ? parseInt(params.id) : undefined;

  // Fetch message details
  const { data: message, isLoading } = trpc.messages.getById.useQuery(
    { id: messageId! },
    { enabled: !!messageId }
  );

  // Fetch school details
  const { data: school } = trpc.schools.getById.useQuery(
    { id: message?.schoolId! },
    { enabled: !!message?.schoolId }
  );

  // Fetch recipients for this message
  const { data: recipients } = trpc.messages.getRecipients.useQuery(
    { messageId: messageId! },
    { enabled: !!messageId }
  );

  if (loading || isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  if (!message) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/history")}
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Message Not Found</h1>
            </div>
          </div>
          <Card>
            <CardContent className="flex flex-col items-center justify-center h-64">
              <p className="text-muted-foreground">The message you're looking for doesn't exist.</p>
              <Button onClick={() => navigate("/history")} className="mt-4">
                Back to History
              </Button>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  const recipientCount = recipients?.length || 0;
  const sentCount = recipients?.filter((r: any) => r.status === 'sent').length || 0;
  const failedCount = recipients?.filter((r: any) => r.status === 'failed').length || 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/history")}
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight">Message Details</h1>
            <p className="text-muted-foreground">View complete message information and delivery status</p>
          </div>
          <div>
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                message.status === "sent"
                  ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
                  : message.status === "failed"
                  ? "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400"
                  : message.status === "pending"
                  ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400"
                  : "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400"
              }`}
            >
              {message.status.charAt(0).toUpperCase() + message.status.slice(1)}
            </span>
          </div>
        </div>

        {/* Message Info Card */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  {message.messageType === "email" ? (
                    <Mail className="w-5 h-5 text-blue-500" />
                  ) : (
                    <MessageSquare className="w-5 h-5 text-green-500" />
                  )}
                  <CardTitle className="text-2xl">{message.subject}</CardTitle>
                </div>
                <CardDescription className="mt-2">
                  Sent on {format(new Date(message.createdAt), "MMMM d, yyyy 'at' h:mm a")}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* School Information */}
            {school && (
              <div className="bg-muted/50 p-4 rounded-lg border border-border/40">
                <div className="flex items-center gap-2 mb-2">
                  <School className="w-4 h-4 text-primary" />
                  <p className="text-sm font-semibold text-foreground">School</p>
                </div>
                <p className="text-base font-medium text-foreground">{school.name}</p>
                {school.address && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {school.address}
                    {school.city && `, ${school.city}, MD`}
                  </p>
                )}
              </div>
            )}

            {/* Message Content */}
            <div>
              <p className="text-sm font-semibold text-foreground mb-2">Message</p>
              <div className="bg-card p-4 rounded-lg border border-border/40">
                <p className="text-sm text-foreground whitespace-pre-wrap">{message.content}</p>
              </div>
            </div>

            {/* Delivery Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-muted/50 p-4 rounded-lg border border-border/40 text-center">
                <Users className="w-5 h-5 text-primary mx-auto mb-2" />
                <p className="text-2xl font-bold text-foreground">{recipientCount}</p>
                <p className="text-xs text-muted-foreground">Total Recipients</p>
              </div>
              <div className="bg-green-50 dark:bg-green-950/20 p-4 rounded-lg border border-green-200 dark:border-green-900/40 text-center">
                <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-green-800 dark:text-green-400">{sentCount}</p>
                <p className="text-xs text-green-700 dark:text-green-500">Sent Successfully</p>
              </div>
              <div className="bg-red-50 dark:bg-red-950/20 p-4 rounded-lg border border-red-200 dark:border-red-900/40 text-center">
                <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-red-800 dark:text-red-400">{failedCount}</p>
                <p className="text-xs text-red-700 dark:text-red-500">Failed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recipients List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              Recipients ({recipientCount})
            </CardTitle>
            <CardDescription>All representatives who received this message</CardDescription>
          </CardHeader>
          <CardContent>
            {recipients && recipients.length > 0 ? (
              <div className="space-y-3">
                {recipients.map((recipient: any) => (
                  <div
                    key={recipient.id}
                    className="flex items-start justify-between p-3 bg-card rounded-lg border border-border/40 hover:border-primary/40 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-foreground">{recipient.representativeName}</p>
                      <p className="text-xs text-muted-foreground mt-1">{recipient.representativeType}</p>
                      {recipient.representativeEmail && (
                        <div className="flex items-center gap-2 mt-2">
                          <Mail className="w-3 h-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground truncate">{recipient.representativeEmail}</span>
                        </div>
                      )}
                      {recipient.sentAt && (
                        <div className="flex items-center gap-2 mt-1">
                          <Clock className="w-3 h-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(recipient.sentAt), "MMM d, h:mm a")}
                          </span>
                        </div>
                      )}
                    </div>
                    <div>
                      {recipient.status === 'sent' ? (
                        <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                      ) : recipient.status === 'failed' ? (
                        <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                      ) : (
                        <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
                <p className="text-muted-foreground">No recipient information available</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
