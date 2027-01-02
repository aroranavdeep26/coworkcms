import { Calendar, MapPin, Phone, Mail, IndianRupee } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ClientCase } from "@/hooks/useClientCases";
import { isSampleCase } from "@/lib/sampleCases";

interface CaseCardProps {
  case: ClientCase;
  onClick: () => void;
}

const CaseCard = ({ case: clientCase, onClick }: CaseCardProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'converted': return 'bg-green-100 text-green-800 border-green-200';
      case 'lost': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getContactTypeLabel = (type: string) => {
    switch (type) {
      case 'cold-call': return 'Cold Call';
      case 'warm-call': return 'Warm Call';
      case 'cold-email': return 'Cold Email';
      case 'linkedin': return 'LinkedIn';
      case 'inbound': return 'Inbound';
      default: return type;
    }
  };

  const getContactTypeColor = (type: string) => {
    switch (type) {
      case 'cold-call': return 'bg-blue-100 text-blue-800';
      case 'warm-call': return 'bg-purple-100 text-purple-800';
      case 'cold-email': return 'bg-cyan-100 text-cyan-800';
      case 'linkedin': return 'bg-indigo-100 text-indigo-800';
      case 'inbound': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card 
      className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:-translate-y-1 bg-card border-border"
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="font-semibold text-lg text-foreground">{clientCase.clientName}</h3>
            <p className="text-muted-foreground text-sm">{clientCase.company}</p>
          </div>
          <Badge className={`${getStatusColor(clientCase.status)} border`}>
            {clientCase.status.charAt(0).toUpperCase() + clientCase.status.slice(1)}
          </Badge>
        </div>

        {isSampleCase(clientCase) && (
          <Badge variant="outline" className="w-fit border-primary/40 text-primary">
            Example case
          </Badge>
        )}
        
        <Badge variant="outline" className={`${getContactTypeColor(clientCase.initialContact)} w-fit`}>
          {getContactTypeLabel(clientCase.initialContact)}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-center text-sm text-muted-foreground">
          <Mail className="h-4 w-4 mr-2" />
          <span className="truncate">{clientCase.email}</span>
        </div>
        
        <div className="flex items-center text-sm text-muted-foreground">
          <Phone className="h-4 w-4 mr-2" />
          <span>{clientCase.phone}</span>
        </div>

        {clientCase.value && (
          <div className="flex items-center text-sm text-muted-foreground">
            <IndianRupee className="h-4 w-4 mr-2" />
            <span className="font-bold text-green-400">
              ₹{clientCase.value.toLocaleString()}
            </span>
          </div>
        )}
        
        <div className="flex items-center text-sm text-muted-foreground mt-4 pt-3 border-t border-border">
          <Calendar className="h-4 w-4 mr-2" />
          <span>Last activity: {new Date(clientCase.lastActivity).toLocaleDateString()}</span>
        </div>

        <div className="text-xs text-muted-foreground">
          {clientCase.notes.length} note{clientCase.notes.length !== 1 ? 's' : ''}
        </div>
      </CardContent>
    </Card>
  );
};

export default CaseCard;
