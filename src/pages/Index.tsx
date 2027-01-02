
import { useEffect, useRef, useState } from "react";
import { Plus, Search, Filter, TrendingUp, Users, CheckCircle, Download, Trash2, CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import CaseCard from "@/components/CaseCard";
import CreateCaseModal from "@/components/CreateCaseModal";
import CaseDetailModal from "@/components/CaseDetailModal";
import GuidedWalkthrough from "@/components/GuidedWalkthrough";
import { useClientCases, ClientCase } from "@/hooks/useClientCases";
import { useToast } from "@/hooks/use-toast";
import { isSampleCase } from "@/lib/sampleCases";
import * as XLSX from 'xlsx';

const Index = () => {
  const { cases, loading, createCase, updateCase, deleteCase, addNote, deleteNote, updateNote, updateNoteDate, refetch } = useClientCases();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<ClientCase | null>(null);
  const [caseDetailTab, setCaseDetailTab] = useState<"overview" | "requirements" | "timeline">("overview");
  const [isWalkthroughOpen, setIsWalkthroughOpen] = useState(false);
  const tourTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (loading) return;

    try {
      if (localStorage.getItem("client-management-walkthrough-seen") !== "true") {
        setIsWalkthroughOpen(true);
      }
    } catch {
      setIsWalkthroughOpen(true);
    }
  }, [loading]);

  const closeWalkthrough = () => {
    try {
      localStorage.setItem("client-management-walkthrough-seen", "true");
    } catch {
      // The walkthrough remains available from the header if browser storage is disabled.
    }
    setIsWalkthroughOpen(false);
    setSelectedCase(null);
  };

  const tourCase = cases.find(isSampleCase) ?? cases[0] ?? null;

  const handleWalkthroughStepChange = (step: { target: string }) => {
    const detailTabs = {
      "case-overview": "overview",
      "case-requirements": "requirements",
      "case-note-entry": "timeline",
      "case-timeline": "timeline",
    } as const;
    const nextTab = detailTabs[step.target as keyof typeof detailTabs];

    if (nextTab && tourCase) {
      setSelectedCase(tourCase);
      setCaseDetailTab(nextTab);
      return;
    }

    setSelectedCase(null);
  };

  const filteredCases = cases.filter(clientCase => {
    const matchesSearch = clientCase.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         clientCase.company.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = statusFilter === 'all' || clientCase.status === statusFilter;
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: cases.length,
    active: cases.filter(c => c.status === 'active').length,
    converted: cases.filter(c => c.status === 'converted').length,
    conversionRate: cases.length > 0 ? Math.round((cases.filter(c => c.status === 'converted').length / cases.length) * 100) : 0
  };

  const handleCreateCase = async (newCase: Omit<ClientCase, 'id' | 'createdAt' | 'lastActivity' | 'notes'> & { createdAt?: string }) => {
    await createCase(newCase);
    setIsCreateModalOpen(false);
  };

  const handleUpdateCase = async (updatedCase: ClientCase, updateDate?: string) => {
    await updateCase(updatedCase, updateDate);
    setSelectedCase(updatedCase);
  };

  const handleDeleteCase = async (caseId: string) => {
    if (window.confirm('Are you sure you want to delete this case? This action cannot be undone.')) {
      await deleteCase(caseId);
      setSelectedCase(null);
    }
  };

  const handleExportToExcel = () => {

    const exportData = cases.map(clientCase => ({
      'Client Name': clientCase.clientName,
      'Company': clientCase.company,
      'Email': clientCase.email,
      'Phone': clientCase.phone,
      'Status': clientCase.status.charAt(0).toUpperCase() + clientCase.status.slice(1),
      'Initial Contact Method': getContactTypeLabel(clientCase.initialContact),
      'Potential Value (₹)': clientCase.value || 0,
      'Created Date': new Date(clientCase.createdAt).toLocaleDateString(),
      'Last Activity': new Date(clientCase.lastActivity).toLocaleDateString(),
      'Total Notes': clientCase.notes.length
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Clients');
    
    const colWidths = Object.keys(exportData[0] || {}).map(key => ({
      wch: Math.max(key.length, 15)
    }));
    worksheet['!cols'] = colWidths;
    
    XLSX.writeFile(workbook, 'client-cases-export.xlsx');
    
    toast({
      title: "Export Successful",
      description: "Client data has been exported to Excel",
    });
  };

  const getContactTypeLabel = (type: string) => {
    switch (type) {
      case 'cold-call': return 'Cold Call';
      case 'warm-call': return 'Warm Call';
      case 'cold-email': return 'Cold Email';
      case 'linkedin': return 'LinkedIn';
      case 'inbound': return 'Inbound';
      case 'referral': return 'Referral';
      default: return type;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading cases...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-start" data-tour="dashboard-header">
            <div>
              <h1 className="text-4xl font-bold text-primary mb-2">Client Management System</h1>
              <p className="text-muted-foreground">Track your client journey from first contact to conversion</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                ref={tourTriggerRef}
                onClick={() => setIsWalkthroughOpen(true)}
                variant="outline"
                className="flex items-center gap-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                aria-label="Replay the app walkthrough"
              >
                <CircleHelp className="h-4 w-4" />
                Quick tour
              </Button>
              <Button 
                onClick={handleExportToExcel}
                variant="outline"
                className="flex items-center gap-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                data-tour="export"
              >
                <Download className="h-4 w-4" />
                Export to Excel
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8" data-tour="metrics">
          <Card className="bg-card border-border shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Cases</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stats.total}</div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Cases</CardTitle>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stats.active}</div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Converted</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stats.converted}</div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Conversion Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stats.conversionRate}%</div>
            </CardContent>
          </Card>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1" data-tour="search">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search clients or companies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-card border-border text-foreground"
            />
          </div>
          
          <div className="flex gap-2" data-tour="filters">
            <Button
              variant={statusFilter === 'all' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('all')}
              className="flex items-center gap-2"
            >
              <Filter className="h-4 w-4" />
              All
            </Button>
            <Button
              variant={statusFilter === 'active' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('active')}
            >
              Active
            </Button>
            <Button
              variant={statusFilter === 'converted' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('converted')}
            >
              Converted
            </Button>
            <Button
              variant={statusFilter === 'lost' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('lost')}
            >
              Lost
            </Button>
          </div>

          <Button 
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground flex items-center gap-2"
            data-tour="new-case"
          >
            <Plus className="h-4 w-4" />
            New Case
          </Button>
        </div>

        {/* Cases Grid */}
        <div className="space-y-6" data-tour="case-list">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredCases.map((clientCase) => (
              <div key={clientCase.id} className="relative group">
                <CaseCard
                  case={clientCase}
                  onClick={() => setSelectedCase(clientCase)}
                />
                {clientCase.id === tourCase?.id && (
                  <div className="pointer-events-none absolute inset-0" data-tour="case-card" aria-hidden="true" />
                )}
                <Button
                  size="sm"
                  variant="destructive"
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteCase(clientCase.id);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          {filteredCases.length === 0 && (
            <div className="text-center py-12">
              <div className="text-muted-foreground mb-4">
                <Users className="h-16 w-16 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">No cases found</h3>
              <p className="text-muted-foreground mb-6">
                {searchTerm ? 'Try adjusting your search terms.' : 'Get started by creating your first client case.'}
              </p>
              {!searchTerm && (
                <Button onClick={() => setIsCreateModalOpen(true)} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Case
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <CreateCaseModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreateCase={handleCreateCase}
      />

      {selectedCase && (
        <CaseDetailModal
          case={cases.find(c => c.id === selectedCase.id) || selectedCase}
          isOpen={!!selectedCase}
          onClose={() => setSelectedCase(null)}
          onUpdateCase={handleUpdateCase}
          onAddNote={addNote}
          onDeleteNote={deleteNote}
          onUpdateNote={updateNote}
          onUpdateNoteDate={updateNoteDate}
          onRefresh={refetch}
          onDelete={selectedCase ? () => handleDeleteCase(selectedCase.id) : undefined}
          activeTab={caseDetailTab}
          onActiveTabChange={setCaseDetailTab}
          walkthroughMode={isWalkthroughOpen}
        />
      )}
      <GuidedWalkthrough
        isOpen={isWalkthroughOpen}
        hasCases={!!tourCase}
        onClose={closeWalkthrough}
        onStepChange={handleWalkthroughStepChange}
      />
    </div>
  );
};

export default Index;
