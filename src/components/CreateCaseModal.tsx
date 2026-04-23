import { useState } from "react";
import { X, Calendar as CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { ClientCase } from "@/hooks/useClientCases";
import RequirementsModal from "./RequirementsModal";

interface CreateCaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateCase: (caseData: Omit<ClientCase, 'id' | 'createdAt' | 'lastActivity' | 'notes'> & { createdAt?: string; requirements?: Record<string, boolean> }) => void;
}

const CreateCaseModal = ({ isOpen, onClose, onCreateCase }: CreateCaseModalProps) => {
  const [formData, setFormData] = useState({
    clientName: '',
    company: '',
    email: '',
    countryCode: '+91',
    phone: '',
    initialContact: '',
    status: 'active' as const,
    value: ''
  });
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [showRequirementsModal, setShowRequirementsModal] = useState(false);
  const [tempCaseData, setTempCaseData] = useState<any>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.clientName || !formData.company || !formData.email || !formData.initialContact) {
      return;
    }

    const fullPhone = formData.phone ? `${formData.countryCode} ${formData.phone}` : '';
    
    // Create date with time only if it's today's date
    const isToday = selectedDate && selectedDate.toDateString() === new Date().toDateString();
    const createdAt = selectedDate ? 
      (isToday ? selectedDate.toISOString() : new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate()).toISOString())
      : new Date().toISOString();

    // Store case data and show requirements modal
    const caseData = {
      clientName: formData.clientName,
      company: formData.company,
      email: formData.email,
      phone: fullPhone,
      initialContact: formData.initialContact as ClientCase['initialContact'],
      status: formData.status,
      value: formData.value ? parseInt(formData.value) : undefined,
      createdAt
    };
    
    setTempCaseData(caseData);
    setShowRequirementsModal(true);
  };

  const handleRequirementsSave = (requirements: Record<string, boolean>) => {
    if (tempCaseData) {
      onCreateCase({
        ...tempCaseData,
        requirements
      });
    }

    // Reset form
    setFormData({
      clientName: '',
      company: '',
      email: '',
      countryCode: '+91',
      phone: '',
      initialContact: '',
      status: 'active',
      value: ''
    });
    setSelectedDate(new Date());
    setTempCaseData(null);
    setShowRequirementsModal(false);
  };

  const handleRequirementsClose = () => {
    setShowRequirementsModal(false);
    setTempCaseData(null);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-foreground">Create New Client Case</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <Label htmlFor="clientName" className="text-foreground">Client Name *</Label>
              <Input
                id="clientName"
                value={formData.clientName}
                onChange={(e) => handleInputChange('clientName', e.target.value)}
                placeholder="Enter client name"
                required
                className="bg-input border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div>
              <Label htmlFor="company" className="text-foreground">Company *</Label>
              <Input
                id="company"
                value={formData.company}
                onChange={(e) => handleInputChange('company', e.target.value)}
                placeholder="Enter company name"
                required
                className="bg-input border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div>
              <Label htmlFor="email" className="text-foreground">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="Enter email address"
                required
                className="bg-input border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div>
              <Label htmlFor="phone" className="text-foreground">Phone</Label>
              <div className="flex gap-2">
                <Select value={formData.countryCode} onValueChange={(value) => handleInputChange('countryCode', value)}>
                  <SelectTrigger className="w-24 bg-input border-border text-foreground">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    <SelectItem value="+91">+91</SelectItem>
                    <SelectItem value="+1">+1</SelectItem>
                    <SelectItem value="+44">+44</SelectItem>
                    <SelectItem value="+86">+86</SelectItem>
                    <SelectItem value="+33">+33</SelectItem>
                    <SelectItem value="+49">+49</SelectItem>
                    <SelectItem value="+81">+81</SelectItem>
                    <SelectItem value="+61">+61</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="Enter phone number"
                  className="flex-1 bg-input border-border text-foreground placeholder:text-muted-foreground"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="initialContact" className="text-foreground">Initial Contact Method *</Label>
              <Select value={formData.initialContact} onValueChange={(value) => handleInputChange('initialContact', value)}>
                <SelectTrigger className="bg-input border-border text-foreground">
                  <SelectValue placeholder="Select contact method" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="cold-call">Cold Call</SelectItem>
                  <SelectItem value="warm-call">Warm Call</SelectItem>
                  <SelectItem value="cold-email">Cold Email</SelectItem>
                  <SelectItem value="linkedin">LinkedIn Message</SelectItem>
                  <SelectItem value="inbound">Inbound (They contacted us)</SelectItem>
                  <SelectItem value="referral">Referral</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="value" className="text-foreground">Potential Value (₹)</Label>
              <Input
                id="value"
                type="number"
                value={formData.value}
                onChange={(e) => handleInputChange('value', e.target.value)}
                placeholder="Enter potential deal value in Rupees"
                className="bg-input border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div>
              <Label className="text-foreground">Case Creation Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal bg-input border-border text-foreground",
                      !selectedDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-popover border-border" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    disabled={(date) => date > new Date()}
                    initialFocus
                    className={cn("p-3 pointer-events-auto")}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
              className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              disabled={!formData.clientName || !formData.company || !formData.email || !formData.initialContact}
            >
              Next: Requirements
            </Button>
          </div>
        </form>
      </DialogContent>
      
      <RequirementsModal
        isOpen={showRequirementsModal}
        onClose={handleRequirementsClose}
        onSaveRequirements={handleRequirementsSave}
        clientName={tempCaseData?.clientName || ''}
      />
    </Dialog>
  );
};

export default CreateCaseModal;
