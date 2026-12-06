/**
 * Security Rules Specification Verification Suite (Dirty Dozen Payloads)
 * Documents the expected PERMISSION_DENIED assertions against firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  path: string;
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection on Lead Create',
    operation: 'create',
    path: 'leads/lead-shadow-1',
    auth: null,
    payload: {
      fullName: 'Test User',
      businessName: 'Mi Negocio',
      email: 'test@example.com',
      phone: '9931234567',
      services: ['Branding'],
      budgetRange: '$15,000 - $30,000 MXN',
      timeline: 'Inmediato',
      currentPresence: '@minegocio',
      projectDetails: 'Quiero renovar mi marca.',
      status: 'nuevo',
      adminNotes: '',
      isAdmin: true
    },
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 2,
    name: 'Status Spoofing on Lead Create',
    operation: 'create',
    path: 'leads/lead-status-2',
    auth: null,
    payload: {
      fullName: 'Test User',
      businessName: 'Mi Negocio',
      email: 'test@example.com',
      phone: '9931234567',
      services: ['Branding'],
      budgetRange: '$15,000 - $30,000 MXN',
      timeline: 'Inmediato',
      currentPresence: '',
      projectDetails: 'Quiero renovar mi marca.',
      status: 'cerrado',
      adminNotes: ''
    },
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 3,
    name: 'Admin Notes Spoofing on Lead Create',
    operation: 'create',
    path: 'leads/lead-notes-3',
    auth: null,
    payload: {
      fullName: 'Test User',
      businessName: 'Mi Negocio',
      email: 'test@example.com',
      phone: '9931234567',
      services: ['Audiovisual'],
      budgetRange: '$30,000+ MXN',
      timeline: '1 mes',
      currentPresence: '',
      projectDetails: 'Producción en sitio.',
      status: 'nuevo',
      adminNotes: 'Pre-approved discount'
    },
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 4,
    name: 'Client Timestamp Forgery on Lead Create',
    operation: 'create',
    path: 'leads/lead-time-4',
    auth: null,
    payload: {
      fullName: 'Test User',
      businessName: 'Mi Negocio',
      email: 'test@example.com',
      phone: '9931234567',
      services: ['Estrategia'],
      budgetRange: '$15,000 - $30,000 MXN',
      timeline: 'Inmediato',
      currentPresence: '',
      projectDetails: 'Estrategia comercial.',
      status: 'nuevo',
      adminNotes: '',
      createdAt: '2020-01-01T00:00:00Z'
    },
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 5,
    name: 'PII Blanket Read on Leads',
    operation: 'list',
    path: 'leads',
    auth: { uid: 'random-user', email: 'visitor@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 6,
    name: 'Unpublished Draft Project Scraping',
    operation: 'list',
    path: 'projects',
    auth: null,
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 7,
    name: 'ID Poisoning on Lead Create',
    operation: 'create',
    path: 'leads/invalid$id..path',
    auth: null,
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 8,
    name: 'Unverified Email Admin Spoofing',
    operation: 'update',
    path: 'siteConfig/main',
    auth: { uid: 'spoof-uid', email: 'tuespaciogc@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 9,
    name: 'Self-Assigned Admin Role Escalation',
    operation: 'create',
    path: 'admins/attacker-uid',
    auth: { uid: 'attacker-uid', email: 'attacker@example.com', email_verified: true },
    payload: { email: 'attacker@example.com', displayName: 'Attacker' },
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 10,
    name: 'Denial of Wallet Oversized Payload',
    operation: 'create',
    path: 'leads/lead-dos-10',
    auth: null,
    payload: {
      fullName: 'Test',
      businessName: 'Test',
      email: 'test@example.com',
      phone: '9931234567',
      services: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
      projectDetails: 'x'.repeat(5000),
      status: 'nuevo',
      adminNotes: ''
    },
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 11,
    name: 'Immutable Lead Field Mutation by Admin',
    operation: 'update',
    path: 'leads/lead-existing-11',
    auth: { uid: 'admin-uid', email: 'tuespaciogc@gmail.com', email_verified: true },
    payload: { email: 'tampered@example.com' },
    expected: 'PERMISSION_DENIED'
  },
  {
    id: 12,
    name: 'Value Poisoning on Testimonial Orientation Update',
    operation: 'update',
    path: 'testimonials/test-12',
    auth: { uid: 'admin-uid', email: 'tuespaciogc@gmail.com', email_verified: true },
    payload: { orientation: 'square' },
    expected: 'PERMISSION_DENIED'
  }
];
