import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { loadInitialCases } from '@/lib/sampleCases';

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

const STORAGE_KEY = 'client_cases_v1';

const loadFromStorage = (): ClientCase[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Failed to load cases from storage:', error);
    return [];
  }
};

const saveToStorage = (cases: ClientCase[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
  } catch (error) {
    console.error('Failed to save cases to storage:', error);
  }
};

const todayISODate = () => new Date().toISOString().split('T')[0];

export const useClientCases = () => {
  const [cases, setCases] = useState<ClientCase[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    try {
      setCases(loadInitialCases(window.localStorage));
    } catch (error) {
      console.error('Failed to initialize cases from storage:', error);
      setCases([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const persist = useCallback((next: ClientCase[]) => {
    setCases(next);
    saveToStorage(next);
  }, []);

  const fetchCases = useCallback(async () => {
    setCases(loadFromStorage());
  }, []);

  const createCase = async (
    newCase: Omit<ClientCase, 'id' | 'createdAt' | 'lastActivity' | 'notes'> & {
      createdAt?: string;
      requirements?: Record<string, boolean>;
    }
  ) => {
    try {
      const created: ClientCase = {
        id: crypto.randomUUID(),
        clientName: newCase.clientName,
        company: newCase.company,
        email: newCase.email,
        phone: newCase.phone,
        initialContact: newCase.initialContact,
        status: newCase.status,
        value: newCase.value,
        requirements: newCase.requirements || {},
        createdAt: (newCase.createdAt || new Date().toISOString()).split('T')[0],
        lastActivity: (newCase.createdAt || new Date().toISOString()).split('T')[0],
        notes: [],
      };
      const next = [created, ...loadFromStorage()];
      persist(next);
      toast({ title: 'Success', description: 'Client case created successfully' });
    } catch (error) {
      console.error('Error creating case:', error);
      toast({ title: 'Error', description: 'Failed to create client case', variant: 'destructive' });
    }
  };

  const updateCase = async (updatedCase: ClientCase, customLastActivity?: string) => {
    try {
      const current = loadFromStorage();
      const next = current.map(c => {
        if (c.id !== updatedCase.id) return c;
        return {
          ...c,
          clientName: updatedCase.clientName,
          company: updatedCase.company,
          email: updatedCase.email,
          phone: updatedCase.phone,
          initialContact: updatedCase.initialContact,
          status: updatedCase.status,
          value: updatedCase.value,
          requirements: updatedCase.requirements || {},
          lastActivity: customLastActivity !== undefined ? customLastActivity : c.lastActivity,
        };
      });
      persist(next);
      toast({ title: 'Success', description: 'Client case updated successfully' });
    } catch (error) {
      console.error('Error updating case:', error);
      toast({ title: 'Error', description: 'Failed to update client case', variant: 'destructive' });
    }
  };

  const deleteCase = async (caseId: string) => {
    try {
      const next = loadFromStorage().filter(c => c.id !== caseId);
      persist(next);
      toast({ title: 'Success', description: 'Client case deleted successfully' });
    } catch (error) {
      console.error('Error deleting case:', error);
      toast({ title: 'Error', description: 'Failed to delete client case.', variant: 'destructive' });
    }
  };

  const addNote = async (caseId: string, note: Omit<ClientCase['notes'][0], 'id'>) => {
    try {
      const newNote = { ...note, id: crypto.randomUUID() };
      const next = loadFromStorage().map(c =>
        c.id === caseId
          ? { ...c, notes: [...c.notes, newNote], lastActivity: todayISODate() }
          : c
      );
      persist(next);
      toast({ title: 'Success', description: 'Note added successfully' });
    } catch (error) {
      console.error('Error adding note:', error);
      toast({ title: 'Error', description: 'Failed to add note', variant: 'destructive' });
    }
  };

  const deleteNote = async (noteId: string) => {
    try {
      const next = loadFromStorage().map(c => ({
        ...c,
        notes: c.notes.filter(n => n.id !== noteId),
      }));
      persist(next);
      toast({ title: 'Success', description: 'Note deleted successfully' });
    } catch (error) {
      console.error('Error deleting note:', error);
      toast({ title: 'Error', description: 'Failed to delete note', variant: 'destructive' });
    }
  };

  const mergeNotesOnSameDate = async (caseId: string) => {
    try {
      const current = loadFromStorage();
      const next = current.map(c => {
        if (c.id !== caseId) return c;
        const byDate: Record<string, ClientCase['notes']> = {};
        c.notes.forEach(n => {
          (byDate[n.date] ||= []).push(n);
        });
        const merged: ClientCase['notes'] = [];
        Object.entries(byDate).forEach(([, group]) => {
          if (group.length === 1) {
            merged.push(group[0]);
          } else {
            const types = [...new Set(group.map(n => n.type))];
            merged.push({
              ...group[0],
              content: group.map(n => n.content).join('\n\n'),
              type: (types.length === 1 ? types[0] : 'other') as ClientCase['notes'][0]['type'],
            });
          }
        });
        return { ...c, notes: merged };
      });
      persist(next);
    } catch (error) {
      console.error('Error merging notes:', error);
      toast({ title: 'Error', description: 'Failed to merge notes', variant: 'destructive' });
    }
  };

  const updateNoteDate = async (caseId: string, noteId: string, newDate: string) => {
    try {
      const next = loadFromStorage().map(c =>
        c.id === caseId
          ? { ...c, notes: c.notes.map(n => (n.id === noteId ? { ...n, date: newDate } : n)) }
          : c
      );
      persist(next);
      await mergeNotesOnSameDate(caseId);
      toast({ title: 'Success', description: 'Note date updated successfully' });
    } catch (error) {
      console.error('Error updating note date:', error);
      toast({ title: 'Error', description: 'Failed to update note date', variant: 'destructive' });
    }
  };

  const updateNote = async (noteId: string, content: string, noteType: string) => {
    try {
      const next = loadFromStorage().map(c => ({
        ...c,
        notes: c.notes.map(n =>
          n.id === noteId
            ? { ...n, content, type: noteType as ClientCase['notes'][0]['type'] }
            : n
        ),
      }));
      persist(next);
      toast({ title: 'Success', description: 'Note updated successfully' });
    } catch (error) {
      console.error('Error updating note:', error);
      toast({ title: 'Error', description: 'Failed to update note', variant: 'destructive' });
    }
  };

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
    refetch: fetchCases,
  };
};
