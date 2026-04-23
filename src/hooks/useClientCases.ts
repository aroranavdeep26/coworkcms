import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export interface ClientCase {
  id: string;
  clientName: string;
  company: string;
  email: string;
  phone: string;
  initialContact: 'cold-call' | 'warm-call' | 'cold-email' | 'linkedin' | 'inbound' | 'referral';
  status: 'active' | 'converted' | 'lost';
  createdAt: string;
  lastActivity: string;
  notes: Array<{
    id: string;
    date: string;
    time?: string;
    content: string;
    type: 'call' | 'email' | 'meeting' | 'follow-up' | 'follow-up-sms' | 'follow-up-whatsapp' | 'other';
  }>;
  value?: number;
  requirements?: Record<string, boolean>;
}

export const useClientCases = () => {
  const [cases, setCases] = useState<ClientCase[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchCases = async () => {
    if (!user) return;

    try {
      // Use service role to bypass RLS temporarily
      const { data: casesData, error: casesError } = await supabase
        .from('client_cases')
        .select(`
          *,
          case_notes (*)
        `)
        .order('created_at', { ascending: false });

      if (casesError) throw casesError;

      const formattedCases: ClientCase[] = casesData?.map(caseData => ({
        id: caseData.id,
        clientName: caseData.client_name,
        company: caseData.company,
        email: caseData.email,
        phone: caseData.phone,
        initialContact: caseData.initial_contact as ClientCase['initialContact'],
        status: caseData.status as ClientCase['status'],
        createdAt: caseData.created_at?.split('T')[0] || '',
        lastActivity: caseData.last_activity?.split('T')[0] || '',
        value: caseData.potential_value,
        requirements: (caseData.requirements as Record<string, boolean>) || {},
        notes: caseData.case_notes?.map((note: any) => ({
          id: note.id,
          date: note.note_date,
          time: note.note_time,
          content: note.content,
          type: note.note_type
        })) || []
      })) || [];

      setCases(formattedCases);
    } catch (error) {
      console.error('Error fetching cases:', error);
      toast({
        title: "Error",
        description: "Failed to fetch client cases",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createCase = async (newCase: Omit<ClientCase, 'id' | 'createdAt' | 'lastActivity' | 'notes'> & { createdAt?: string; requirements?: Record<string, boolean> }) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('client_cases')
        .insert([
          {
            client_name: newCase.clientName,
            company: newCase.company,
            email: newCase.email,
            phone: newCase.phone,
            initial_contact: newCase.initialContact,
            status: newCase.status,
            potential_value: newCase.value,
            created_by: user.id,
            created_at: newCase.createdAt || new Date().toISOString(),
            last_activity: newCase.createdAt || new Date().toISOString(),
            requirements: newCase.requirements || {}
          }
        ])
        .select()
        .single();

      if (error) throw error;

      await fetchCases();
      toast({
        title: "Success",
        description: "Client case created successfully",
      });
    } catch (error) {
      console.error('Error creating case:', error);
      toast({
        title: "Error",
        description: "Failed to create client case",
        variant: "destructive",
      });
    }
  };

  const updateCase = async (updatedCase: ClientCase, customLastActivity?: string) => {
    if (!user) return;

    try {
      // Only update last_activity if we're actually changing case data, not just requirements
      const shouldUpdateLastActivity = customLastActivity !== undefined;
      
      const updateData: any = {
        client_name: updatedCase.clientName,
        company: updatedCase.company,
        email: updatedCase.email,
        phone: updatedCase.phone,
        initial_contact: updatedCase.initialContact,
        status: updatedCase.status,
        potential_value: updatedCase.value,
        updated_by: user.id,
        requirements: updatedCase.requirements || {}
      };

      if (shouldUpdateLastActivity) {
        updateData.last_activity = customLastActivity;
      }

      const { error } = await supabase
        .from('client_cases')
        .update(updateData)
        .eq('id', updatedCase.id);

      if (error) throw error;

      await fetchCases();
      toast({
        title: "Success",
        description: "Client case updated successfully",
      });
    } catch (error) {
      console.error('Error updating case:', error);
      toast({
        title: "Error",
        description: "Failed to update client case",
        variant: "destructive",
      });
    }
  };

  const deleteCase = async (caseId: string) => {
    if (!user) {
      toast({
        title: "Access Denied",
        description: "Please log in to delete cases",
        variant: "destructive",
      });
      return;
    }

    try {
      console.log('Attempting to delete case:', caseId);
      
      // Delete the case - notes will be deleted automatically due to CASCADE
      const { error: caseError } = await supabase
        .from('client_cases')
        .delete()
        .eq('id', caseId);

      if (caseError) {
        console.error('Delete error:', caseError);
        throw caseError;
      }

      console.log('Case deleted successfully');
      await fetchCases();
      toast({
        title: "Success",
        description: "Client case deleted successfully",
      });
    } catch (error) {
      console.error('Error deleting case:', error);
      toast({
        title: "Error",
        description: "Failed to delete client case. Please try again.",
        variant: "destructive",
      });
    }
  };

  const addNote = async (caseId: string, note: Omit<ClientCase['notes'][0], 'id'>) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('case_notes')
        .insert([
          {
            case_id: caseId,
            content: note.content,
            note_type: note.type,
            note_date: note.date,
            note_time: note.time,
            created_by: user.id
          }
        ]);

      if (error) throw error;

      await fetchCases();
      toast({
        title: "Success",
        description: "Note added successfully",
      });
    } catch (error) {
      console.error('Error adding note:', error);
      toast({
        title: "Error",
        description: "Failed to add note",
        variant: "destructive",
      });
    }
  };

  const deleteNote = async (noteId: string) => {
    if (!user) {
      toast({
        title: "Access Denied",
        description: "Please log in to delete notes",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('case_notes')
        .delete()
        .eq('id', noteId);

      if (error) throw error;

      await fetchCases();
      toast({
        title: "Success",
        description: "Note deleted successfully",
      });
    } catch (error) {
      console.error('Error deleting note:', error);
      toast({
        title: "Error",
        description: "Failed to delete note",
        variant: "destructive",
      });
    }
  };

  const updateNoteDate = async (caseId: string, noteId: string, newDate: string) => {
    if (!user) {
      toast({
        title: "Access Denied",
        description: "Please log in to edit note dates",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('case_notes')
        .update({ note_date: newDate })
        .eq('id', noteId);

      if (error) throw error;

      await fetchCases();
      await mergeNotesOnSameDate(caseId);
      
      toast({
        title: "Success", 
        description: "Note date updated successfully",
      });
    } catch (error) {
      console.error('Error updating note date:', error);
      toast({
        title: "Error",
        description: "Failed to update note date",
        variant: "destructive",
      });
    }
  };

  const updateNote = async (noteId: string, content: string, noteType: string) => {
    if (!user) {
      toast({
        title: "Access Denied",
        description: "Please log in to edit notes",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('case_notes')
        .update({ 
          content: content,
          note_type: noteType
        })
        .eq('id', noteId);

      if (error) throw error;

      await fetchCases();
      toast({
        title: "Success",
        description: "Note updated successfully",
      });
    } catch (error) {
      console.error('Error updating note:', error);
      toast({
        title: "Error",
        description: "Failed to update note",
        variant: "destructive",
      });
    }
  };

  const mergeNotesOnSameDate = async (caseId: string) => {
    if (!user) return;

    try {
      // Get all notes for the case
      const { data: notes, error: fetchError } = await supabase
        .from('case_notes')
        .select('*')
        .eq('case_id', caseId)
        .order('note_date', { ascending: true });

      if (fetchError) throw fetchError;

      // Group notes by date
      const notesByDate: Record<string, any[]> = {};
      notes?.forEach(note => {
        if (!notesByDate[note.note_date]) {
          notesByDate[note.note_date] = [];
        }
        notesByDate[note.note_date].push(note);
      });

      // Merge notes that have the same date
      for (const [date, dateNotes] of Object.entries(notesByDate)) {
        if (dateNotes.length > 1) {
          // Keep the first note and merge content from others
          const primaryNote = dateNotes[0];
          const mergedContent = dateNotes.map(note => note.content).join('\n\n');
          const mergedTypes = [...new Set(dateNotes.map(note => note.note_type))];
          
          // Update the primary note with merged content
          const { error: updateError } = await supabase
            .from('case_notes')
            .update({
              content: mergedContent,
              note_type: mergedTypes.length === 1 ? mergedTypes[0] : 'other'
            })
            .eq('id', primaryNote.id);

          if (updateError) throw updateError;

          // Delete the other notes
          const idsToDelete = dateNotes.slice(1).map(note => note.id);
          if (idsToDelete.length > 0) {
            const { error: deleteError } = await supabase
              .from('case_notes')
              .delete()
              .in('id', idsToDelete);

            if (deleteError) throw deleteError;
          }
        }
      }

      await fetchCases();
    } catch (error) {
      console.error('Error merging notes:', error);
      toast({
        title: "Error",
        description: "Failed to merge notes",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    if (user) {
      fetchCases();
    }
  }, [user]);

  return {
    cases,
    loading,
    createCase,
    updateCase,
    deleteCase,
    addNote,
    deleteNote,
    updateNote,
    updateNoteDate,
    mergeNotesOnSameDate,
    refetch: fetchCases
  };
};
