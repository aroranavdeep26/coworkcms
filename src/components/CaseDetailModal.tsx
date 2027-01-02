import { useState, useEffect } from "react";
import { Calendar, Mail, Phone, IndianRupee, Plus, Edit, Trash2, Calendar as CalendarIcon, Save, X, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { ClientCase } from "@/hooks/useClientCases";
import { useAuth } from "@/contexts/AuthContext";
import { useAdmin } from "@/hooks/useAdmin";

interface CaseDetailModalProps {
  case: ClientCase;
  isOpen: boolean;
  onClose: () => void;
  onUpdateCase: (updatedCase: ClientCase, customLastActivity?: string) => void;
  onAddNote: (caseId: string, note: Omit<ClientCase['notes'][0], 'id'>) => void;
  onDeleteNote: (noteId: string) => void;
  onUpdateNote: (noteId: string, content: string, noteType: string) => void;
  onUpdateNoteDate: (caseId: string, noteId: string, newDate: string) => void;
  onRefresh: () => void;
  onDelete?: () => void;
  activeTab: "overview" | "requirements" | "timeline";
  onActiveTabChange: (tab: "overview" | "requirements" | "timeline") => void;
  walkthroughMode?: boolean;
}

const CaseDetailModal = ({ case: clientCase, isOpen, onClose, onUpdateCase, onAddNote, onDeleteNote, onUpdateNote, onUpdateNoteDate, onRefresh, onDelete, activeTab, onActiveTabChange, walkthroughMode = false }: CaseDetailModalProps) => {
  const { user } = useAuth();
  const { isAdmin } = useAdmin();
  const [editMode, setEditMode] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [noteType, setNoteType] = useState<'call' | 'email' | 'meeting' | 'follow-up' | 'other'>('call');
  const [followUpMethod, setFollowUpMethod] = useState<'sms' | 'whatsapp'>('sms');
  const [editedCase, setEditedCase] = useState(clientCase);
  const [noteDate, setNoteDate] = useState<Date | undefined>(new Date());
  const [updateDate, setUpdateDate] = useState<Date | undefined>(new Date());
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteDate, setEditingNoteDate] = useState<Date | undefined>();
  const [editingNoteContent, setEditingNoteContent] = useState<string>('');
  const [editingNoteType, setEditingNoteType] = useState<string>('');
  const [requirements, setRequirements] = useState({
    nineSeaterRoom: false,
    sixSeaterRoom: false,
    privateCabin: false,
    conferenceRoom: false,
    eventHosting: false,
    customisedSpace: false,
    openDesks: false
  });

  // Load requirements when clientCase changes
  useEffect(() => {
    if (clientCase.requirements) {
      setRequirements(prev => ({
        ...prev,
        ...clientCase.requirements
      }));
    }
  }, [clientCase]);

  // Reset form state when modal is opened/closed or case changes
  useEffect(() => {
    if (isOpen) {
      setNewNote('');
      setNoteDate(new Date());
      setEditingNoteId(null);
      setEditingNoteDate(undefined);
      setEditingNoteContent('');
      setEditingNoteType('');
      setEditMode(false);
    }
  }, [isOpen, clientCase.id]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'converted': return 'bg-green-100 text-green-800 border-green-200';
      case 'lost': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getNoteTypeColor = (type: string) => {
    switch (type) {
      case 'call': return 'bg-blue-100 text-blue-800';
      case 'email': return 'bg-cyan-100 text-cyan-800';
      case 'meeting': return 'bg-purple-100 text-purple-800';
      case 'follow-up': return 'bg-yellow-100 text-yellow-800';
      case 'follow-up-sms': return 'bg-yellow-100 text-yellow-800';
      case 'follow-up-whatsapp': return 'bg-green-100 text-green-800';
      case 'other': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDateForTimeline = (dateString: string) => {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    };
    return date.toLocaleDateString('en-GB', options);
  };

  const handleAddNote = () => {
    if (!newNote.trim() || !noteDate) return;

    // Use current time only if it's today's date
    const isToday = noteDate.toDateString() === new Date().toDateString();
    const date = noteDate.toISOString().split('T')[0];
    const time = isToday ? new Date().toTimeString().slice(0, 5) : undefined;
    
    const finalNoteType: 'call' | 'email' | 'meeting' | 'follow-up' | 'follow-up-sms' | 'follow-up-whatsapp' | 'other' = 
      noteType === 'follow-up' ? `follow-up-${followUpMethod}` as 'follow-up-sms' | 'follow-up-whatsapp' : noteType;

    const note = {
      date: date,
      time: time,
      content: newNote,
      type: finalNoteType
    };

    onAddNote(clientCase.id, note);
    setNewNote('');
    setNoteDate(new Date());
  };

  const handleEditNoteDate = (noteId: string, currentDate: string) => {
    setEditingNoteId(noteId);
    setEditingNoteDate(new Date(currentDate));
  };

  const handleSaveNoteDate = () => {
    if (editingNoteId && editingNoteDate) {
      const formattedDate = editingNoteDate.toISOString().split('T')[0];
      onUpdateNoteDate(clientCase.id, editingNoteId, formattedDate);
      setEditingNoteId(null);
      setEditingNoteDate(undefined);
    }
  };

  const handleCancelEditNoteDate = () => {
    setEditingNoteId(null);
    setEditingNoteDate(undefined);
    setEditingNoteContent('');
    setEditingNoteType('');
  };

  const handleEditNote = (noteId: string, content: string, noteType: string) => {
    setEditingNoteId(noteId);
    setEditingNoteContent(content);
    setEditingNoteType(noteType);
  };

  const handleSaveNote = () => {
    if (editingNoteId && editingNoteContent.trim()) {
      onUpdateNote(editingNoteId, editingNoteContent, editingNoteType);
      setEditingNoteId(null);
      setEditingNoteContent('');
      setEditingNoteType('');
    }
  };

  const handleCancelEditNote = () => {
    setEditingNoteId(null);
    setEditingNoteContent('');
    setEditingNoteType('');
  };

  const handleSaveChanges = () => {
    const isToday = updateDate && updateDate.toDateString() === new Date().toDateString();
    const lastActivity = updateDate ? 
      (isToday ? updateDate.toISOString() : new Date(updateDate.getFullYear(), updateDate.getMonth(), updateDate.getDate()).toISOString())
      : new Date().toISOString();
    
    onUpdateCase({ ...editedCase, lastActivity }, lastActivity);
    setEditMode(false);
  };

  const handleStatusChange = (newStatus: 'active' | 'converted' | 'lost') => {
    const updatedCase = { ...clientCase, status: newStatus };
    onUpdateCase(updatedCase);
  };

  const handleRequirementChange = (requirement: string, checked: boolean) => {
    if (!isAdmin) {
      // Show error toast for non-admin users
      import('@/hooks/use-toast').then(({ toast }) => {
        toast({
          title: "Access Denied",
          description: "Only admin can change requirements",
          variant: "destructive",
        });
      });
      return;
    }

    const updatedRequirements = {
      ...requirements,
      [requirement]: checked
    };
    setRequirements(updatedRequirements);
    
    // Save requirements immediately without updating last_activity
    const updatedCase = { 
      ...clientCase, 
      requirements: updatedRequirements 
    };
    onUpdateCase(updatedCase, undefined);
  };

  // Sort notes by date and time in descending order (newest first)
  const sortedNotes = [...clientCase.notes].sort((a, b) => {
    const dateA = new Date(`${a.date} ${a.time || '00:00'}`);
    const dateB = new Date(`${b.date} ${b.time || '00:00'}`);
    return dateB.getTime() - dateA.getTime();
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <div className="flex justify-between items-start pr-8">
            <div>
              <DialogTitle className="text-2xl font-bold text-foreground">
                {editMode ? (
                  <Input
                    value={editedCase.clientName}
                    onChange={(e) => setEditedCase({...editedCase, clientName: e.target.value})}
                    className="text-2xl font-bold border-none p-0 h-auto bg-transparent text-foreground"
                  />
                ) : (
                  clientCase.clientName
                )}
              </DialogTitle>
              <p className="text-muted-foreground">
                {editMode ? (
                  <Input
                    value={editedCase.company}
                    onChange={(e) => setEditedCase({...editedCase, company: e.target.value})}
                    className="text-muted-foreground border-none p-0 h-auto bg-transparent"
                  />
                ) : (
                  clientCase.company
                )}
              </p>
            </div>
            <div className="flex items-center gap-3 mr-6">
              <Badge className={`${getStatusColor(clientCase.status)} border`}>
                {clientCase.status.charAt(0).toUpperCase() + clientCase.status.slice(1)}
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditMode(!editMode)}
                className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
              >
                <Edit className="h-4 w-4" />
              </Button>
              {isAdmin && onDelete && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={onDelete}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(value) => onActiveTabChange(value as "overview" | "requirements" | "timeline")} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="requirements">Requirements</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6" data-tour="case-overview">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Contact Information */}
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-lg text-foreground">Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center text-sm text-foreground">
                    <Mail className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span>{clientCase.email}</span>
                  </div>
                  <div className="flex items-center text-sm text-foreground">
                    <Phone className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span>{clientCase.phone}</span>
                  </div>
                  {clientCase.value && (
                    <div className="flex items-center text-sm text-foreground">
                      <IndianRupee className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span className="font-medium text-green-400">
                        ₹{clientCase.value.toLocaleString()}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center text-sm text-foreground">
                    <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span>Created: {new Date(clientCase.createdAt).toLocaleDateString()}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Status Management */}
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-lg text-foreground">Status Management</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex gap-2 flex-wrap">
                    <Button
                      variant={clientCase.status === 'active' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleStatusChange('active')}
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      Active
                    </Button>
                    <Button
                      variant={clientCase.status === 'converted' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleStatusChange('converted')}
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      Converted
                    </Button>
                    <Button
                      variant={clientCase.status === 'lost' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleStatusChange('lost')}
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      Lost
                    </Button>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Last activity: {new Date(clientCase.lastActivity).toLocaleDateString()}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="requirements" className="space-y-6" data-tour="case-requirements">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg text-foreground">Client Requirements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="nineSeaterRoom"
                      checked={requirements.nineSeaterRoom}
                      onCheckedChange={(checked) => handleRequirementChange('nineSeaterRoom', checked as boolean)}
                    />
                    <Label htmlFor="nineSeaterRoom" className="text-foreground">9-Seater Room</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="sixSeaterRoom"
                      checked={requirements.sixSeaterRoom}
                      onCheckedChange={(checked) => handleRequirementChange('sixSeaterRoom', checked as boolean)}
                    />
                    <Label htmlFor="sixSeaterRoom" className="text-foreground">6-Seater Room</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="privateCabin"
                      checked={requirements.privateCabin}
                      onCheckedChange={(checked) => handleRequirementChange('privateCabin', checked as boolean)}
                    />
                    <Label htmlFor="privateCabin" className="text-foreground">Private Cabin</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="conferenceRoom"
                      checked={requirements.conferenceRoom}
                      onCheckedChange={(checked) => handleRequirementChange('conferenceRoom', checked as boolean)}
                    />
                    <Label htmlFor="conferenceRoom" className="text-foreground">Conference Room</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="eventHosting"
                      checked={requirements.eventHosting}
                      onCheckedChange={(checked) => handleRequirementChange('eventHosting', checked as boolean)}
                    />
                    <Label htmlFor="eventHosting" className="text-foreground">Event Hosting</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="customisedSpace"
                      checked={requirements.customisedSpace}
                      onCheckedChange={(checked) => handleRequirementChange('customisedSpace', checked as boolean)}
                    />
                    <Label htmlFor="customisedSpace" className="text-foreground">Customised Space</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="openDesks"
                      checked={requirements.openDesks}
                      onCheckedChange={(checked) => handleRequirementChange('openDesks', checked as boolean)}
                    />
                    <Label htmlFor="openDesks" className="text-foreground">Open Desks</Label>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="timeline" className="space-y-6">
            {/* Add Note Section */}
            <Card className="bg-card border-border" data-tour="case-note-entry">
              <CardHeader>
                <CardTitle className="text-lg text-foreground">Add New Note</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                  <div className="md:col-span-1">
                    <Label htmlFor="noteType" className="text-foreground">Type</Label>
                    <Select value={noteType} onValueChange={(value: any) => setNoteType(value)}>
                      <SelectTrigger className="bg-input border-border text-foreground">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        <SelectItem value="call">Call</SelectItem>
                        <SelectItem value="email">Email</SelectItem>
                        <SelectItem value="meeting">Meeting</SelectItem>
                        <SelectItem value="follow-up">Follow-up</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {noteType === 'follow-up' && (
                    <div className="md:col-span-1">
                      <Label htmlFor="followUpMethod" className="text-foreground">Method</Label>
                      <Select value={followUpMethod} onValueChange={(value: any) => setFollowUpMethod(value)}>
                        <SelectTrigger className="bg-input border-border text-foreground">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-popover border-border">
                          <SelectItem value="sms">SMS</SelectItem>
                          <SelectItem value="whatsapp">WhatsApp</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className="md:col-span-2">
                    <Label className="text-foreground">Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full justify-start text-left font-normal bg-input border-border text-foreground",
                            !noteDate && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {noteDate ? format(noteDate, "PP") : <span>Pick a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0 bg-popover border-border" align="start">
                         <CalendarComponent
                          mode="single"
                          selected={noteDate}
                          onSelect={setNoteDate}
                          disabled={(date) => 
                            date > new Date() || 
                            date < new Date(clientCase.createdAt)
                          }
                          initialFocus
                          className={cn("p-3 pointer-events-auto")}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  
                  <div className={noteType === 'follow-up' ? "md:col-span-1" : "md:col-span-2"}>
                    <Label htmlFor="newNote" className="text-foreground">Note</Label>
                    <Textarea
                      id="newNote"
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Add your note here..."
                      rows={3}
                      className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                </div>
                <Button 
                  onClick={handleAddNote} 
                  disabled={!newNote.trim()}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Note
                </Button>
              </CardContent>
            </Card>

            {/* Notes Timeline */}
            <Card className="bg-card border-border" data-tour="case-timeline">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg text-foreground">Activity Timeline</CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onRefresh}
                    className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                 <div className="space-y-4">
                   {sortedNotes.map((note, index) => (
                     <div key={note.id} className="border-l-2 border-primary pl-4 pb-4 group">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className={getNoteTypeColor(note.type)}>
                          {note.type === 'follow-up-sms' ? 'Follow-up (SMS)' : 
                           note.type === 'follow-up-whatsapp' ? 'Follow-up (WhatsApp)' : 
                           note.type}
                        </Badge>
                        
                         {editingNoteId === note.id ? (
                           <div className="flex items-center gap-2">
                             <Popover>
                               <PopoverTrigger asChild>
                                 <Button
                                   variant="outline"
                                   size="sm"
                                   className="text-xs"
                                 >
                                   <CalendarIcon className="mr-1 h-3 w-3" />
                                   {editingNoteDate ? format(editingNoteDate, "PP") : "Pick date"}
                                 </Button>
                               </PopoverTrigger>
                               <PopoverContent className="w-auto p-0 bg-popover border-border" align="start">
                                 <CalendarComponent
                                   mode="single"
                                   selected={editingNoteDate}
                                   onSelect={setEditingNoteDate}
                                   disabled={(date) => 
                                     date > new Date() || 
                                     date < new Date(clientCase.createdAt)
                                   }
                                   initialFocus
                                   className={cn("p-3 pointer-events-auto")}
                                 />
                               </PopoverContent>
                             </Popover>
                             <Button size="sm" variant="outline" onClick={handleSaveNoteDate}>
                               <Save className="h-3 w-3" />
                             </Button>
                             <Button size="sm" variant="outline" onClick={handleCancelEditNoteDate}>
                               <X className="h-3 w-3" />
                             </Button>
                           </div>
                         ) : (
                           <div className="flex items-center gap-2">
                             <span className="text-sm text-muted-foreground">
                               {formatDateForTimeline(note.date)}
                               {note.time && ` at ${note.time}`}
                             </span>
                              <div className="flex items-center gap-1">
                                {/* All users can edit note dates */}
                                <Button 
                                  size="sm" 
                                  variant="ghost" 
                                  onClick={() => handleEditNoteDate(note.id, note.date)}
                                  className="h-6 w-6 p-0"
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                {/* Only admins can delete notes */}
                                {isAdmin && (
                                  <Button 
                                    size="sm" 
                                    variant="ghost" 
                                    onClick={() => onDeleteNote(note.id)}
                                    className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                )}
                              </div>
                           </div>
                          )}
                       </div>
                       
                       {/* Note content with inline editing for admins */}
                       {editingNoteId === note.id && editingNoteContent !== '' ? (
                         <div className="space-y-2">
                           <Textarea
                             value={editingNoteContent}
                             onChange={(e) => setEditingNoteContent(e.target.value)}
                             className="bg-input border-border text-foreground"
                             rows={3}
                           />
                           <Select value={editingNoteType} onValueChange={setEditingNoteType}>
                             <SelectTrigger className="w-40 bg-input border-border text-foreground">
                               <SelectValue />
                             </SelectTrigger>
                             <SelectContent className="bg-popover border-border">
                               <SelectItem value="call">Call</SelectItem>
                               <SelectItem value="email">Email</SelectItem>
                               <SelectItem value="meeting">Meeting</SelectItem>
                               <SelectItem value="follow-up-sms">Follow-up (SMS)</SelectItem>
                               <SelectItem value="follow-up-whatsapp">Follow-up (WhatsApp)</SelectItem>
                               <SelectItem value="other">Other</SelectItem>
                             </SelectContent>
                           </Select>
                           <div className="flex gap-2">
                             <Button size="sm" onClick={handleSaveNote}>
                               <Save className="h-3 w-3 mr-1" />
                               Save
                             </Button>
                             <Button size="sm" variant="outline" onClick={handleCancelEditNote}>
                               <X className="h-3 w-3 mr-1" />
                               Cancel
                             </Button>
                           </div>
                         </div>
                       ) : (
                         <div className="flex items-start justify-between">
                           <p className="text-foreground flex-1">{note.content}</p>
                           {isAdmin && (
                             <Button 
                               size="sm" 
                               variant="ghost" 
                               onClick={() => handleEditNote(note.id, note.content, note.type)}
                               className="ml-2 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                             >
                               <Edit className="h-3 w-3" />
                             </Button>
                           )}
                         </div>
                       )}
                    </div>
                  ))}
                   {sortedNotes.length === 0 && (
                     <p className="text-muted-foreground text-center py-8">No notes yet. Add your first note above.</p>
                   )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {editMode && (
          <div className="space-y-4 pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-foreground">Update Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal bg-input border-border text-foreground",
                        !updateDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {updateDate ? format(updateDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-popover border-border" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={updateDate}
                      onSelect={setUpdateDate}
                      disabled={(date) => 
                        date > new Date() || 
                        date < new Date(clientCase.createdAt)
                      }
                      initialFocus
                      className={cn("p-3 pointer-events-auto")}
                    />
                  </PopoverContent>
                </Popover>
                <p className="text-xs text-muted-foreground mt-1">
                  Cannot be before case creation date or in the future
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={handleSaveChanges}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Save Changes
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setEditMode(false)}
                className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CaseDetailModal;
