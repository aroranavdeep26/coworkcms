import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface RequirementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveRequirements: (requirements: Record<string, boolean>) => void;
  clientName: string;
}

const RequirementsModal = ({ isOpen, onClose, onSaveRequirements, clientName }: RequirementsModalProps) => {
  const [requirements, setRequirements] = useState({
    nineSeaterRoom: false,
    sixSeaterRoom: false,
    privateCabin: false,
    conferenceRoom: false,
    eventHosting: false,
    customisedSpace: false,
    openDesks: false
  });

  const handleRequirementChange = (requirement: string, checked: boolean) => {
    setRequirements(prev => ({
      ...prev,
      [requirement]: checked
    }));
  };

  const handleSubmit = () => {
    onSaveRequirements(requirements);
    onClose();
  };

  const handleSkip = () => {
    onSaveRequirements({});
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-foreground">
            Client Requirements - {clientName}
          </DialogTitle>
        </DialogHeader>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg text-foreground">What does the client need?</CardTitle>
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

        <div className="flex justify-end space-x-2 pt-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={handleSkip}
            className="border-muted-foreground text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            Skip for now
          </Button>
          <Button 
            type="button" 
            onClick={handleSubmit}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Save Requirements
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RequirementsModal;