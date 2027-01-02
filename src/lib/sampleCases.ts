import type { ClientCase } from "@/hooks/useClientCases";

export const CASES_STORAGE_KEY = "client_cases_v1";
export const SAMPLE_CASES_SEEDED_KEY = "client_cases_samples_seeded_v1";

export const isSampleCase = (clientCase: Pick<ClientCase, "id">) => clientCase.id.startsWith("demo-");

type StoragePort = Pick<Storage, "getItem" | "setItem">;

const localDateString = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const daysAgo = (referenceDate: Date, amount: number) => {
  const date = new Date(referenceDate);
  date.setDate(date.getDate() - amount);
  return localDateString(date);
};

export const createSampleCases = (referenceDate = new Date()): ClientCase[] => {
  const today = daysAgo(referenceDate, 0);

  return [
    {
      id: "demo-active-case",
      clientName: "Maya Chen",
      company: "Juniper Creative",
      email: "maya@example.com",
      phone: "00000 00001",
      initialContact: "inbound",
      status: "active",
      createdAt: daysAgo(referenceDate, 24),
      lastActivity: daysAgo(referenceDate, 2),
      value: 48000,
      requirements: { privateCabin: true, conferenceRoom: true, openDesks: false },
      notes: [
        { id: "demo-active-note-1", date: daysAgo(referenceDate, 20), type: "call", content: "Introduced the available workspace options and learned the team is growing." },
        { id: "demo-active-note-2", date: daysAgo(referenceDate, 11), type: "meeting", content: "Visited the space. The private cabin and conference room are a good fit." },
        { id: "demo-active-note-3", date: daysAgo(referenceDate, 2), type: "follow-up", content: "Shared a draft proposal and agreed to reconnect after the team reviews it." },
      ],
    },
    {
      id: "demo-converted-case",
      clientName: "Ravi Patel",
      company: "Cedar & Finch Studio",
      email: "ravi@example.com",
      phone: "00000 00002",
      initialContact: "referral",
      status: "converted",
      createdAt: daysAgo(referenceDate, 52),
      lastActivity: daysAgo(referenceDate, 36),
      value: 72000,
      requirements: { sixSeaterRoom: true, eventHosting: true },
      notes: [
        { id: "demo-converted-note-1", date: daysAgo(referenceDate, 49), type: "email", content: "Sent an overview after an introduction from a mutual contact." },
        { id: "demo-converted-note-2", date: daysAgo(referenceDate, 43), type: "meeting", content: "Confirmed room size, event access, and preferred move-in timing." },
        { id: "demo-converted-note-3", date: daysAgo(referenceDate, 36), type: "call", content: "Client confirmed the plan. Marked the case as converted." },
      ],
    },
    {
      id: "demo-lost-case",
      clientName: "Lena Brooks",
      company: "Fieldnote Labs",
      email: "lena@example.com",
      phone: "00000 00003",
      initialContact: "linkedin",
      status: "lost",
      createdAt: daysAgo(referenceDate, 31),
      lastActivity: daysAgo(referenceDate, 18),
      value: 30000,
      requirements: { customisedSpace: true, openDesks: true },
      notes: [
        { id: "demo-lost-note-1", date: daysAgo(referenceDate, 29), type: "call", content: "Discussed flexible workspace needs and an initial budget range." },
        { id: "demo-lost-note-2", date: daysAgo(referenceDate, 24), type: "follow-up-whatsapp", content: "Sent options that matched the requested team size." },
        { id: "demo-lost-note-3", date: daysAgo(referenceDate, 18), type: "email", content: "Client chose to pause the search. Recorded the outcome for future context." },
      ],
    },
  ];
};

const parseCases = (raw: string | null): ClientCase[] => {
  if (raw === null) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed as ClientCase[] : [];
  } catch {
    return [];
  }
};

export const loadInitialCases = (storage: StoragePort, referenceDate = new Date()): ClientCase[] => {
  const savedCases = storage.getItem(CASES_STORAGE_KEY);
  if (savedCases !== null) {
    if (storage.getItem(SAMPLE_CASES_SEEDED_KEY) !== "true") {
      storage.setItem(SAMPLE_CASES_SEEDED_KEY, "true");
    }
    return parseCases(savedCases);
  }

  if (storage.getItem(SAMPLE_CASES_SEEDED_KEY) === "true") return [];

  const samples = createSampleCases(referenceDate);
  storage.setItem(CASES_STORAGE_KEY, JSON.stringify(samples));
  storage.setItem(SAMPLE_CASES_SEEDED_KEY, "true");
  return samples;
};