import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { ChevronLeft, Mail, MessageSquare, Phone, Users, School, Loader2, CheckCircle2, AlertCircle, FileText } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLocation } from "wouter";

export default function Compose() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const [selectedSchool, setSelectedSchool] = useState("");
  const [messageType, setMessageType] = useState("email");
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [successMessage, setSuccessMessage] = useState({ sent: 0, total: 0, failed: 0 });
  const [schoolSearch, setSchoolSearch] = useState("");
  const [schoolTypeFilter, setSchoolTypeFilter] = useState("all");

  const { data: schools, isLoading: schoolsLoading } = trpc.schools.list.useQuery();
  const { data: representatives } = trpc.schools.getRepresentatives.useQuery(
    { schoolId: parseInt(selectedSchool) },
    { enabled: !!selectedSchool }
  );
  const { data: templates } = trpc.templates.list.useQuery();

  // Filter schools based on search and type
  const filteredSchools = schools?.filter((school) => {
    const matchesSearch = school.name.toLowerCase().includes(schoolSearch.toLowerCase());
    const matchesType = schoolTypeFilter === "all" || 
      (schoolTypeFilter === "elementary" && school.name.toLowerCase().includes("elementary")) ||
      (schoolTypeFilter === "middle" && (school.name.toLowerCase().includes("middle") || school.name.toLowerCase().includes("junior"))) ||
      (schoolTypeFilter === "high" && school.name.toLowerCase().includes("high"));
    return matchesSearch && matchesType;
  }) || [];

  const sendEmailMutation = trpc.messages.sendEmail.useMutation({
    onSuccess: (data) => {
      setSuccessMessage({ sent: data.sent, total: data.totalRecipients, failed: data.failed });
      setShowSuccessDialog(true);
      // Clear form
      setSubject("");
      setContent("");
      setSending(false);
    },
    onError: (error) => {
      alert(`❌ Failed to send emails\n\n${error.message}`);
      setSending(false);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedSchool) {
      alert("⚠️ Please select a school");
      return;
    }

    if (!subject.trim() || !content.trim()) {
      alert("⚠️ Please fill in subject and message");
      return;
    }

    if (messageType === "sms") {
      alert("⚠️ SMS not yet implemented\n\nPlease use email for now. SMS integration coming soon!");
      return;
    }

    // Show confirmation dialog instead of sending immediately
    setShowConfirmDialog(true);
  };

  const handleConfirmSend = () => {
    setShowConfirmDialog(false);
    setSending(true);
    sendEmailMutation.mutate({
      schoolId: parseInt(selectedSchool),
      subject,
      content,
    });
  };

  const recipientCount = representatives?.length || 0;

  // Handle template selection
  const handleTemplateSelect = (templateId: string) => {
    if (!templateId || templateId === "none") return;
    
    const template = templates?.find(t => t.id === parseInt(templateId));
    if (template) {
      setSubject(template.subject);
      setContent(template.content);
    }
  };
  const selectedSchoolName = schools?.find(s => s.id.toString() === selectedSchool)?.name;
  const isTestSchool = selectedSchoolName === "Test Demo School";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4 pb-4 border-b border-border/40">
        <button
          onClick={() => setLocation("/dashboard")}
          className="p-2 hover:bg-accent rounded-lg transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Compose Message</h1>
          <p className="text-muted-foreground mt-1">Send a message to representatives for a specific school</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2">
          <Card className="border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle>Message Details</CardTitle>
              <CardDescription>Select a school and compose your message</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Template Selector */}
                <div className="space-y-2">
                  <Label htmlFor="template" className="text-base font-semibold flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Quick Templates (Optional)
                  </Label>
                  <Select onValueChange={handleTemplateSelect}>
                    <SelectTrigger id="template" className="h-11 border-border/60">
                      <SelectValue placeholder="Choose a template to auto-fill..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No template - Start from scratch</SelectItem>
                      {templates && templates.length > 0 && (
                        <>
                          <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50 sticky top-0">
                            Emergency Templates
                          </div>
                          {templates
                            .filter(t => t.category === 'emergency' || t.category === 'safety')
                            .map((template) => (
                              <SelectItem key={template.id} value={template.id.toString()}>
                                {template.name}
                              </SelectItem>
                            ))}
                          <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50 sticky top-0">
                            Other Templates
                          </div>
                          {templates
                            .filter(t => t.category === 'weather' || t.category === 'general')
                            .map((template) => (
                              <SelectItem key={template.id} value={template.id.toString()}>
                                {template.name}
                              </SelectItem>
                            ))}
                        </>
                      )}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Templates auto-fill subject and message. You can edit before sending.
                  </p>
                </div>

                {/* School Selection with Search */}
                <div className="space-y-2">
                  <Label htmlFor="school" className="text-base font-semibold flex items-center gap-2">
                    <School className="w-4 h-4" />
                    School
                  </Label>
                  
                  {/* Search Input with Autocomplete */}
                  <div className="relative">
                    <Input
                      placeholder="Search schools by name..."
                      value={schoolSearch}
                      onChange={(e) => setSchoolSearch(e.target.value)}
                      className="h-11 border-border/60"
                    />
                    
                    {/* Autocomplete Dropdown */}
                    {schoolSearch && filteredSchools.length > 0 && (
                      <div className="absolute z-50 w-full mt-1 bg-popover border border-border rounded-md shadow-lg max-h-[250px] overflow-auto">
                        {filteredSchools.slice(0, 10).map((school) => (
                          <button
                            key={school.id}
                            type="button"
                            onClick={() => {
                              setSelectedSchool(school.id.toString());
                              setSchoolSearch('');
                            }}
                            className="w-full px-3 py-2 text-left text-sm hover:bg-accent transition-colors border-b border-border/30 last:border-0"
                          >
                            {school.name}
                          </button>
                        ))}
                        {filteredSchools.length > 10 && (
                          <div className="px-3 py-2 text-xs text-muted-foreground bg-muted/30">
                            +{filteredSchools.length - 10} more schools. Keep typing to narrow results.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {/* Type Filter */}
                  <Select value={schoolTypeFilter} onValueChange={setSchoolTypeFilter}>
                    <SelectTrigger className="h-10 border-border/60">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All School Types</SelectItem>
                      <SelectItem value="elementary">Elementary Schools</SelectItem>
                      <SelectItem value="middle">Middle Schools</SelectItem>
                      <SelectItem value="high">High Schools</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  {/* School Dropdown */}
                  <Select value={selectedSchool} onValueChange={setSelectedSchool}>
                    <SelectTrigger id="school" className="h-11 border-border/60">
                      <SelectValue placeholder="Select a school..." />
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                      {schoolsLoading ? (
                        <div className="p-2 text-sm text-muted-foreground">Loading schools...</div>
                      ) : filteredSchools.length > 0 ? (
                        <>
                          <div className="px-2 py-1.5 text-xs text-muted-foreground bg-muted/50 sticky top-0">
                            Showing {filteredSchools.length} of {schools?.length || 0} schools
                          </div>
                          {filteredSchools.map((school) => (
                            <SelectItem key={school.id} value={school.id.toString()}>
                              {school.name}
                            </SelectItem>
                          ))}
                        </>
                      ) : (
                        <div className="p-2 text-sm text-muted-foreground">No schools match your search</div>
                      )}
                    </SelectContent>
                  </Select>
                  
                  <p className="text-xs text-muted-foreground mt-2">
                    {recipientCount > 0 && `${recipientCount} representatives will receive this message`}
                  </p>
                </div>

                {/* Message Type */}
                <div className="space-y-2">
                  <Label htmlFor="type" className="text-base font-semibold">
                    Message Type
                  </Label>
                  <Select value={messageType} onValueChange={setMessageType}>
                    <SelectTrigger id="type" className="h-11 border-border/60">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="email">
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4" />
                          Email
                        </div>
                      </SelectItem>
                      <SelectItem value="sms">
                        <div className="flex items-center gap-2">
                          <MessageSquare className="w-4 h-4" />
                          SMS / Text Message
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Subject (Email only) */}
                {messageType === "email" && (
                  <div className="space-y-2">
                    <Label htmlFor="subject" className="text-base font-semibold">
                      Subject
                    </Label>
                    <Input
                      id="subject"
                      placeholder="e.g., Concerns about school safety"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="h-11 border-border/60"
                    />
                  </div>
                )}

                {/* Message Content */}
                <div className="space-y-2">
                  <Label htmlFor="content" className="text-base font-semibold">
                    Message
                  </Label>
                  <Textarea
                    id="content"
                    placeholder="Write your message here..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={8}
                    className="border-border/60 resize-none"
                  />
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-muted-foreground">
                      {messageType === "sms" && content.length > 160 && (
                        <span className="text-orange-600">
                          {Math.ceil(content.length / 160)} SMS messages
                        </span>
                      )}
                      {messageType === "sms" && content.length <= 160 && (
                        <span className="text-muted-foreground">
                          {160 - content.length} characters remaining
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="space-y-2">
                  <Button
                    type="submit"
                    disabled={!selectedSchool || !content || sending || !isTestSchool}
                    className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {sending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Sending emails...
                      </>
                    ) : recipientCount > 0 ? (
                      `Send to ${recipientCount} Recipients`
                    ) : (
                      "Create Message"
                    )}
                  </Button>
                  {selectedSchool && !isTestSchool && (
                    <div className="flex items-start gap-2 p-3 bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900/40 rounded-lg">
                      <AlertCircle className="w-4 h-4 text-orange-600 dark:text-orange-400 mt-0.5 flex-shrink-0" />
                      <div className="text-xs text-orange-800 dark:text-orange-200">
                        <p className="font-semibold mb-1">Demo Mode - Sending Disabled</p>
                        <p>To safely demo the system, only <strong>Test Demo School</strong> can send messages. Select "Test Demo School" from the dropdown to enable sending.</p>
                      </div>
                    </div>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Recipients Preview */}
        <div className="space-y-4">
          {selectedSchool && representatives && representatives.length > 0 ? (
            <>
              <Card className="border-border/60 shadow-sm bg-primary/5 border-primary/20">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    Recipients
                  </CardTitle>
                  <CardDescription>{selectedSchoolName}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {representatives.map((rep, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-card rounded-lg border border-border/40 hover:border-primary/40 transition-colors"
                      >
                        <p className="font-semibold text-sm text-foreground">{rep.name}</p>
                        <p className="text-xs text-muted-foreground mt-1">{rep.type}</p>
                        <div className="flex flex-col gap-1 mt-2">
                          {rep.email && (
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Mail className="w-3 h-3" />
                              <span className="truncate">{rep.email}</span>
                            </div>
                          )}
                          {rep.phone && (
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Phone className="w-3 h-3" />
                              <span>{rep.phone}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/60 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base">Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center pb-3 border-b border-border/40">
                    <span className="text-sm text-muted-foreground">Total Recipients</span>
                    <span className="font-semibold text-foreground">{recipientCount}</span>
                  </div>
                  <div className="flex justify-between items-center pb-3 border-b border-border/40">
                    <span className="text-sm text-muted-foreground">Message Type</span>
                    <span className="font-semibold text-foreground capitalize">{messageType}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full font-medium">
                      Draft
                    </span>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card className="border-border/40 shadow-sm">
              <CardContent className="pt-8 text-center">
                <Users className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
                <p className="text-muted-foreground">
                  {selectedSchool ? "Loading representatives..." : "Select a school to see recipients"}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-foreground">
              <AlertCircle className="w-5 h-5 text-orange-500" />
              Confirm Send
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="bg-muted/50 p-4 rounded-lg border border-border/40">
              <p className="text-sm font-semibold text-foreground mb-2">You're about to send this message to:</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <School className="w-4 h-4 text-primary" />
                  <span className="font-semibold text-foreground">{selectedSchoolName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" />
                  <span className="text-sm text-muted-foreground">{recipientCount} representatives</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-foreground">Recipients:</p>
              <div className="max-h-60 overflow-y-auto space-y-2 border border-border/40 rounded-lg p-3 bg-card">
                {representatives?.map((rep, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-2 hover:bg-muted/50 rounded transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{rep.name}</p>
                      <p className="text-xs text-muted-foreground">{rep.type}</p>
                      {rep.email && (
                        <div className="flex items-center gap-1 mt-1">
                          <Mail className="w-3 h-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground truncate">{rep.email}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-950/20 p-3 rounded-lg border border-blue-200 dark:border-blue-900/40">
              <p className="text-xs text-blue-800 dark:text-blue-200">
                <strong>Subject:</strong> {subject}
              </p>
              <p className="text-xs text-blue-800 dark:text-blue-200 mt-2 line-clamp-3">
                <strong>Message:</strong> {content}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmSend}
              className="flex-1 bg-primary hover:bg-primary/90"
            >
              <Mail className="w-4 h-4 mr-2" />
              Confirm & Send
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle2 className="w-5 h-5" />
              Emails sent successfully!
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-lg font-semibold text-center">
              Sent to {successMessage.sent} of {successMessage.total} representatives
            </p>
            {successMessage.failed > 0 && (
              <p className="text-sm text-red-600 text-center mt-2">
                {successMessage.failed} failed
              </p>
            )}
          </div>
          <Button onClick={() => setShowSuccessDialog(false)} className="w-full">
            OK
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
