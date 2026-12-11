// =====================================================================
// DRIVEDESK - LOCAL STORAGE / MOCK DATABASE & BUSINESS ENGINE
// =====================================================================
import type {
  Candidate,
  Package,
  Enrollment,
  Payment,
  Instructor,
  InstructorLeave,
  Vehicle,
  Appointment,
  RTOTrainingRecord,
  Expense,
  CandidateNote,
  Holiday,
  SchoolSettings,
  ActivityLogItem,
  EnrollmentCalculatedStats,
  CandidateWithStats,
  UserRole,
  Enquiry,
  EnquiryStatus,
  EnquiryServiceType,
  AttributionSource,
  LandingPageConfig,
  LandingCourseConfig,
  LandingOfferConfig,
  OfferBenefitType,
  SchoolVideoItem,
  RenewalCase,
  RenewalHistoryEntry,
} from '../types';
import { supabase } from './supabase';
import { getTodayIST, addDaysYMD } from './formatters';
import { DEFAULT_LANDING_CONFIG, DEFAULT_OFFERS, DEFAULT_VIDEOS } from '../data/landingData';

export function normalizeSource(source?: string | null): AttributionSource {
  const s = (source || '').trim().toLowerCase();
  if (!s) return 'unknown';
  if (s === 'ig' || s === 'insta' || s === 'instagram') return 'instagram';
  if (s === 'fb' || s === 'facebook') return 'facebook';
  if (s === 'yt' || s === 'youtube') return 'youtube';
  if (s === 'wa' || s === 'whatsapp') return 'whatsapp';
  if (s === 'direct' || s === 'website') return 'direct';
  if (s === 'phone' || s === 'call') return 'phone';
  if (s === 'walk-in' || s === 'walk_in' || s === 'walkin') return 'walk_in';
  if (s === 'unknown') return 'unknown';
  return s;
}

export function isRenewalCourseText(text?: string | null): boolean {
  const lower = (text || '').toLowerCase();
  return (
    lower.includes('renewal') ||
    lower.includes('endorsement')
  );
}

export function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

const STORAGE_KEYS = {
  SETTINGS: 'gem_settings',
  LANDING_CONFIG: 'gem_landing_config',
  PACKAGES: 'gem_packages',
  DELETED_PACKAGES: 'gem_deleted_packages',
  CANDIDATES: 'gem_candidates',
  DELETED_CANDIDATES: 'gem_deleted_candidates',
  ENROLLMENTS: 'gem_enrollments',
  PAYMENTS: 'gem_payments',
  INSTRUCTORS: 'gem_instructors',
  DELETED_INSTRUCTORS: 'gem_deleted_instructors',
  INSTRUCTOR_LEAVES: 'gem_leaves',
  VEHICLES: 'gem_vehicles',
  DELETED_VEHICLES: 'gem_deleted_vehicles',
  APPOINTMENTS: 'gem_appointments',
  RTO: 'gem_rto',
  EXPENSES: 'gem_expenses',
  NOTES: 'gem_notes',
  HOLIDAYS: 'gem_holidays',
  ACTIVITY_LOG: 'gem_activity_log',
  ENQUIRIES: 'gem_enquiries',
  OFFERS: 'gem_offers',
  VIDEOS: 'gem_videos',
  RENEWAL_CASES: 'gem_renewal_cases',
  INIT_FLAG: 'gem_clean_database_v3',
};

// --- DEFAULT CLEAN DATA ---
export const DEFAULT_SETTINGS: SchoolSettings = {
  id: 1,
  school_name: 'Gym Driving School',
  address: 'Ballari, Karnataka 583101',
  phone: '+91 98450 12345',
  gst_number: '',
  receipt_footer_text: 'Thank you for choosing Gym Driving School. Safe driving begins here! Terms & conditions apply.',
  slot_length: 30,
  cancellation_cutoff_hours: 3,
  absent_consumes_class: true,
  default_package_validity_days: 90,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
};

export const DEFAULT_PACKAGE_IDS = {
  BASIC_CAR: '10000000-0000-4000-8000-000000000001',
  STANDARD_CAR: '10000000-0000-4000-8000-000000000002',
  CAR_LICENCE: '10000000-0000-4000-8000-000000000003',
  BIKE: '10000000-0000-4000-8000-000000000004',
};

export const DEFAULT_VEHICLE_IDS = {
  DZIRE: '20000000-0000-4000-8000-000000000001',
  NIOS: '20000000-0000-4000-8000-000000000002',
  ACTIVA: '20000000-0000-4000-8000-000000000003',
};

export const DEFAULT_INSTRUCTOR_IDS = {
  RAMESH: '30000000-0000-4000-8000-000000000001',
  SURESH: '30000000-0000-4000-8000-000000000002',
  PRIYA: '30000000-0000-4000-8000-000000000003',
};

export const DEFAULT_PACKAGES: Package[] = [
  {
    id: DEFAULT_PACKAGE_IDS.STANDARD_CAR,
    name: 'Four-Wheeler Comprehensive',
    vehicle_type: 'car',
    total_classes: 20,
    fee: 8000,
    validity_days: 60,
    description: '20 classes (30 min each). Complete end-to-end practical curriculum including hill start, reverse, and highway driving.',
    is_active: true,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: DEFAULT_PACKAGE_IDS.BIKE,
    name: 'Two-Wheeler Training',
    vehicle_type: 'bike',
    total_classes: 10,
    fee: 4000,
    validity_days: 30,
    description: '10 classes (30 min each). Balance, clutch coordination, traffic etiquette, and figure-8 training for RTO test.',
    is_active: true,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: DEFAULT_PACKAGE_IDS.CAR_LICENCE,
    name: 'Car + Licence Complete Package',
    vehicle_type: 'car',
    total_classes: 20,
    fee: 12000,
    validity_days: 90,
    description: '20 practical classes + complete RTO documentation assistance, slot booking, and test day vehicle assistance.',
    is_active: true,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: DEFAULT_PACKAGE_IDS.BASIC_CAR,
    name: 'Basic Car Training (10 Days Refresher)',
    vehicle_type: 'car',
    total_classes: 10,
    fee: 5000,
    validity_days: 45,
    description: '10 practical classes (30 min each). Ideal for beginners to learn car control and steering basics.',
    is_active: true,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
];

export const DEFAULT_VEHICLES: Vehicle[] = [
  {
    id: DEFAULT_VEHICLE_IDS.DZIRE,
    registration_number: 'KA-01-AB-1234',
    type: 'car',
    model: 'Maruti Suzuki Dzire (Manual)',
    assigned_instructor_id: DEFAULT_INSTRUCTOR_IDS.RAMESH,
    insurance_expiry: '2026-12-15',
    pollution_expiry: '2026-11-20',
    fitness_expiry: '2028-04-10',
    last_service_date: '2026-09-10',
    next_service_date: '2026-12-10',
    status: 'available',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: DEFAULT_VEHICLE_IDS.NIOS,
    registration_number: 'KA-03-CD-5678',
    type: 'car',
    model: 'Hyundai Grand i10 Nios',
    assigned_instructor_id: DEFAULT_INSTRUCTOR_IDS.SURESH,
    insurance_expiry: '2026-10-25', // Expiring soon (<30 days from Oct)
    pollution_expiry: '2026-10-18', // Expiring soon
    fitness_expiry: '2027-08-15',
    last_service_date: '2026-08-01',
    next_service_date: '2026-10-20',
    status: 'available',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: DEFAULT_VEHICLE_IDS.ACTIVA,
    registration_number: 'KA-05-EF-9012',
    type: 'bike',
    model: 'Honda Activa 6G',
    assigned_instructor_id: DEFAULT_INSTRUCTOR_IDS.PRIYA,
    insurance_expiry: '2027-01-30',
    pollution_expiry: '2026-12-05',
    fitness_expiry: '2029-02-14',
    last_service_date: '2026-07-22',
    next_service_date: '2026-11-22',
    status: 'available',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
];

export const DEFAULT_INSTRUCTORS: Instructor[] = [
  {
    id: DEFAULT_INSTRUCTOR_IDS.RAMESH,
    name: 'Ramesh Kumar',
    mobile: '9845012345',
    licence_number: 'KA0120100014289',
    licence_expiry: '2029-05-15',
    working_start_time: '06:00',
    working_end_time: '20:00',
    assigned_vehicle_id: DEFAULT_VEHICLE_IDS.DZIRE,
    status: 'active',
    joining_date: '2022-03-15',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: DEFAULT_INSTRUCTOR_IDS.SURESH,
    name: 'Suresh Gowda',
    mobile: '9741234567',
    licence_number: 'KA0320140023910',
    licence_expiry: '2028-11-20',
    working_start_time: '07:00',
    working_end_time: '19:00',
    assigned_vehicle_id: DEFAULT_VEHICLE_IDS.NIOS,
    status: 'active',
    joining_date: '2023-01-10',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: DEFAULT_INSTRUCTOR_IDS.PRIYA,
    name: 'Priya Sharma',
    mobile: '9980123456',
    licence_number: 'KA0520180031844',
    licence_expiry: '2030-08-10',
    working_start_time: '08:00',
    working_end_time: '18:00',
    assigned_vehicle_id: DEFAULT_VEHICLE_IDS.ACTIVA,
    status: 'active',
    joining_date: '2024-06-01',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
];

// Helper to seed candidates, enrollments, payments
function generateSeedCandidatesAndData() {
  const candidatesData = [
    {
      code: 'DS0001',
      name: 'Aarav Sharma',
      mobile: '9845112233',
      alt: '9845112234',
      addr: '12, 4th Main, Domlur, Bengaluru',
      dob: '1998-05-14',
      joining: '2026-09-01',
      ll: 'KA01/2026/0049102',
      pkgId: 'pkg-3',
      disc: 500,
      paid: 8000,
      status: 'active',
      instId: 'inst-1',
      vehId: 'veh-1',
    },
    {
      code: 'DS0002',
      name: 'Ananya Rao',
      mobile: '9900223344',
      alt: '',
      addr: '88, 12th Cross, Indiranagar, Bengaluru',
      dob: '2001-11-20',
      joining: '2026-09-05',
      ll: 'KA03/2026/0018274',
      pkgId: 'pkg-2',
      disc: 0,
      paid: 8000, // Fully paid
      status: 'active',
      instId: 'inst-2',
      vehId: 'veh-2',
    },
    {
      code: 'DS0003',
      name: 'Rohan Verma',
      mobile: '9880334455',
      alt: '9880334456',
      addr: '5/A, HAL 2nd Stage, Kodihalli, Bengaluru',
      dob: '1995-03-08',
      joining: '2026-09-10',
      ll: 'KA01/2026/0091823',
      pkgId: 'pkg-1',
      disc: 0,
      paid: 2500, // Pending ₹2,500
      status: 'active',
      instId: 'inst-1',
      vehId: 'veh-1',
    },
    {
      code: 'DS0004',
      name: 'Divya Nair',
      mobile: '9740445566',
      alt: '',
      addr: '71, Defense Colony, Indiranagar, Bengaluru',
      dob: '2000-07-25',
      joining: '2026-09-12',
      ll: 'KA03/2026/0034921',
      pkgId: 'pkg-4',
      disc: 200,
      paid: 3800, // Fully paid
      status: 'active',
      instId: 'inst-3',
      vehId: 'veh-3',
    },
    {
      code: 'DS0005',
      name: 'Vikram Singh',
      mobile: '9611556677',
      alt: '9611556678',
      addr: '402, Prestige Tower, Old Airport Rd, Bengaluru',
      dob: '1992-12-02',
      joining: '2026-08-20',
      ll: 'KA01/2026/0055219',
      pkgId: 'pkg-2',
      disc: 0,
      paid: 8000,
      status: 'completed',
      instId: 'inst-1',
      vehId: 'veh-1',
    },
    {
      code: 'DS0006',
      name: 'Sneha Patel',
      mobile: '9845667788',
      alt: '',
      addr: '19, Cambridge Road, Ulsoor, Bengaluru',
      dob: '1999-04-18',
      joining: '2026-09-15',
      ll: 'KA01/2026/0067812',
      pkgId: 'pkg-3',
      disc: 1000,
      paid: 6000, // Pending ₹5,000
      status: 'active',
      instId: 'inst-1',
      vehId: 'veh-1',
    },
    {
      code: 'DS0007',
      name: 'Mohammed Zaid',
      mobile: '9945778899',
      alt: '9945778800',
      addr: '104, Mosque Road, Frazer Town, Bengaluru',
      dob: '1996-09-30',
      joining: '2026-09-18',
      ll: 'KA03/2026/0078912',
      pkgId: 'pkg-1',
      disc: 0,
      paid: 5000,
      status: 'active',
      instId: 'inst-2',
      vehId: 'veh-2',
    },
    {
      code: 'DS0008',
      name: 'Pooja Hegde',
      mobile: '9731889900',
      alt: '',
      addr: '23, 6th Cross, Thippasandra, Bengaluru',
      dob: '2002-02-14',
      joining: '2026-09-20',
      ll: 'KA01/2026/0089012',
      pkgId: 'pkg-2',
      disc: 500,
      paid: 4000, // Pending ₹3,500
      status: 'active',
      instId: 'inst-1',
      vehId: 'veh-1',
    },
    {
      code: 'DS0009',
      name: 'Karthik Reddy',
      mobile: '9844990011',
      alt: '',
      addr: '501, Sobha City, Thanisandra, Bengaluru',
      dob: '1994-06-19',
      joining: '2026-09-22',
      ll: 'KA01/2026/0090123',
      pkgId: 'pkg-3',
      disc: 0,
      paid: 12000,
      status: 'active',
      instId: 'inst-1',
      vehId: 'veh-1',
    },
    {
      code: 'DS0010',
      name: 'Neha Kulkarni',
      mobile: '9620001122',
      alt: '',
      addr: '34, 1st Cross, Jeevan Bima Nagar, Bengaluru',
      dob: '1997-10-10',
      joining: '2026-09-25',
      ll: 'KA03/2026/0011234',
      pkgId: 'pkg-4',
      disc: 0,
      paid: 2000, // Pending ₹2,000
      status: 'active',
      instId: 'inst-3',
      vehId: 'veh-3',
    },
    {
      code: 'DS0011',
      name: 'Sanjay Joshi',
      mobile: '9886112233',
      alt: '9886112234',
      addr: '67, Rustam Bagh, HAL Road, Bengaluru',
      dob: '1989-08-05',
      joining: '2026-08-15',
      ll: 'KA01/2026/0022345',
      pkgId: 'pkg-2',
      disc: 0,
      paid: 8000,
      status: 'completed',
      instId: 'inst-2',
      vehId: 'veh-2',
    },
    {
      code: 'DS0012',
      name: 'Preeti Menon',
      mobile: '9742223344',
      alt: '',
      addr: '15, Wind Tunnel Road, Murugeshpalya, Bengaluru',
      dob: '2001-01-29',
      joining: '2026-09-28',
      ll: 'KA03/2026/0033456',
      pkgId: 'pkg-1',
      disc: 0,
      paid: 3000, // Pending ₹2,000
      status: 'active',
      instId: 'inst-2',
      vehId: 'veh-2',
    },
    {
      code: 'DS0013',
      name: 'Aditya Das',
      mobile: '9632334455',
      alt: '',
      addr: '8, BDA Layout, Domlur, Bengaluru',
      dob: '1995-11-12',
      joining: '2026-09-29',
      ll: 'KA01/2026/0044567',
      pkgId: 'pkg-2',
      disc: 500,
      paid: 5000, // Pending ₹2,500
      status: 'active',
      instId: 'inst-1',
      vehId: 'veh-1',
    },
    {
      code: 'DS0014',
      name: 'Meera Iyer',
      mobile: '9845445566',
      alt: '',
      addr: '92, 10th Main, Malleshwaram, Bengaluru',
      dob: '2003-03-03',
      joining: '2026-10-01',
      ll: '',
      pkgId: 'pkg-1',
      disc: 0,
      paid: 1000, // Pending ₹4,000
      status: 'hold',
      instId: 'inst-2',
      vehId: 'veh-2',
    },
    {
      code: 'DS0015',
      name: 'Rahul Roy',
      mobile: '9901556677',
      alt: '',
      addr: '44, CMH Road, Indiranagar, Bengaluru',
      dob: '1993-05-22',
      joining: '2026-10-02',
      ll: 'KA01/2026/0055678',
      pkgId: 'pkg-3',
      disc: 1000,
      paid: 5000, // Pending ₹6,000
      status: 'active',
      instId: 'inst-1',
      vehId: 'veh-1',
    },
  ];

  const candidates: Candidate[] = [];
  const enrollments: Enrollment[] = [];
  const payments: Payment[] = [];
  const appointments: Appointment[] = [];
  const rtoList: RTOTrainingRecord[] = [];
  const notesList: CandidateNote[] = [];

  let receiptCounter = 1001;

  const pkgMap: Record<string, string> = {
    'pkg-1': DEFAULT_PACKAGE_IDS.BASIC_CAR,
    'pkg-2': DEFAULT_PACKAGE_IDS.STANDARD_CAR,
    'pkg-3': DEFAULT_PACKAGE_IDS.CAR_LICENCE,
    'pkg-4': DEFAULT_PACKAGE_IDS.BIKE,
  };
  const instMap: Record<string, string> = {
    'inst-1': DEFAULT_INSTRUCTOR_IDS.RAMESH,
    'inst-2': DEFAULT_INSTRUCTOR_IDS.SURESH,
    'inst-3': DEFAULT_INSTRUCTOR_IDS.PRIYA,
  };
  const vehMap: Record<string, string> = {
    'veh-1': DEFAULT_VEHICLE_IDS.DZIRE,
    'veh-2': DEFAULT_VEHICLE_IDS.NIOS,
    'veh-3': DEFAULT_VEHICLE_IDS.ACTIVA,
  };

  const createdCandidates: Array<{ id: string; enrId: string }> = [];

  candidatesData.forEach((cd, index) => {
    const candidateId = generateUUID();
    const enrollmentId = generateUUID();
    createdCandidates.push({ id: candidateId, enrId: enrollmentId });

    const realPkgId = pkgMap[cd.pkgId] || DEFAULT_PACKAGE_IDS.BASIC_CAR;
    const pkg = DEFAULT_PACKAGES.find((p) => p.id === realPkgId) || DEFAULT_PACKAGES[0];
    const realInstId = instMap[cd.instId] || DEFAULT_INSTRUCTOR_IDS.RAMESH;
    const realVehId = vehMap[cd.vehId] || DEFAULT_VEHICLE_IDS.DZIRE;

    candidates.push({
      id: candidateId,
      candidate_code: cd.code,
      full_name: cd.name,
      mobile: cd.mobile,
      alt_mobile: cd.alt || undefined,
      address: cd.addr,
      date_of_birth: cd.dob,
      joining_date: cd.joining,
      ll_number: cd.ll || undefined,
      ll_issue_date: cd.ll ? '2026-08-15' : undefined,
      ll_expiry_date: cd.ll ? '2027-02-14' : undefined,
      status: cd.status as any,
      notes_summary: `Enrolled in ${pkg.name}. Preferred slot morning.`,
      deleted_at: null,
      created_at: `${cd.joining}T10:00:00Z`,
      updated_at: `${cd.joining}T10:00:00Z`,
    });

    enrollments.push({
      id: enrollmentId,
      candidate_id: candidateId,
      package_id: pkg.id,
      package_name: pkg.name,
      vehicle_type: pkg.vehicle_type,
      start_date: cd.joining,
      total_classes: pkg.total_classes,
      total_fee: pkg.fee,
      discount_amount: cd.disc,
      status: cd.status === 'completed' ? 'completed' : 'active',
      expiry_date: '2026-12-31',
      created_at: `${cd.joining}T10:05:00Z`,
      updated_at: `${cd.joining}T10:05:00Z`,
    });

    if (cd.paid > 0) {
      payments.push({
        id: generateUUID(),
        enrollment_id: enrollmentId,
        candidate_id: candidateId,
        amount: cd.paid,
        payment_date: cd.joining,
        mode: index % 2 === 0 ? 'upi' : 'cash',
        receipt_number: `R-${receiptCounter++}`,
        remarks: 'Admission initial payment',
        is_reversal: false,
        created_by: undefined,
        created_at: `${cd.joining}T10:10:00Z`,
      });
    }

    // Add some completed/upcoming classes
    const classesCount = cd.status === 'completed' ? pkg.total_classes : Math.min(index * 2 + 1, pkg.total_classes - 2);
    for (let c = 0; c < Math.min(classesCount, 4); c++) {
      const dayOffset = c * 2;
      const appDate = `2026-09-${String(10 + dayOffset).padStart(2, '0')}`;
      appointments.push({
        id: generateUUID(),
        enrollment_id: enrollmentId,
        candidate_id: candidateId,
        instructor_id: realInstId,
        vehicle_id: realVehId,
        appointment_date: appDate,
        start_time: '08:00',
        end_time: '08:30',
        status: 'completed',
        remarks: `Class #${c + 1} completed smoothly.`,
        created_at: '2026-09-01T10:00:00Z',
        updated_at: '2026-09-01T10:00:00Z',
      });
    }

    // RTO Tracking record
    rtoList.push({
      id: generateUUID(),
      enrollment_id: enrollmentId,
      candidate_id: candidateId,
      stage: cd.status === 'completed' ? 'licence_received' : cd.ll ? 'training_ongoing' : 'll_pending',
      ll_number: cd.ll || undefined,
      test_date: cd.status === 'completed' ? '2026-09-25' : index === 0 ? '2026-10-08' : undefined,
      test_time: '11:00',
      test_result: cd.status === 'completed' ? 'pass' : 'pending',
      licence_number: cd.status === 'completed' ? `DL012026${1000 + index}` : undefined,
      licence_received_date: cd.status === 'completed' ? '2026-09-28' : undefined,
      remarks: 'Documents verified at Ballari RTO.',
      created_at: '2026-09-01T10:00:00Z',
      updated_at: '2026-09-01T10:00:00Z',
    });

    // Notes
    if (index % 3 === 0) {
      notesList.push({
        id: generateUUID(),
        candidate_id: candidateId,
        note_text: 'Follow-up for remaining balance payment before practical test.',
        follow_up_date: '2026-10-07',
        is_done: false,
        created_by: 'Staff',
        created_at: '2026-10-01T14:30:00Z',
      });
    }
  });

  // Today's Appointments (2026-10-06)
  const todayApps: Appointment[] = [
    {
      id: generateUUID(),
      enrollment_id: createdCandidates[0]?.enrId || generateUUID(),
      candidate_id: createdCandidates[0]?.id || generateUUID(),
      instructor_id: DEFAULT_INSTRUCTOR_IDS.RAMESH,
      vehicle_id: DEFAULT_VEHICLE_IDS.DZIRE,
      appointment_date: '2026-10-06',
      start_time: '07:00',
      end_time: '07:30',
      status: 'completed',
      remarks: 'Clutch control in Indiranagar morning traffic',
      created_at: '2026-10-05T10:00:00Z',
      updated_at: '2026-10-06T07:35:00Z',
    },
    {
      id: generateUUID(),
      enrollment_id: createdCandidates[1]?.enrId || generateUUID(),
      candidate_id: createdCandidates[1]?.id || generateUUID(),
      instructor_id: DEFAULT_INSTRUCTOR_IDS.SURESH,
      vehicle_id: DEFAULT_VEHICLE_IDS.NIOS,
      appointment_date: '2026-10-06',
      start_time: '08:00',
      end_time: '08:30',
      status: 'booked',
      remarks: 'Reverse parking and 3-point turn practice',
      created_at: '2026-10-05T11:00:00Z',
      updated_at: '2026-10-05T11:00:00Z',
    },
    {
      id: generateUUID(),
      enrollment_id: createdCandidates[3]?.enrId || generateUUID(),
      candidate_id: createdCandidates[3]?.id || generateUUID(),
      instructor_id: DEFAULT_INSTRUCTOR_IDS.PRIYA,
      vehicle_id: DEFAULT_VEHICLE_IDS.ACTIVA,
      appointment_date: '2026-10-06',
      start_time: '09:00',
      end_time: '09:30',
      status: 'booked',
      remarks: 'Two wheeler figure-8 track test practice',
      created_at: '2026-10-05T12:00:00Z',
      updated_at: '2026-10-05T12:00:00Z',
    },
    {
      id: generateUUID(),
      enrollment_id: createdCandidates[5]?.enrId || generateUUID(),
      candidate_id: createdCandidates[5]?.id || generateUUID(),
      instructor_id: DEFAULT_INSTRUCTOR_IDS.RAMESH,
      vehicle_id: DEFAULT_VEHICLE_IDS.DZIRE,
      appointment_date: '2026-10-06',
      start_time: '10:00',
      end_time: '10:30',
      status: 'booked',
      remarks: 'Flyover hill start and handbrake synchronization',
      created_at: '2026-10-05T14:00:00Z',
      updated_at: '2026-10-05T14:00:00Z',
    },
  ];

  // Tomorrow's Appointments (2026-10-07)
  const tomorrowApps: Appointment[] = [
    {
      id: generateUUID(),
      enrollment_id: createdCandidates[2]?.enrId || generateUUID(),
      candidate_id: createdCandidates[2]?.id || generateUUID(),
      instructor_id: DEFAULT_INSTRUCTOR_IDS.RAMESH,
      vehicle_id: DEFAULT_VEHICLE_IDS.DZIRE,
      appointment_date: '2026-10-07',
      start_time: '07:30',
      end_time: '08:00',
      status: 'booked',
      remarks: 'Steering accuracy and lane changing',
      created_at: '2026-10-05T10:00:00Z',
      updated_at: '2026-10-05T10:00:00Z',
    },
    {
      id: generateUUID(),
      enrollment_id: createdCandidates[6]?.enrId || generateUUID(),
      candidate_id: createdCandidates[6]?.id || generateUUID(),
      instructor_id: DEFAULT_INSTRUCTOR_IDS.SURESH,
      vehicle_id: DEFAULT_VEHICLE_IDS.NIOS,
      appointment_date: '2026-10-07',
      start_time: '08:30',
      end_time: '09:00',
      status: 'booked',
      remarks: 'Highway ramp entering and exiting',
      created_at: '2026-10-05T11:00:00Z',
      updated_at: '2026-10-05T11:00:00Z',
    },
  ];

  appointments.push(...todayApps, ...tomorrowApps);

  const defaultExpenses: Expense[] = [
    {
      id: generateUUID(),
      expense_date: '2026-10-01',
      category: 'fuel',
      amount: 2500,
      vehicle_id: DEFAULT_VEHICLE_IDS.DZIRE,
      payment_mode: 'upi',
      description: 'Petrol refuel Dzire KA-01-AB-1234',
      created_by: undefined,
      created_at: '2026-10-01T09:00:00Z',
    },
    {
      id: generateUUID(),
      expense_date: '2026-10-02',
      category: 'fuel',
      amount: 2200,
      vehicle_id: DEFAULT_VEHICLE_IDS.NIOS,
      payment_mode: 'upi',
      description: 'Petrol refuel i10 KA-03-CD-5678',
      created_by: undefined,
      created_at: '2026-10-02T10:00:00Z',
    },
    {
      id: generateUUID(),
      expense_date: '2026-10-03',
      category: 'office',
      amount: 1500,
      vehicle_id: null,
      payment_mode: 'cash',
      description: 'Office tea, water cans and receipt book stationery',
      created_by: undefined,
      created_at: '2026-10-03T11:00:00Z',
    },
    {
      id: generateUUID(),
      expense_date: '2026-10-04',
      category: 'vehicle_service',
      amount: 3200,
      vehicle_id: DEFAULT_VEHICLE_IDS.DZIRE,
      payment_mode: 'card',
      description: 'Wheel alignment and brake shoe check at authorized service center',
      created_by: undefined,
      created_at: '2026-10-04T16:00:00Z',
    },
    {
      id: generateUUID(),
      expense_date: '2026-10-05',
      category: 'salary',
      amount: 45000,
      vehicle_id: null,
      payment_mode: 'bank_transfer',
      description: 'Instructors and front-desk September monthly salary disbursement',
      created_by: undefined,
      created_at: '2026-10-05T12:00:00Z',
    },
  ];

  const defaultHolidays: Holiday[] = [
    { id: generateUUID(), date: '2026-10-02', description: 'Gandhi Jayanti', created_at: '2026-01-01T00:00:00Z' },
    { id: generateUUID(), date: '2026-10-20', description: 'Ayudha Pooja / Vijayadashami', created_at: '2026-01-01T00:00:00Z' },
    { id: generateUUID(), date: '2026-11-01', description: 'Kannada Rajyotsava', created_at: '2026-01-01T00:00:00Z' },
    { id: generateUUID(), date: '2026-11-08', description: 'Deepavali', created_at: '2026-01-01T00:00:00Z' },
  ];

  return { candidates, enrollments, payments, appointments, rtoList, notesList, defaultExpenses, defaultHolidays };
}

// Supabase PostgreSQL Allowed Columns Whitelist (prevents schema cache errors)
const DB_ALLOWED_COLUMNS: Record<string, string[]> = {
  candidates: [
    'id', 'candidate_code', 'full_name', 'mobile', 'alt_mobile',
    'address', 'date_of_birth', 'joining_date', 'll_number',
    'll_issue_date', 'll_expiry_date', 'status', 'notes_summary',
    'source', 'campaign', 'enquiry_id',
    'deleted_at', 'created_at', 'updated_at', 'admin_id'
  ],
  enrollments: [
    'id', 'candidate_id', 'package_id', 'start_date', 'total_classes',
    'total_fee', 'discount_amount', 'status', 'expiry_date',
    'source', 'campaign', 'enquiry_id',
    'offer_id', 'offer_slug', 'offer_title', 'offer_benefit_type',
    'offer_terms_snapshot', 'offer_eligibility_snapshot', 'offer_eligibility_confirmed',
    'original_fee', 'agreed_fee', 'payment_plan',
    'linked_enrollment_id', 'friend_discount_amount', 'friend_discount_applied',
    'schedule_change_allowed', 'schedule_change_used', 'schedule_change_used_at',
    'schedule_change_appointment_id', 'everyday_route_allowed',
    'created_at', 'updated_at', 'admin_id'
  ],
  payments: [
    'id', 'enrollment_id', 'candidate_id', 'amount', 'payment_date',
    'mode', 'receipt_number', 'remarks', 'is_reversal',
    'reverses_payment_id', 'created_by', 'created_at', 'admin_id'
  ],
  appointments: [
    'id', 'enrollment_id', 'candidate_id', 'instructor_id',
    'vehicle_id', 'appointment_date', 'start_time', 'end_time',
    'status', 'remarks', 'rescheduled_from_id',
    'schedule_change_benefit_used', 'schedule_change_notice_hours',
    'custom_route_requested', 'custom_route_approval_status',
    'custom_route_approved_by', 'custom_route_approved_at',
    'created_by', 'deleted_at', 'created_at', 'updated_at', 'admin_id'
  ],
  vehicles: [
    'id', 'registration_number', 'type', 'model', 'assigned_instructor_id',
    'insurance_expiry', 'pollution_expiry', 'fitness_expiry',
    'last_service_date', 'next_service_date', 'status',
    'created_at', 'updated_at', 'admin_id'
  ],
  instructors: [
    'id', 'name', 'mobile', 'licence_number', 'licence_expiry',
    'working_start_time', 'working_end_time', 'assigned_vehicle_id',
    'status', 'joining_date', 'created_at', 'updated_at', 'admin_id'
  ],
  packages: [
    'id', 'name', 'vehicle_type', 'total_classes', 'fee',
    'validity_days', 'description', 'is_active',
    'created_at', 'updated_at', 'admin_id'
  ],
  settings: [
    'id', 'school_name', 'address', 'phone', 'gst_number',
    'receipt_footer_text', 'slot_length', 'cancellation_cutoff_hours',
    'absent_consumes_class', 'default_package_validity_days',
    'created_at', 'updated_at', 'admin_id'
  ],
  expenses: [
    'id', 'expense_date', 'category', 'amount', 'vehicle_id', 'instructor_id',
    'payment_mode', 'description', 'created_by', 'created_at', 'admin_id'
  ],
  candidate_notes: [
    'id', 'candidate_id', 'note_text', 'follow_up_date', 'is_done',
    'created_by', 'created_at', 'admin_id'
  ],
  rto_tracking: [
    'id', 'enrollment_id', 'stage', 'll_number', 'test_date',
    'test_time', 'test_result', 'licence_number',
    'licence_received_date', 'remarks', 'created_at', 'updated_at', 'admin_id'
  ],
  activity_log: [
    'id', 'user_id', 'table_name', 'record_id', 'action',
    'old_values', 'new_values', 'created_at', 'admin_id'
  ],
  enquiries: [
    'id', 'full_name', 'phone', 'course_interest', 'service_type',
    'package_id', 'licence_expiry_date', 'expiry_unknown',
    'source', 'campaign', 'offer_id', 'offer_slug', 'offer_title',
    'contacted_at', 'converted_at', 'renewal_case_id',
    'message', 'status', 'admin_id', 'notes', 'created_at', 'updated_at'
  ],
  offers: [
    'id', 'admin_id', 'slug', 'title', 'badge', 'description',
    'eligibility', 'terms', 'status', 'benefit_type', 'discount_percent',
    'discount_amount', 'applicable_package_ids', 'cta_text',
    'created_at', 'updated_at'
  ],
  renewal_cases: [
    'id', 'admin_id', 'enquiry_id', 'full_name', 'phone', 'licence_number',
    'licence_expiry_date', 'expiry_unknown', 'follow_up_status', 'notes',
    'reminder_days_before', 'last_completed_at', 'history', 'source',
    'campaign', 'created_at', 'updated_at'
  ],
  school_videos: [
    'id', 'admin_id', 'sort_order', 'title', 'duration', 'orientation',
    'status', 'featured_on_homepage', 'video_url', 'poster_url',
    'description', 'created_at', 'updated_at'
  ],
  landing_settings: [
    'id', 'admin_id', 'config', 'created_at', 'updated_at'
  ],
};

function sanitizePayload(
  table: string,
  payload: any,
  activeUserId?: string | null,
  activeSchoolAdminId?: string | null
): any {
  if (!payload) return payload;
  const allowed = DB_ALLOWED_COLUMNS[table];
  const cleaned: Record<string, any> = {};
  if (allowed) {
    for (const col of allowed) {
      if (col in payload && payload[col] !== undefined) {
        cleaned[col] = payload[col];
      }
    }
  } else {
    Object.assign(cleaned, payload);
  }

  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const targetAdminId = activeSchoolAdminId || activeUserId;

  // Stamped with school admin ID so both Admin and Staff belonging to this school share live access
  if ('admin_id' in DB_ALLOWED_COLUMNS[table] || allowed?.includes('admin_id')) {
    if (targetAdminId && uuidRegex.test(targetAdminId)) {
      cleaned.admin_id = targetAdminId;
    } else {
      cleaned.admin_id = null;
    }
  }

  // Clean UUID / nullable foreign keys to prevent syntax error:
  if ('created_by' in cleaned) {
    if (!cleaned.created_by || !uuidRegex.test(cleaned.created_by)) {
      cleaned.created_by = (activeUserId && uuidRegex.test(activeUserId)) ? activeUserId : null;
    }
  }
  if ('assigned_vehicle_id' in cleaned && (!cleaned.assigned_vehicle_id || !uuidRegex.test(cleaned.assigned_vehicle_id))) {
    cleaned.assigned_vehicle_id = null;
  }
  if ('rescheduled_from_id' in cleaned && (!cleaned.rescheduled_from_id || !uuidRegex.test(cleaned.rescheduled_from_id))) {
    cleaned.rescheduled_from_id = null;
  }
  if ('reverses_payment_id' in cleaned && (!cleaned.reverses_payment_id || !uuidRegex.test(cleaned.reverses_payment_id))) {
    cleaned.reverses_payment_id = null;
  }
  if ('vehicle_id' in cleaned && cleaned.vehicle_id !== null && (!cleaned.vehicle_id || !uuidRegex.test(cleaned.vehicle_id))) {
    cleaned.vehicle_id = null;
  }
  if ('instructor_id' in cleaned && cleaned.instructor_id !== null && (!cleaned.instructor_id || !uuidRegex.test(cleaned.instructor_id))) {
    cleaned.instructor_id = null;
  }
  const nullableUuidFields = [
    'enquiry_id',
    'package_id',
    'renewal_case_id',
    'linked_enrollment_id',
    'schedule_change_appointment_id',
  ];
  for (const field of nullableUuidFields) {
    if (field in cleaned && cleaned[field] !== null && (!cleaned[field] || !uuidRegex.test(cleaned[field]))) {
      cleaned[field] = null;
    }
  }

  if (table === 'rto_tracking') {
    // Pack test_type & rto_office metadata into remarks column so Supabase persists them
    const metaObj: Record<string, any> = {};
    if (payload.test_type) metaObj.test_type = payload.test_type;
    if (payload.rto_office) metaObj.rto_office = payload.rto_office;

    let userRemarks = payload.remarks || '';
    if (typeof userRemarks === 'string' && userRemarks.startsWith('__DDMETA__:')) {
      const nl = userRemarks.indexOf('\n');
      userRemarks = nl !== -1 ? userRemarks.substring(nl + 1) : '';
    }

    if (Object.keys(metaObj).length > 0) {
      cleaned.remarks = `__DDMETA__:${JSON.stringify(metaObj)}\n${userRemarks}`;
    } else {
      cleaned.remarks = userRemarks || null;
    }

    // Default stage if missing
    if (!cleaned.stage) cleaned.stage = 'test_booked';

    // Normalize test_result
    if (cleaned.test_result && !['pass', 'fail', 'pending'].includes(cleaned.test_result)) {
      cleaned.test_result = 'pending';
    }

    // Ensure candidate_id, test_type, rto_office are stripped so PostgREST does not fail
    delete cleaned.candidate_id;
    delete cleaned.test_type;
    delete cleaned.rto_office;
  }

  return cleaned;
}

export function convertPackageToLandingCourse(
  pkg: Package,
  index: number,
  existingCustomCourse?: LandingCourseConfig
): LandingCourseConfig {
  const isBike =
    pkg.vehicle_type === 'bike' ||
    pkg.name.toLowerCase().includes('two') ||
    pkg.name.toLowerCase().includes('bike');
  const isLicence =
    pkg.name.toLowerCase().includes('licence') ||
    pkg.name.toLowerCase().includes('license');
  const isPopular =
    pkg.name.toLowerCase().includes('comprehensive') ||
    (!isBike && !isLicence && pkg.total_classes >= 20) ||
    index === 0;

  // Determine badge
  let badge = existingCustomCourse?.badge || 'Certified Course';
  if (!existingCustomCourse?.badge) {
    if (isPopular) badge = 'Most Popular';
    else if (isLicence) badge = 'All Inclusive';
    else if (isBike) badge = 'Beginner Friendly';
    else if (pkg.total_classes <= 10) badge = 'Refresher Track';
  }

  // Duration text
  const duration = pkg.validity_days ? `${pkg.validity_days} Days` : `${pkg.total_classes} Days`;

  // Sessions text
  const sessions = `${pkg.total_classes} Practical Sessions (${pkg.validity_days ? `${pkg.validity_days} days validity` : '30 mins daily'})`;

  // Fee formatted
  const fee = `₹ ${pkg.fee.toLocaleString('en-IN')}`;

  // High-res professional photography
  let imageUrl = existingCustomCourse?.imageUrl || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?q=80&w=800&auto=format&fit=crop';
  if (!existingCustomCourse?.imageUrl) {
    if (isBike) {
      imageUrl = 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=800&auto=format&fit=crop';
    } else if (isLicence) {
      imageUrl = 'https://images.unsplash.com/photo-1508974239320-0a029497e820?q=80&w=800&auto=format&fit=crop';
    } else if (pkg.total_classes <= 10) {
      imageUrl = 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=800&auto=format&fit=crop';
    }
  }

  // Features list
  let features = existingCustomCourse?.features && existingCustomCourse.features.length > 0
    ? existingCustomCourse.features
    : [];

  if (features.length === 0) {
    if (isBike) {
      features = [
        'Geared & Non-Geared vehicle options',
        'Figure-8 & Slalom track practice',
        'Basic road safety & balancing drills',
        'Learner & Driving Licence test guidance',
      ];
    } else if (isLicence) {
      features = [
        'Dual-control Maruti & Hyundai training fleet',
        'End-to-end RTO documentation and slot booking',
        'Test day vehicle assistance & escort to RTO track',
        'Mock test assessment before final driving test',
      ];
    } else {
      features = [
        'Modern dual-control hatchbacks & sedans',
        'Heavy traffic, flyover & night driving',
        'Parallel, reverse & uphill parking drills',
        'Full RTO test slot assistance & vehicle provided',
      ];
    }
  }

  return {
    id: pkg.id,
    title: pkg.name,
    badge,
    isPopular: existingCustomCourse?.isPopular !== undefined ? existingCustomCourse.isPopular : isPopular,
    description: pkg.description || existingCustomCourse?.description || `Complete training curriculum covering road safety, driving drills, and test preparation.`,
    duration,
    sessions,
    fee,
    features,
    imageUrl,
  };
}

// --- LOCAL STORAGE DATA ENGINE CLASS ---
class DriveDeskStorage {
  public activeUserId: string | null = null;
  public activeSchoolAdminId: string | null = null;

  constructor() {
    if (typeof localStorage === 'undefined') return;
    try {
      const savedAuth = localStorage.getItem('gem_auth_user');
      if (savedAuth) {
        const parsed = JSON.parse(savedAuth);
        if (parsed?.id) this.activeUserId = parsed.id;
        if (parsed?.schoolAdminId) this.activeSchoolAdminId = parsed.schoolAdminId;
        else if (parsed?.role === 'admin' && parsed?.id) this.activeSchoolAdminId = parsed.id;
      }
    } catch (e) {
      console.error(e);
    }
    this.ensureInitialized();
  }

  public setActiveUser(userId: string | null, schoolAdminId?: string | null): void {
    this.activeUserId = userId;
    this.activeSchoolAdminId = schoolAdminId || (userId ? this.activeSchoolAdminId || userId : null);
  }

  ensureInitialized(force = false, preserveAdminConfig = false) {
    if (typeof localStorage === 'undefined') return;
    if (!localStorage.getItem(STORAGE_KEYS.INIT_FLAG) || force) {
      // Clear out legacy drivedesk_* keys
      try {
        Object.keys(localStorage).forEach((key) => {
          if (key.startsWith('drivedesk_')) {
            localStorage.removeItem(key);
          }
        });
      } catch (e) {
        console.error(e);
      }

      // Initialize Admin configuration unless preserving existing configuration during operational reset
      if (!preserveAdminConfig || !localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
        this.set(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
      }
      if (!preserveAdminConfig || !localStorage.getItem(STORAGE_KEYS.PACKAGES)) {
        this.set(STORAGE_KEYS.PACKAGES, DEFAULT_PACKAGES);
        this.set(STORAGE_KEYS.DELETED_PACKAGES, []);
      }
      if (!preserveAdminConfig || !localStorage.getItem(STORAGE_KEYS.OFFERS)) {
        this.set(STORAGE_KEYS.OFFERS, DEFAULT_OFFERS);
      }
      if (!preserveAdminConfig || !localStorage.getItem(STORAGE_KEYS.HOLIDAYS)) {
        const defaultHols: Holiday[] = [
          { id: 'hol-1', date: '2026-10-02', description: 'Gandhi Jayanti', created_at: '2026-01-01T00:00:00Z' },
          { id: 'hol-2', date: '2026-10-20', description: 'Ayudha Pooja / Vijayadashami', created_at: '2026-01-01T00:00:00Z' },
          { id: 'hol-3', date: '2026-11-01', description: 'Kannada Rajyotsava', created_at: '2026-01-01T00:00:00Z' },
          { id: 'hol-4', date: '2026-11-08', description: 'Deepavali', created_at: '2026-01-01T00:00:00Z' },
        ];
        this.set(STORAGE_KEYS.HOLIDAYS, defaultHols);
      }

      // Reset operational records
      this.set(STORAGE_KEYS.VEHICLES, []);
      this.set(STORAGE_KEYS.DELETED_VEHICLES, []);
      this.set(STORAGE_KEYS.INSTRUCTORS, []);
      this.set(STORAGE_KEYS.DELETED_INSTRUCTORS, []);
      this.set(STORAGE_KEYS.INSTRUCTOR_LEAVES, []);
      this.set(STORAGE_KEYS.CANDIDATES, []);
      this.set(STORAGE_KEYS.DELETED_CANDIDATES, []);
      this.set(STORAGE_KEYS.ENROLLMENTS, []);
      this.set(STORAGE_KEYS.PAYMENTS, []);
      this.set(STORAGE_KEYS.APPOINTMENTS, []);
      this.set(STORAGE_KEYS.RTO, []);
      this.set(STORAGE_KEYS.EXPENSES, []);
      this.set(STORAGE_KEYS.NOTES, []);
      this.set(STORAGE_KEYS.ENQUIRIES, []);
      this.set(STORAGE_KEYS.RENEWAL_CASES, []);

      const initialActivity: ActivityLogItem[] = [
        {
          id: 'act-init',
          user_name: 'System',
          user_role: 'admin',
          table_name: 'system',
          record_id: 'seed-0',
          action: 'INSERT',
          details: preserveAdminConfig
            ? 'Operational reset completed (Admin configuration preserved)'
            : 'Initialized Gem Driving School database',
          created_at: new Date().toISOString(),
        },
      ];
      this.set(STORAGE_KEYS.ACTIVITY_LOG, initialActivity);
      localStorage.setItem(STORAGE_KEYS.INIT_FLAG, 'true');
    }
  }

  // Clear local operational records when signing out without affecting cloud database
  clearLocalOperationalCache() {
    this.ensureInitialized(true, true);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }
  }

  // Clear operational records locally while preserving Admin configuration
  clearAllData() {
    this.ensureInitialized(true, true);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }
  }

  async clearAllDataAsync(role: UserRole = 'admin'): Promise<void> {
    if (role !== 'admin') {
      throw new Error('Only Admin can reset operational data.');
    }
    this.ensureInitialized(true, true);

    if (supabase) {
      try {
        const adminId = this.activeSchoolAdminId || this.activeUserId;
        if (adminId) {
          const purgeTable = async (table: string) => {
            try {
              await supabase!.from(table).delete().eq('admin_id', adminId);
            } catch (e) {
              console.warn(`Failed to purge cloud table ${table}:`, e);
            }
          };

          // Purge operational child tables first to respect foreign key constraints (Admin config preserved)
          await purgeTable('payments');
          await purgeTable('appointments');
          await purgeTable('rto_stage_history');
          await purgeTable('rto_tracking');
          await purgeTable('candidate_notes');
          await purgeTable('renewal_cases');
          await purgeTable('enrollments');
          await purgeTable('candidates');
          await purgeTable('expenses');
          await purgeTable('enquiries');
          await purgeTable('activity_log');
          // Also remove unowned public enquiries (admin_id IS NULL) created from landing page
          try {
            await supabase!.from('enquiries').delete().is('admin_id', null);
          } catch (e) {
            console.warn('Failed to purge public enquiries:', e);
          }
        }
      } catch (err) {
        console.warn('Error purging cloud database:', err);
      }
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }
  }

  // Load sample demo data if the user wishes to preview realistic records
  loadDemoData() {
    // Clear all soft-deletion lists so all vehicles, instructors, packages, and candidates are active
    this.set(STORAGE_KEYS.DELETED_PACKAGES, []);
    this.set(STORAGE_KEYS.DELETED_CANDIDATES, []);
    this.set(STORAGE_KEYS.DELETED_INSTRUCTORS, []);
    this.set(STORAGE_KEYS.DELETED_VEHICLES, []);

    const seed = generateSeedCandidatesAndData();
    this.set(STORAGE_KEYS.PACKAGES, DEFAULT_PACKAGES);
    this.set(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    this.set(STORAGE_KEYS.OFFERS, DEFAULT_OFFERS);
    this.set(STORAGE_KEYS.LANDING_CONFIG, DEFAULT_LANDING_CONFIG);
    this.set(STORAGE_KEYS.RENEWAL_CASES, []);
    this.set(STORAGE_KEYS.VEHICLES, DEFAULT_VEHICLES);
    this.set(STORAGE_KEYS.INSTRUCTORS, DEFAULT_INSTRUCTORS);
    this.set(STORAGE_KEYS.CANDIDATES, seed.candidates);
    this.set(STORAGE_KEYS.ENROLLMENTS, seed.enrollments);
    this.set(STORAGE_KEYS.PAYMENTS, seed.payments);
    this.set(STORAGE_KEYS.APPOINTMENTS, seed.appointments);
    this.set(STORAGE_KEYS.RTO, seed.rtoList);
    this.set(STORAGE_KEYS.EXPENSES, seed.defaultExpenses);
    this.set(STORAGE_KEYS.NOTES, seed.notesList);

    const demoEnquiries: Enquiry[] = [
      {
        id: generateUUID(),
        full_name: 'Pooja Hegde',
        phone: '9845123456',
        course_interest: 'Four-Wheeler Comprehensive',
        message: 'Looking for evening 5 PM classes near Indiranagar',
        status: 'new',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: generateUUID(),
        full_name: 'Aditya Sen',
        phone: '9900112233',
        course_interest: 'Two-Wheeler Training',
        message: 'Want to prepare for RTO 8 track test',
        status: 'contacted',
        notes: 'Called and briefed about 10-day morning batch. Coming Saturday for registration.',
        created_at: new Date(Date.now() - 86400000).toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: generateUUID(),
        full_name: 'Rohan Deshmukh',
        phone: '9880223344',
        course_interest: 'Car + Licence Complete Package',
        message: 'Need help with LL test and practical car classes',
        status: 'new',
        created_at: new Date(Date.now() - 172800000).toISOString(),
        updated_at: new Date().toISOString(),
      },
    ];
    this.set(STORAGE_KEYS.ENQUIRIES, demoEnquiries);

    this.logActivity('INSERT', 'system', 'demo', 'Loaded full realistic demo data for website preview and submission');

    // Background push to Supabase Cloud
    if (supabase) {
      DEFAULT_PACKAGES.forEach((p) => this.syncToCloud('packages', 'upsert', p));
      DEFAULT_VEHICLES.forEach((v) => this.syncToCloud('vehicles', 'upsert', v));
      DEFAULT_INSTRUCTORS.forEach((i) => this.syncToCloud('instructors', 'upsert', i));
      seed.candidates.forEach((c) => this.syncToCloud('candidates', 'upsert', c));
      seed.enrollments.forEach((e) => this.syncToCloud('enrollments', 'upsert', e));
      seed.payments.forEach((p) => this.syncToCloud('payments', 'upsert', p));
      demoEnquiries.forEach((en) => this.syncToCloud('enquiries', 'upsert', en));
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }
  }

  getLandingConfig(): LandingPageConfig {
    const stored = this.get<LandingPageConfig | null>(STORAGE_KEYS.LANDING_CONFIG, null);
    const activePackages = this.getPackages(true);
    const allOffers = this.getOffers(false);
    const allVideos = this.getVideos(false);

    // Auto-sync showcase courses from active admin packages:
    const storedCourses = stored?.courses || [];
    let courses: LandingCourseConfig[] = [];
    if (activePackages && activePackages.length > 0) {
      courses = activePackages.map((pkg, idx) => {
        const existingCustom = storedCourses.find(
          (c) => c.id === pkg.id || c.title.toLowerCase() === pkg.name.toLowerCase()
        );
        return convertPackageToLandingCourse(pkg, idx, existingCustom);
      });
    } else if (storedCourses.length > 0) {
      courses = storedCourses;
    } else {
      courses = DEFAULT_LANDING_CONFIG.courses;
    }

    if (!stored) {
      return {
        ...DEFAULT_LANDING_CONFIG,
        courses,
        offers: allOffers,
        videos: allVideos,
      };
    }
    return {
      ...DEFAULT_LANDING_CONFIG,
      ...stored,
      courses,
      offers: allOffers,
      videos: allVideos,
      sections: {
        ...DEFAULT_LANDING_CONFIG.sections,
        ...(stored.sections || {}),
      },
      hero: {
        ...DEFAULT_LANDING_CONFIG.hero,
        ...(stored.hero || {}),
      },
    };
  }

  private getLandingSettingsRowId(adminId?: string | null): string {
    return adminId ? `landing_${adminId}` : 'landing_default';
  }

  private extractPublicLandingPatch(config: LandingPageConfig): Record<string, any> {
    const { courses: _c, offers: _o, videos: _v, ...rest } = config;
    return rest;
  }

  private applyCloudLandingSettingsRow(row: any, authoritative: boolean): boolean {
    if (!row || !row.config || typeof row.config !== 'object') return false;
    const cloudCfg = row.config as Partial<LandingPageConfig>;
    const localRaw = this.get<LandingPageConfig | null>(STORAGE_KEYS.LANDING_CONFIG, null);
    const cloudTs = row.updated_at
      ? new Date(row.updated_at).getTime()
      : cloudCfg.updated_at
        ? new Date(cloudCfg.updated_at).getTime()
        : 0;
    const localTs = localRaw?.updated_at ? new Date(localRaw.updated_at).getTime() : 0;

    if (!authoritative && localRaw && localTs > cloudTs) {
      return false;
    }

    const merged: LandingPageConfig = {
      ...DEFAULT_LANDING_CONFIG,
      ...(localRaw || {}),
      ...cloudCfg,
      sections: {
        ...DEFAULT_LANDING_CONFIG.sections,
        ...(localRaw?.sections || {}),
        ...(cloudCfg.sections || {}),
      },
      hero: {
        ...DEFAULT_LANDING_CONFIG.hero,
        ...(localRaw?.hero || {}),
        ...(cloudCfg.hero || {}),
      },
      updated_at: row.updated_at || cloudCfg.updated_at || new Date().toISOString(),
    };
    this.set(STORAGE_KEYS.LANDING_CONFIG, merged);
    return true;
  }

  saveLandingConfig(config: LandingPageConfig, role: UserRole = 'admin'): LandingPageConfig {
    if (role !== 'admin') {
      throw new Error('Only Admin can update website settings.');
    }
    const now = new Date().toISOString();
    const stampedConfig: LandingPageConfig = {
      ...config,
      updated_at: now,
    };
    this.set(STORAGE_KEYS.LANDING_CONFIG, stampedConfig);
    if (stampedConfig.offers && Array.isArray(stampedConfig.offers)) {
      this.saveOffers(stampedConfig.offers, role, false);
    }
    this.logActivity(
      'UPDATE',
      'settings',
      'landing_config',
      'Updated landing page CMS configuration and section visibility',
      undefined,
      stampedConfig,
      role
    );

    const currentSettings = this.getSettings();
    const updatedSettings = {
      ...currentSettings,
      school_name: stampedConfig.schoolName,
      phone: stampedConfig.phone,
      address: `${stampedConfig.addressLine1}, ${stampedConfig.city}`,
    };
    this.set(STORAGE_KEYS.SETTINGS, updatedSettings);
    this.syncToCloud('settings', 'upsert', updatedSettings);

    const targetAdminId = this.activeSchoolAdminId || this.activeUserId;
    if (supabase && targetAdminId) {
      this.syncToCloud('landing_settings', 'upsert', {
        id: this.getLandingSettingsRowId(targetAdminId),
        admin_id: targetAdminId,
        config: this.extractPublicLandingPatch(stampedConfig),
        updated_at: now,
      });
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }
    return stampedConfig;
  }

  // --- VIDEO GALLERY CMS ---
  private mapVideoToCloudRow(v: SchoolVideoItem): Record<string, any> {
    return {
      id: v.id,
      sort_order: v.order,
      title: v.title,
      duration: v.duration,
      orientation: v.orientation || 'portrait',
      status: v.status,
      featured_on_homepage: Boolean(v.featuredOnHomepage),
      video_url: v.videoUrl || null,
      poster_url: v.posterUrl || null,
      description: v.description || null,
      created_at: v.created_at || new Date().toISOString(),
      updated_at: v.updated_at || new Date().toISOString(),
    };
  }

  private mapCloudRowToVideo(row: any): SchoolVideoItem {
    return {
      id: row.id,
      order: Number(row.sort_order ?? row.order ?? 1),
      title: row.title || 'School video',
      duration: row.duration || '0:30',
      orientation: row.orientation === 'landscape' ? 'landscape' : 'portrait',
      status: row.status === 'draft' ? 'draft' : 'published',
      featuredOnHomepage: Boolean(row.featured_on_homepage ?? row.featuredOnHomepage),
      videoUrl: row.video_url || row.videoUrl || undefined,
      posterUrl: row.poster_url || row.posterUrl || undefined,
      description: row.description || undefined,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  getVideos(onlyPublished = false): SchoolVideoItem[] {
    const stored = this.get<SchoolVideoItem[] | null>(STORAGE_KEYS.VIDEOS, null);
    let list: SchoolVideoItem[];
    if (!stored || stored.length === 0) {
      list = DEFAULT_VIDEOS.map((v) => ({ ...v }));
      this.set(STORAGE_KEYS.VIDEOS, list);
    } else {
      let hydrated = false;
      list = [...stored]
        .map((v) => {
          const def = DEFAULT_VIDEOS.find((d) => d.id === v.id);
          const isOldBuiltinMedia =
            typeof v.videoUrl === 'string' &&
            /^\/videos\/school-video-0[1-3]\.mp4$/.test(v.videoUrl);
          if (def && (!v.videoUrl || isOldBuiltinMedia) && def.videoUrl) {
            hydrated = true;
            return {
              ...v,
              videoUrl: def.videoUrl,
              posterUrl: def.posterUrl || v.posterUrl,
              duration: def.duration,
            };
          }
          return v;
        })
        .sort((a, b) => a.order - b.order);
      if (hydrated) {
        this.set(STORAGE_KEYS.VIDEOS, list);
      }
    }
    if (onlyPublished) {
      return list.filter((v) => v.status === 'published');
    }
    return list;
  }

  saveVideos(videos: SchoolVideoItem[], role: UserRole = 'admin'): SchoolVideoItem[] {
    if (role !== 'admin') {
      throw new Error('Only Admin can update the video gallery.');
    }
    const now = new Date().toISOString();
    let featuredSeen = 0;
    const normalized = videos
      .map((v, idx) => ({
        ...v,
        order: idx + 1,
        orientation: v.orientation || 'portrait',
        created_at: v.created_at || now,
        updated_at: now,
      }))
      .sort((a, b) => a.order - b.order)
      .map((v) => {
        // Enforce maximum 4 featured videos on the homepage at the storage layer
        if (v.status === 'published' && v.featuredOnHomepage) {
          if (featuredSeen < 4) {
            featuredSeen += 1;
            return v;
          }
          return { ...v, featuredOnHomepage: false };
        }
        return v;
      });
    this.set(STORAGE_KEYS.VIDEOS, normalized);
    this.logActivity(
      'UPDATE',
      'settings',
      'video_gallery',
      `Updated Video Gallery (${normalized.filter((v) => v.status === 'published').length} published)`,
      undefined,
      normalized,
      role
    );

    if (supabase) {
      normalized.forEach((v) => {
        this.syncToCloud('school_videos', 'upsert', this.mapVideoToCloudRow(v), v.id);
      });
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }
    return normalized;
  }

  deleteVideoItem(id: string, role: UserRole = 'admin'): SchoolVideoItem[] {
    if (role !== 'admin') {
      throw new Error('Only Admin can delete videos.');
    }
    const remaining = this.getVideos(false).filter((v) => v.id !== id);
    const saved = this.saveVideos(remaining, role);
    if (supabase) {
      this.syncToCloud('school_videos', 'delete', undefined, id);
    }
    return saved;
  }

  async uploadVideoMedia(
    file: File | Blob,
    folder: 'clips' | 'posters',
    fileNameHint?: string
  ): Promise<{ publicUrl?: string; error?: string }> {
    if (!supabase) {
      return { error: 'Cloud storage is unavailable offline.' };
    }
    try {
      const rawName = fileNameHint || (file instanceof File ? file.name : `${folder}.jpg`);
      const safeBase = rawName.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
      const tenantPrefix = this.activeSchoolAdminId || this.activeUserId || 'school';
      const storagePath = `${tenantPrefix}/${folder}/${Date.now()}-${safeBase}`;
      const contentType =
        (file instanceof File && file.type) ||
        (folder === 'posters' ? 'image/jpeg' : 'video/mp4');

      const { error: uploadError } = await supabase.storage
        .from('school-videos')
        .upload(storagePath, file, {
          cacheControl: '3600',
          upsert: true,
          contentType,
        });

      if (uploadError) {
        if (/bucket/i.test(uploadError.message)) {
          return {
            error:
              'Supabase Storage bucket "school-videos" was not found. Please run supabase/migration_school_videos_storage.sql in your Supabase SQL Editor first.',
          };
        }
        return { error: uploadError.message };
      }

      const { data } = supabase.storage.from('school-videos').getPublicUrl(storagePath);
      return { publicUrl: data.publicUrl };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Failed to upload media file.' };
    }
  }

  // --- OFFERS CMS & BUSINESS LOGIC ---
  getOffers(onlyPublished = false): LandingOfferConfig[] {
    const stored = this.get<LandingOfferConfig[] | null>(STORAGE_KEYS.OFFERS, null);
    let list: LandingOfferConfig[];
    if (!stored || stored.length === 0) {
      list = DEFAULT_OFFERS.map((o) => ({ ...o }));
      this.set(STORAGE_KEYS.OFFERS, list);
    } else {
      // Ensure any newly introduced default offers are available without overwriting edited ones
      const map = new Map<string, LandingOfferConfig>();
      stored.forEach((o) => map.set(o.id, o));
      let added = false;
      DEFAULT_OFFERS.forEach((def) => {
        const exists = Array.from(map.values()).some((o) => o.id === def.id || o.slug === def.slug);
        if (!exists) {
          map.set(def.id, { ...def });
          added = true;
        }
      });
      list = Array.from(map.values());
      if (added) {
        this.set(STORAGE_KEYS.OFFERS, list);
      }
    }

    if (onlyPublished) {
      return list.filter((o) => o.status === 'published');
    }
    return list;
  }

  getPublishedOffers(): LandingOfferConfig[] {
    return this.getOffers(true);
  }

  getOfferBySlugOrId(slugOrId?: string | null, onlyPublished = false): LandingOfferConfig | undefined {
    if (!slugOrId) return undefined;
    const key = slugOrId.trim().toLowerCase();
    const list = this.getOffers(onlyPublished);
    return list.find((o) => o.id.toLowerCase() === key || o.slug.toLowerCase() === key);
  }

  isOfferEligibleForPackage(offer: LandingOfferConfig | undefined | null, packageId?: string | null): boolean {
    if (!offer) return false;
    if (!offer.applicable_package_ids || offer.applicable_package_ids.length === 0) {
      return true;
    }
    if (!packageId) return true;
    return offer.applicable_package_ids.includes(packageId);
  }

  saveOffers(offers: LandingOfferConfig[], role: UserRole = 'admin', dispatch = true): LandingOfferConfig[] {
    if (role !== 'admin') {
      throw new Error('Only Admin can update offers.');
    }
    const now = new Date().toISOString();
    const normalized = offers.map((o) => ({
      ...o,
      updated_at: o.updated_at || now,
      created_at: o.created_at || now,
    }));
    this.set(STORAGE_KEYS.OFFERS, normalized);

    const storedConfig = this.get<LandingPageConfig | null>(STORAGE_KEYS.LANDING_CONFIG, null);
    if (storedConfig) {
      this.set(STORAGE_KEYS.LANDING_CONFIG, { ...storedConfig, offers: normalized });
    }

    if (supabase && this.activeUserId) {
      normalized.forEach((offer) => {
        this.syncToCloud('offers', 'upsert', offer);
      });
    }

    if (dispatch && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }
    return normalized;
  }

  updateOffer(
    id: string,
    updates: Partial<LandingOfferConfig>,
    role: UserRole = 'admin'
  ): LandingOfferConfig {
    if (role !== 'admin') {
      throw new Error('Only Admin can modify landing page offers.');
    }
    const list = this.getOffers(false);
    const idx = list.findIndex((o) => o.id === id);
    if (idx === -1) throw new Error('Offer not found');

    const old = list[idx];
    const nextBenefitType = updates.benefit_type ?? old.benefit_type;
    const nextDiscountAmount = updates.discount_amount !== undefined ? updates.discount_amount : old.discount_amount;
    const nextStatus = updates.status ?? old.status;

    if (
      nextStatus === 'published' &&
      nextBenefitType === 'fixed_discount' &&
      (!nextDiscountAmount || Number(nextDiscountAmount) <= 0)
    ) {
      throw new Error('Please enter a fixed discount amount (> ₹0) before publishing "Join With a Friend or Family Member".');
    }

    const updated: LandingOfferConfig = {
      ...old,
      ...updates,
      updated_at: new Date().toISOString(),
    };
    list[idx] = updated;
    this.saveOffers(list, role, false);

    this.logActivity(
      'UPDATE',
      'offers',
      id,
      `Updated offer "${updated.title}" (${updated.status})`,
      old,
      updated,
      role
    );

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }
    return updated;
  }

  calculateOfferPricing(params: {
    offer?: LandingOfferConfig | null;
    originalFee: number;
    eligibilityConfirmed?: boolean;
    hasLinkedPartner?: boolean;
  }): {
    originalFee: number;
    discountAmount: number;
    agreedFee: number;
    paymentPlan: 'full' | 'two_installments';
    pendingFriendDiscount: number;
    scheduleChangeAllowed: boolean;
    everydayRouteAllowed: boolean;
  } {
    const originalFee = Math.max(0, Number(params.originalFee) || 0);
    const offer = params.offer;
    if (!offer) {
      return {
        originalFee,
        discountAmount: 0,
        agreedFee: originalFee,
        paymentPlan: 'full',
        pendingFriendDiscount: 0,
        scheduleChangeAllowed: false,
        everydayRouteAllowed: false,
      };
    }

    let discountAmount = 0;
    let paymentPlan: 'full' | 'two_installments' = 'full';
    let pendingFriendDiscount = 0;
    let scheduleChangeAllowed = false;
    let everydayRouteAllowed = false;

    if (offer.benefit_type === 'percentage_discount') {
      if (params.eligibilityConfirmed !== false && (offer.discount_percent || 0) > 0) {
        discountAmount = Math.round((originalFee * (offer.discount_percent || 0)) / 100);
      }
    } else if (offer.benefit_type === 'fixed_discount') {
      const fixed = Math.max(0, Number(offer.discount_amount) || 0);
      pendingFriendDiscount = fixed;
      if (params.hasLinkedPartner && fixed > 0) {
        discountAmount = fixed;
      }
    } else if (offer.benefit_type === 'installment_plan') {
      paymentPlan = 'two_installments';
    } else if (offer.benefit_type === 'schedule_change') {
      scheduleChangeAllowed = true;
    } else if (offer.benefit_type === 'route_practice') {
      everydayRouteAllowed = true;
    }

    const agreedFee = Math.max(0, originalFee - discountAmount);
    return {
      originalFee,
      discountAmount,
      agreedFee,
      paymentPlan,
      pendingFriendDiscount,
      scheduleChangeAllowed,
      everydayRouteAllowed,
    };
  }

  resetAllData() {
    this.clearAllData();
  }

  // Generic getter / setter for shared driving school data
  private get<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
      console.error(`Error reading ${key}:`, e);
      return defaultValue;
    }
  }

  private set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`Error saving ${key}:`, e);
    }
  }

  // --- CLOUD SYNC ENGINE (Supabase Direct Persistence for Admin & Staff) ---
  private mergeByTimestamp<T extends { id: string; updated_at?: string; created_at?: string }>(
    cloudItems: T[],
    localItems: T[]
  ): T[] {
    const map = new Map<string, T>();
    (cloudItems || []).forEach((item) => {
      if (item && item.id) map.set(item.id, item);
    });
    (localItems || []).forEach((loc) => {
      if (!loc || !loc.id) return;
      const cloud = map.get(loc.id);
      if (!cloud) {
        map.set(loc.id, loc);
      } else {
        const cloudTime = new Date(cloud.updated_at || cloud.created_at || 0).getTime();
        const localTime = new Date(loc.updated_at || loc.created_at || 0).getTime();
        if (localTime >= cloudTime) {
          map.set(loc.id, loc);
        }
      }
    });
    return Array.from(map.values());
  }

  public async syncPublicCatalogFromCloud(): Promise<void> {
    if (!supabase) return;
    try {
      const [pkgRes, offerQuery, videoQuery, landingSettingsQuery] = await Promise.all([
        supabase
          .from('packages')
          .select('*')
          .eq('is_active', true)
          .then((r) => r?.data || [], () => []),
        supabase
          .from('offers')
          .select('*')
          .eq('status', 'published')
          .then((r) => ({ ok: !r?.error, data: r?.data || [] }), () => ({ ok: false, data: [] })),
        supabase
          .from('school_videos')
          .select('*')
          .eq('status', 'published')
          .then((r) => ({ ok: !r?.error, data: r?.data || [] }), () => ({ ok: false, data: [] })),
        supabase
          .from('landing_settings')
          .select('*')
          .order('updated_at', { ascending: false })
          .limit(1)
          .then((r) => ({ ok: !r?.error, data: r?.data || [] }), () => ({ ok: false, data: [] })),
      ]);

      let changed = false;
      if (Array.isArray(pkgRes) && pkgRes.length > 0) {
        const deletedPkgIds = this.getDeletedPackageIds();
        // Scope to active school admin when known, otherwise select the most recently updated tenant's catalog
        // and deduplicate by normalized package name so multiple test tenants never produce duplicate public cards.
        let scopedPkgs: any[] = [];
        if (this.activeSchoolAdminId) {
          scopedPkgs = pkgRes.filter(
            (p: any) => !p.admin_id || p.admin_id === this.activeSchoolAdminId
          );
        } else {
          let latestAdminId: string | null = null;
          let latestTs = 0;
          for (const p of pkgRes as any[]) {
            if (!p.admin_id) continue;
            const ts = p.updated_at ? new Date(p.updated_at).getTime() : 0;
            if (ts > latestTs) {
              latestTs = ts;
              latestAdminId = p.admin_id;
            }
          }
          scopedPkgs = latestAdminId
            ? pkgRes.filter((p: any) => p.admin_id === latestAdminId)
            : pkgRes;
        }

        const dedupedByName = new Map<string, Package>();
        for (const raw of scopedPkgs) {
          if (deletedPkgIds.includes(raw.id)) continue;
          const key = String(raw.name || '').trim().toLowerCase();
          const prev = dedupedByName.get(key);
          const curTs = raw.updated_at ? new Date(raw.updated_at).getTime() : 0;
          const prevTs = prev?.updated_at ? new Date(prev.updated_at).getTime() : 0;
          if (!prev || curTs >= prevTs) {
            dedupedByName.set(key, raw as Package);
          }
        }
        const finalPublicPkgs = Array.from(dedupedByName.values());
        if (finalPublicPkgs.length > 0) {
          this.set(STORAGE_KEYS.PACKAGES, finalPublicPkgs);
          changed = true;
        }
      }

      if (offerQuery.ok) {
        const localOffers = this.getOffers(false);
        const dedupedOffers = new Map<string, LandingOfferConfig>();
        for (const raw of offerQuery.data as any[]) {
          const slugKey = String(raw.slug || raw.id || '').toLowerCase();
          const prev = dedupedOffers.get(slugKey);
          const curTs = raw.updated_at ? new Date(raw.updated_at).getTime() : 0;
          const prevTs = prev?.updated_at ? new Date(prev.updated_at).getTime() : 0;
          if (!prev || curTs >= prevTs) {
            dedupedOffers.set(slugKey, raw as LandingOfferConfig);
          }
        }
        if (!this.activeUserId) {
          // Public visitor view: treat cloud published offers as authoritative so unpublished offers never linger
          const publishedIds = new Set(Array.from(dedupedOffers.values()).map((o) => o.id));
          const updatedLocal = localOffers.map((local) => {
            const cloudMatch =
              dedupedOffers.get(String(local.slug || local.id || '').toLowerCase()) ||
              Array.from(dedupedOffers.values()).find((o) => o.id === local.id);
            if (cloudMatch) return cloudMatch;
            return publishedIds.has(local.id) ? local : { ...local, status: 'draft' as const };
          });
          // Append any published cloud offers missing locally
          for (const cloudOffer of dedupedOffers.values()) {
            if (!updatedLocal.some((o) => o.id === cloudOffer.id)) {
              updatedLocal.push(cloudOffer);
            }
          }
          this.set(STORAGE_KEYS.OFFERS, updatedLocal);
          changed = true;
        } else if (dedupedOffers.size > 0) {
          const mergedOffers = this.mergeByTimestamp<LandingOfferConfig>(
            Array.from(dedupedOffers.values()),
            localOffers
          );
          this.set(STORAGE_KEYS.OFFERS, mergedOffers);
          changed = true;
        }
      }

      if (videoQuery.ok) {
        const mappedCloudVideos = (videoQuery.data as any[]).map((row) => this.mapCloudRowToVideo(row));
        if (!this.activeUserId) {
          // Public visitor view: authoritative replacement so deleted or unpublished videos disappear immediately
          this.set(STORAGE_KEYS.VIDEOS, mappedCloudVideos.sort((a, b) => a.order - b.order));
          changed = true;
        } else if (mappedCloudVideos.length > 0) {
          const mergedVideos = this.mergeByTimestamp<SchoolVideoItem>(
            mappedCloudVideos,
            this.getVideos(false)
          ).sort((a, b) => a.order - b.order);
          this.set(STORAGE_KEYS.VIDEOS, mergedVideos);
          changed = true;
        }
      }

      if (landingSettingsQuery.ok && Array.isArray(landingSettingsQuery.data) && landingSettingsQuery.data.length > 0) {
        if (this.applyCloudLandingSettingsRow(landingSettingsQuery.data[0], !this.activeUserId)) {
          changed = true;
        }
      }

      if (changed && typeof window !== 'undefined') {
        window.dispatchEvent(new Event('storage'));
        window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
      }
    } catch (err) {
      console.warn('Public catalog sync warning:', err);
    }
  }

  public async syncToCloud(
    table: string,
    action: 'insert' | 'update' | 'upsert' | 'delete',
    payload?: any,
    id?: string
  ): Promise<{ success: boolean; error?: string }> {
    if (!supabase) return { success: false, error: 'Supabase client not initialized' };
    try {
      const cleanPayload = payload
        ? sanitizePayload(table, payload, this.activeUserId, this.activeSchoolAdminId)
        : undefined;

      // Retry helper if Supabase schema hasn't run optional column migrations yet
      const executeWithColumnFallback = async (
        runOp: (body: any) => PromiseLike<{ error: any }>,
        body: any
      ) => {
        let current = { ...body };
        let res = await runOp(current);
        let attempts = 0;
        while (res.error && attempts < 10) {
          const msg: string = res.error.message || '';
          const match =
            msg.match(/Could not find the '([^']+)' column/i) ||
            msg.match(/column "([^"]+)" of relation/i);
          if (match && match[1] && match[1] in current) {
            delete current[match[1]];
            attempts++;
            res = await runOp(current);
          } else {
            break;
          }
        }
        return res;
      };

      if (action === 'insert' && cleanPayload) {
        const { error } = await executeWithColumnFallback(
          (b) => supabase!.from(table).upsert([b]),
          cleanPayload
        );
        if (error) {
          console.warn(`Supabase cloud insert warning (${table}):`, error.message);
          return { success: false, error: error.message };
        }
      } else if (action === 'update' && id && cleanPayload) {
        const { error } = await executeWithColumnFallback(
          (b) => supabase!.from(table).update(b).eq('id', id),
          cleanPayload
        );
        if (error) {
          console.warn(`Supabase cloud update warning (${table}):`, error.message);
          return { success: false, error: error.message };
        }
      } else if (action === 'upsert' && cleanPayload) {
        const { error } = await executeWithColumnFallback(
          (b) => supabase!.from(table).upsert([b]),
          cleanPayload
        );
        if (error) {
          console.warn(`Supabase cloud upsert warning (${table}):`, error.message);
          return { success: false, error: error.message };
        }
      } else if (action === 'delete' && id) {
        const { error } = await supabase.from(table).delete().eq('id', id);
        if (error) {
          console.warn(`Supabase cloud delete warning (${table}):`, error.message);
          return { success: false, error: error.message };
        }
      }
      return { success: true };
    } catch (err: any) {
      console.warn(`Supabase cloud sync error (${table}):`, err);
      return { success: false, error: err?.message || 'Sync error' };
    }
  }

  public async syncFromCloud(): Promise<boolean> {
    if (!supabase) return false;
    try {
      // Direct query helper for all school records
      const queryTable = async (table: string, filterDeleted = false) => {
        try {
          let q = supabase!.from(table).select('*');
          if (filterDeleted) {
            q = q.is('deleted_at', null);
          }
          if (this.activeSchoolAdminId) {
            if (table === 'packages') {
              q = q.eq('admin_id', this.activeSchoolAdminId);
            } else {
              q = q.or(`admin_id.eq.${this.activeSchoolAdminId},admin_id.is.null`);
            }
          }
          const res = await q;
          return res.data || [];
        } catch {
          return [];
        }
      };

      const [cands, enrs, pays, apps, vehs, insts, exps, pkgs, sett, notes, rto, enqs, cloudOffers, cloudRenewals, cloudVideos, cloudLandingSettings] =
        await Promise.all([
          queryTable('candidates', true),
          queryTable('enrollments'),
          queryTable('payments'),
          queryTable('appointments', true),
          queryTable('vehicles'),
          queryTable('instructors'),
          queryTable('expenses'),
          queryTable('packages'),
          supabase.from('settings').select('*').maybeSingle().then((r) => r?.data || null, () => null),
          queryTable('candidate_notes'),
          queryTable('rto_tracking'),
          queryTable('enquiries'),
          queryTable('offers'),
          queryTable('renewal_cases'),
          queryTable('school_videos'),
          queryTable('landing_settings'),
        ]);

      // Manage Packages synchronization and initial seed
      let finalPackages: Package[] = [];
      const hasSeededPkgKey = `drivedesk_seeded_pkg_${this.activeSchoolAdminId || 'default'}`;
      const deletedPkgIds = this.getDeletedPackageIds();

      if (!pkgs || pkgs.length === 0) {
        if (!localStorage.getItem(hasSeededPkgKey)) {
          try {
            await supabase.from('packages').upsert(
              DEFAULT_PACKAGES.map((p) => ({ ...p, admin_id: this.activeSchoolAdminId || null }))
            );
            localStorage.setItem(hasSeededPkgKey, 'true');
          } catch (e) {
            console.warn(e);
          }
          finalPackages = DEFAULT_PACKAGES.filter((p) => !deletedPkgIds.includes(p.id));
        } else {
          finalPackages = [];
        }
      } else {
        localStorage.setItem(hasSeededPkgKey, 'true');
        finalPackages = pkgs.filter((p: Package) => !deletedPkgIds.includes(p.id));
      }

      this.set(STORAGE_KEYS.PACKAGES, finalPackages);

      // Sync Offers (timestamp merge preserving local CMS edits & defaults)
      const localOffers = this.getOffers(false);
      const mergedOffers = this.mergeByTimestamp<LandingOfferConfig>(cloudOffers || [], localOffers);
      this.set(STORAGE_KEYS.OFFERS, mergedOffers);

      // Sync School Videos
      if (Array.isArray(cloudVideos) && cloudVideos.length > 0) {
        const mappedCloudVideos = (cloudVideos as any[]).map((row) => this.mapCloudRowToVideo(row));
        const mergedVideos = this.mergeByTimestamp<SchoolVideoItem>(
          mappedCloudVideos,
          this.getVideos(false)
        ).sort((a, b) => a.order - b.order);
        this.set(STORAGE_KEYS.VIDEOS, mergedVideos);
      }

      // Seed Settings if empty in cloud
      if (!sett) {
        try {
          await supabase.from('settings').upsert([
            { ...DEFAULT_SETTINGS, admin_id: this.activeSchoolAdminId || null }
          ]);
        } catch (e) {
          console.warn(e);
        }
        this.set(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
      } else {
        this.set(STORAGE_KEYS.SETTINGS, sett);
      }

      if (Array.isArray(cloudLandingSettings) && cloudLandingSettings.length > 0) {
        this.applyCloudLandingSettingsRow(cloudLandingSettings[0], false);
      }

      // Manage Instructors synchronization and initial seed
      let finalInstructors = insts || [];
      const hasSeededInstKey = `drivedesk_seeded_inst_${this.activeSchoolAdminId || 'default'}`;
      const deletedInstIds = this.getDeletedInstructorIds();
      if (!insts || insts.length === 0) {
        if (!localStorage.getItem(hasSeededInstKey)) {
          try {
            await supabase.from('instructors').upsert(
              DEFAULT_INSTRUCTORS.map((i) => ({ ...i, admin_id: this.activeSchoolAdminId || null }))
            );
            localStorage.setItem(hasSeededInstKey, 'true');
          } catch (e) {
            console.warn(e);
          }
          finalInstructors = DEFAULT_INSTRUCTORS.filter((i) => !deletedInstIds.includes(i.id));
        } else {
          finalInstructors = [];
        }
      } else {
        localStorage.setItem(hasSeededInstKey, 'true');
        finalInstructors = (insts || []).filter((i: Instructor) => !deletedInstIds.includes(i.id));
      }

      // Manage Vehicles synchronization and initial seed
      let finalVehicles = vehs || [];
      const hasSeededVehKey = `drivedesk_seeded_veh_${this.activeSchoolAdminId || 'default'}`;
      const deletedVehIds = this.getDeletedVehicleIds();
      if (!vehs || vehs.length === 0) {
        if (!localStorage.getItem(hasSeededVehKey)) {
          try {
            await supabase.from('vehicles').upsert(
              DEFAULT_VEHICLES.map((v) => ({ ...v, admin_id: this.activeSchoolAdminId || null }))
            );
            localStorage.setItem(hasSeededVehKey, 'true');
          } catch (e) {
            console.warn(e);
          }
          finalVehicles = DEFAULT_VEHICLES.filter((v) => !deletedVehIds.includes(v.id));
        } else {
          finalVehicles = [];
        }
      } else {
        localStorage.setItem(hasSeededVehKey, 'true');
        finalVehicles = (vehs || []).filter((v: Vehicle) => !deletedVehIds.includes(v.id));
      }

      // Hydrate RTO records with candidate linkage & test_type / rto_office metadata
      const enrollmentList = enrs || [];
      const existingLocalRTO = this.get<RTOTrainingRecord[]>(STORAGE_KEYS.RTO, []);

      const hydratedRTO: RTOTrainingRecord[] = (rto || []).map((row: any) => {
        let remarks = row.remarks || '';
        let test_type = row.test_type;
        let rto_office = row.rto_office;

        if (typeof remarks === 'string' && remarks.startsWith('__DDMETA__:')) {
          try {
            const nl = remarks.indexOf('\n');
            const metaJson = nl !== -1 ? remarks.substring(11, nl) : remarks.substring(11);
            const meta = JSON.parse(metaJson);
            if (meta.test_type) test_type = meta.test_type;
            if (meta.rto_office) rto_office = meta.rto_office;
            remarks = nl !== -1 ? remarks.substring(nl + 1) : '';
          } catch {
            // ignore
          }
        }

        let candidate_id = row.candidate_id;
        if (!candidate_id && row.enrollment_id) {
          const matchedEnr = enrollmentList.find((e: any) => e.id === row.enrollment_id);
          if (matchedEnr) candidate_id = matchedEnr.candidate_id;
        }

        const localMatch = existingLocalRTO.find((loc) => loc.id === row.id);
        if (!candidate_id && localMatch?.candidate_id) candidate_id = localMatch.candidate_id;
        if (!test_type && localMatch?.test_type) test_type = localMatch.test_type;
        if (!rto_office && localMatch?.rto_office) rto_office = localMatch.rto_office;

        return {
          ...row,
          candidate_id: candidate_id || '',
          test_type: test_type || '4-Wheeler (Car) DL Test',
          rto_office: rto_office || 'Ballari RTO (KA-34)',
          remarks,
        };
      });

      for (const loc of existingLocalRTO) {
        if (!hydratedRTO.some((r) => r.id === loc.id)) {
          hydratedRTO.push(loc);
        }
      }

      // Timestamp-based merging for operational records (preserves latest edits across refreshes/devices)
      const deletedCandIds = this.getDeletedCandidateIds();
      const existingLocalCands = this.get<Candidate[]>(STORAGE_KEYS.CANDIDATES, []);
      const activeCands = this.mergeByTimestamp<Candidate>(
        (cands || []).filter((c: any) => !c.deleted_at),
        existingLocalCands.filter((c) => !c.deleted_at)
      ).filter((c) => !deletedCandIds.includes(c.id));

      const existingLocalEnrs = this.get<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, []);
      const finalEnrs = this.mergeByTimestamp<Enrollment>(enrs || [], existingLocalEnrs);

      const existingLocalPays = this.get<Payment[]>(STORAGE_KEYS.PAYMENTS, []);
      const finalPays = this.mergeByTimestamp<Payment>(pays || [], existingLocalPays);

      const existingLocalApps = this.get<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, []);
      const finalApps = this.mergeByTimestamp<Appointment>(
        (apps || []).filter((a: any) => !a.deleted_at),
        existingLocalApps.filter((a) => !a.deleted_at)
      );

      const existingLocalExps = this.get<Expense[]>(STORAGE_KEYS.EXPENSES, []);
      const finalExps = this.mergeByTimestamp<Expense>(exps || [], existingLocalExps);

      const existingLocalEnqs = this.get<Enquiry[]>(STORAGE_KEYS.ENQUIRIES, []);
      const finalEnqs = this.mergeByTimestamp<Enquiry>(enqs || [], existingLocalEnqs);

      const existingLocalRenewals = this.get<RenewalCase[]>(STORAGE_KEYS.RENEWAL_CASES, []);
      const finalRenewals = this.mergeByTimestamp<RenewalCase>(cloudRenewals || [], existingLocalRenewals);

      this.set(STORAGE_KEYS.CANDIDATES, activeCands);
      this.set(STORAGE_KEYS.ENROLLMENTS, finalEnrs);
      this.set(STORAGE_KEYS.PAYMENTS, finalPays);
      this.set(STORAGE_KEYS.APPOINTMENTS, finalApps);
      this.set(STORAGE_KEYS.VEHICLES, finalVehicles);
      this.set(STORAGE_KEYS.INSTRUCTORS, finalInstructors);
      this.set(STORAGE_KEYS.EXPENSES, finalExps);
      this.set(STORAGE_KEYS.NOTES, notes || []);
      this.set(STORAGE_KEYS.RTO, hydratedRTO);
      this.set(STORAGE_KEYS.ENQUIRIES, finalEnqs);
      this.set(STORAGE_KEYS.RENEWAL_CASES, finalRenewals);

      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new Event('drivedesk_sync_complete'));
      return true;
    } catch (err) {
      console.warn('Sync from cloud error:', err);
      return false;
    }
  }

  // --- ACTIVITY LOGGING ---
  logActivity(action: 'INSERT' | 'UPDATE' | 'DELETE', table: string, recordId: string, details: string, oldValues?: any, newValues?: any, role: UserRole = 'admin') {
    const logs = this.getActivityLogs();
    const newLog: ActivityLogItem = {
      id: 'act-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      user_name: role === 'admin' ? 'Admin (Owner)' : 'Staff (Receptionist)',
      user_role: role,
      table_name: table,
      record_id: recordId,
      action,
      details,
      old_values: oldValues,
      new_values: newValues,
      created_at: new Date().toISOString(),
    };
    logs.unshift(newLog);
    // Keep max 500 log items
    if (logs.length > 500) logs.pop();
    this.set(STORAGE_KEYS.ACTIVITY_LOG, logs);
  }

  getActivityLogs(): ActivityLogItem[] {
    return this.get<ActivityLogItem[]>(STORAGE_KEYS.ACTIVITY_LOG, []);
  }

  // --- SETTINGS ---
  getSettings(): SchoolSettings {
    return this.get<SchoolSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  }

  updateSettings(updates: Partial<SchoolSettings>, role: UserRole = 'admin'): SchoolSettings {
    const current = this.getSettings();
    const updated = { ...current, ...updates, updated_at: new Date().toISOString() };
    this.set(STORAGE_KEYS.SETTINGS, updated);
    this.logActivity('UPDATE', 'settings', String(updated.id), 'Updated school settings and business rules', current, updated, role);
    this.syncToCloud('settings', 'upsert', updated);
    return updated;
  }

  getDeletedPackageIds(): string[] {
    return this.get<string[]>(STORAGE_KEYS.DELETED_PACKAGES, []);
  }

  // --- PACKAGES ---
  getPackages(onlyActive = false): Package[] {
    const deletedIds = this.getDeletedPackageIds();
    const list = this.get<Package[]>(STORAGE_KEYS.PACKAGES, DEFAULT_PACKAGES).filter(
      (p) => !deletedIds.includes(p.id)
    );
    // Harmonize legacy package names with showcase website
    let changed = false;
    list.forEach((pkg) => {
      if (pkg.name === 'Standard Car Training') {
        pkg.name = 'Four-Wheeler Comprehensive';
        changed = true;
      } else if (pkg.name === 'Car + Licence Package') {
        pkg.name = 'Car + Licence Complete Package';
        changed = true;
      }
    });
    if (changed) {
      this.set(STORAGE_KEYS.PACKAGES, list);
    }
    return onlyActive ? list.filter((p) => p.is_active) : list;
  }

  getPackageById(id: string): Package | undefined {
    return this.getPackages().find((p) => p.id === id);
  }

  createPackage(pkgData: Omit<Package, 'id' | 'created_at' | 'updated_at'>, role: UserRole = 'admin'): Package {
    const packages = this.getPackages();
    const newPkg: Package = {
      ...pkgData,
      id: generateUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    packages.push(newPkg);
    this.set(STORAGE_KEYS.PACKAGES, packages);
    this.logActivity('INSERT', 'packages', newPkg.id, `Created package: ${newPkg.name}`, undefined, newPkg, role);
    this.syncToCloud('packages', 'insert', newPkg);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }

    return newPkg;
  }

  updatePackage(id: string, updates: Partial<Package>, role: UserRole = 'admin'): Package {
    const packages = this.getPackages();
    const idx = packages.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Package not found');
    const old = packages[idx];
    const updated: Package = { ...old, ...updates, updated_at: new Date().toISOString() };
    packages[idx] = updated;
    this.set(STORAGE_KEYS.PACKAGES, packages);
    this.logActivity('UPDATE', 'packages', id, `Updated package: ${updated.name}`, old, updated, role);
    this.syncToCloud('packages', 'update', updated, id);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }

    return updated;
  }

  deletePackage(id: string, role: UserRole = 'admin'): void {
    if (role !== 'admin') {
      throw new Error('Only Admin can delete training packages.');
    }
    const packages = this.getPackages();
    const idx = packages.findIndex((p) => p.id === id);
    const old = idx !== -1 ? packages[idx] : undefined;
    if (idx !== -1) {
      packages.splice(idx, 1);
      this.set(STORAGE_KEYS.PACKAGES, packages);
    }

    const deletedIds = this.getDeletedPackageIds();
    if (!deletedIds.includes(id)) {
      deletedIds.push(id);
      this.set(STORAGE_KEYS.DELETED_PACKAGES, deletedIds);
    }

    if (old) {
      this.logActivity('DELETE', 'packages', id, `Deleted package: ${old.name}`, old, undefined, role);
    }

    if (supabase) {
      supabase
        .from('packages')
        .delete()
        .eq('id', id)
        .then(({ error }) => {
          if (error && error.code === '23503') {
            // If historical student enrollments reference this package, mark is_active = false
            supabase.from('packages').update({ is_active: false }).eq('id', id);
          }
        });
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }
  }

  // --- SEQUENTIAL GENERATORS ---
  getNextCandidateCode(): string {
    const candidates = this.getCandidates(true); // include soft-deleted
    let maxNum = 0;
    candidates.forEach((c) => {
      const match = c.candidate_code.match(/(?:GDS|DS)(\d+)/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    });
    return `GDS${String(maxNum + 1).padStart(4, '0')}`;
  }

  getNextReceiptNumber(): string {
    const payments = this.getPayments();
    let maxNum = 1000;
    payments.forEach((p) => {
      const match = p.receipt_number.match(/R-(\d+)/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    });
    return `R-${maxNum + 1}`;
  }

  getDeletedCandidateIds(): string[] {
    return this.get<string[]>(STORAGE_KEYS.DELETED_CANDIDATES, []);
  }

  getDeletedInstructorIds(): string[] {
    return this.get<string[]>(STORAGE_KEYS.DELETED_INSTRUCTORS, []);
  }

  getDeletedVehicleIds(): string[] {
    return this.get<string[]>(STORAGE_KEYS.DELETED_VEHICLES, []);
  }

  // --- ENQUIRIES / LEADS (STAGE 2) ---
  isRenewalEnquiry(enquiry?: Partial<Enquiry> | null): boolean {
    if (!enquiry) return false;
    return enquiry.service_type === 'licence_renewal' || isRenewalCourseText(enquiry.course_interest);
  }

  getEnquiries(statusFilter?: EnquiryStatus): Enquiry[] {
    const list = this.get<Enquiry[]>(STORAGE_KEYS.ENQUIRIES, []);
    const sorted = [...list].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    return statusFilter ? sorted.filter((e) => e.status === statusFilter) : sorted;
  }

  getEnquiryById(id: string): Enquiry | undefined {
    return this.getEnquiries().find((e) => e.id === id);
  }

  addEnquiry(data: {
    full_name: string;
    phone: string;
    course_interest?: string;
    service_type?: EnquiryServiceType;
    package_id?: string | null;
    licence_expiry_date?: string | null;
    expiry_unknown?: boolean;
    source?: AttributionSource | null;
    campaign?: string | null;
    offer_id?: string | null;
    offer_slug?: string | null;
    offer_title?: string | null;
    message?: string;
    notes?: string;
    isPortalEntry?: boolean;
  }): Enquiry {
    const enquiries = this.get<Enquiry[]>(STORAGE_KEYS.ENQUIRIES, []);
    const now = new Date().toISOString();
    const isRenewal =
      data.service_type === 'licence_renewal' ||
      (!data.service_type && isRenewalCourseText(data.course_interest));

    const service_type: EnquiryServiceType = isRenewal ? 'licence_renewal' : 'training';
    const courseInterest = isRenewal
      ? (data.course_interest?.trim() || 'Licence Renewal Assistance')
      : (data.course_interest?.trim() || 'Four-Wheeler Comprehensive');

    // Resolve attribution source (public submissions default to 'direct' when no ?source param; portal entries require/use selected source)
    const rawSource = data.source !== undefined ? data.source : (data.isPortalEntry ? 'phone' : 'direct');
    const source = normalizeSource(rawSource);
    const campaign = data.campaign?.trim() || null;

    // Validate offers on training enquiries (public form MUST only attach published & eligible offers)
    let resolvedOfferId: string | null = null;
    let resolvedOfferSlug: string | null = null;
    let resolvedOfferTitle: string | null = null;

    if (!isRenewal && (data.offer_id || data.offer_slug)) {
      const offer = this.getOfferBySlugOrId(data.offer_id || data.offer_slug, !data.isPortalEntry);
      if (offer && this.isOfferEligibleForPackage(offer, data.package_id)) {
        // Also for fixed_discount, only allow public selection if published & discount_amount > 0
        if (offer.benefit_type !== 'fixed_discount' || (offer.discount_amount && offer.discount_amount > 0)) {
          resolvedOfferId = offer.id;
          resolvedOfferSlug = offer.slug;
          resolvedOfferTitle = data.offer_title || offer.title;
        }
      }
    }

    const newEnquiry: Enquiry = {
      id: generateUUID(),
      full_name: data.full_name.trim(),
      phone: data.phone.trim(),
      course_interest: courseInterest,
      service_type,
      package_id: isRenewal ? null : (data.package_id || null),
      licence_expiry_date: isRenewal ? (data.licence_expiry_date || null) : null,
      expiry_unknown: isRenewal ? Boolean(data.expiry_unknown || !data.licence_expiry_date) : false,
      source,
      campaign,
      offer_id: resolvedOfferId,
      offer_slug: resolvedOfferSlug,
      offer_title: resolvedOfferTitle,
      contacted_at: null,
      converted_at: null,
      renewal_case_id: null,
      message: data.message?.trim() || '',
      status: 'new',
      admin_id: this.activeSchoolAdminId || undefined,
      notes: data.notes?.trim() || '',
      created_at: now,
      updated_at: now,
    };

    enquiries.unshift(newEnquiry);
    this.set(STORAGE_KEYS.ENQUIRIES, enquiries);
    this.logActivity(
      'INSERT',
      'enquiries',
      newEnquiry.id,
      `New ${isRenewal ? 'Licence Renewal' : 'training'} enquiry from ${newEnquiry.full_name} (${newEnquiry.phone}) [${source}${campaign ? ` / ${campaign}` : ''}]`
    );

    // Sync to Supabase cloud (authenticated vs public anon insert)
    if (supabase) {
      if (this.activeUserId) {
        this.syncToCloud('enquiries', 'insert', newEnquiry);
      } else {
        const cleanAnonPayload = sanitizePayload('enquiries', newEnquiry, null, null);
        supabase.from('enquiries').insert([cleanAnonPayload]).then(({ error }) => {
          if (error) {
            console.warn('Public enquiry cloud insert warning:', error.message);
          }
        });
      }
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }

    return newEnquiry;
  }

  updateEnquiryStatus(
    id: string,
    status: EnquiryStatus,
    notes?: string,
    role: UserRole = 'admin'
  ): Enquiry {
    const enquiries = this.get<Enquiry[]>(STORAGE_KEYS.ENQUIRIES, []);
    const idx = enquiries.findIndex((e) => e.id === id);
    if (idx === -1) throw new Error('Enquiry not found');

    const old = enquiries[idx];
    const now = new Date().toISOString();
    const preservedContactedAt =
      status === 'contacted'
        ? (old.contacted_at || now)
        : (old.contacted_at || (old.status === 'contacted' ? old.updated_at || now : null));
    const convertedAt = status === 'converted' ? (old.converted_at || now) : old.converted_at || null;

    enquiries[idx] = {
      ...old,
      status,
      contacted_at: preservedContactedAt,
      converted_at: convertedAt,
      notes: notes !== undefined ? notes : old.notes,
      updated_at: now,
    };

    this.set(STORAGE_KEYS.ENQUIRIES, enquiries);
    this.logActivity(
      'UPDATE',
      'enquiries',
      id,
      `Updated enquiry status to "${status}" for ${old.full_name}`,
      old,
      enquiries[idx],
      role
    );
    this.syncToCloud('enquiries', 'update', enquiries[idx], id);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }

    return enquiries[idx];
  }

  deleteEnquiry(id: string, role: UserRole = 'admin'): void {
    const enquiries = this.get<Enquiry[]>(STORAGE_KEYS.ENQUIRIES, []);
    const old = enquiries.find((e) => e.id === id);
    const updated = enquiries.filter((e) => e.id !== id);
    this.set(STORAGE_KEYS.ENQUIRIES, updated);

    if (old) {
      this.logActivity('DELETE', 'enquiries', id, `Deleted enquiry from ${old.full_name}`, old, undefined, role);
    }
    this.syncToCloud('enquiries', 'delete', undefined, id);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }
  }

  // --- LICENCE RENEWAL CASES ---
  getRenewalCases(): RenewalCase[] {
    const list = this.get<RenewalCase[]>(STORAGE_KEYS.RENEWAL_CASES, []);
    return [...list].sort(
      (a, b) => new Date(b.updated_at || b.created_at).getTime() - new Date(a.updated_at || a.created_at).getTime()
    );
  }

  getRenewalCaseById(id: string): RenewalCase | undefined {
    return this.getRenewalCases().find((c) => c.id === id);
  }

  getRenewalCaseByEnquiryId(enquiryId: string): RenewalCase | undefined {
    return this.getRenewalCases().find((c) => c.enquiry_id === enquiryId);
  }

  startRenewalFromEnquiry(enquiryId: string, role: UserRole = 'admin'): RenewalCase {
    const enquiry = this.getEnquiryById(enquiryId);
    if (!enquiry) throw new Error('Enquiry not found');

    const cases = this.get<RenewalCase[]>(STORAGE_KEYS.RENEWAL_CASES, []);
    const existing = cases.find(
      (c) => c.enquiry_id === enquiryId || (enquiry.renewal_case_id && c.id === enquiry.renewal_case_id)
    );
    if (existing) {
      // Idempotent: ensure enquiry points to existing case and return it without creating duplicate
      if (enquiry.renewal_case_id !== existing.id) {
        const enquiries = this.get<Enquiry[]>(STORAGE_KEYS.ENQUIRIES, []);
        const idx = enquiries.findIndex((e) => e.id === enquiryId);
        if (idx !== -1) {
          enquiries[idx] = { ...enquiries[idx], renewal_case_id: existing.id, updated_at: new Date().toISOString() };
          this.set(STORAGE_KEYS.ENQUIRIES, enquiries);
          this.syncToCloud('enquiries', 'update', enquiries[idx], enquiryId);
        }
      }
      return existing;
    }

    const now = new Date().toISOString();
    const hasContact = Boolean(enquiry.contacted_at || enquiry.status === 'contacted');
    const newCase: RenewalCase = {
      id: generateUUID(),
      enquiry_id: enquiry.id,
      full_name: enquiry.full_name,
      phone: enquiry.phone,
      licence_number: '',
      licence_expiry_date: enquiry.licence_expiry_date || null,
      expiry_unknown: Boolean(enquiry.expiry_unknown || !enquiry.licence_expiry_date),
      follow_up_status: hasContact ? 'contacted' : 'pending',
      notes: [enquiry.message, enquiry.notes].filter(Boolean).join(' | '),
      reminder_days_before: 30,
      last_completed_at: null,
      history: [],
      source: enquiry.source || 'unknown',
      campaign: enquiry.campaign || null,
      admin_id: this.activeSchoolAdminId || undefined,
      created_at: now,
      updated_at: now,
    };

    cases.unshift(newCase);
    this.set(STORAGE_KEYS.RENEWAL_CASES, cases);

    // Link enquiry -> renewal_case_id and mark contacted if still 'new' (never create training enrollment or fee balance)
    const enquiries = this.get<Enquiry[]>(STORAGE_KEYS.ENQUIRIES, []);
    const eIdx = enquiries.findIndex((e) => e.id === enquiry.id);
    if (eIdx !== -1) {
      enquiries[eIdx] = {
        ...enquiries[eIdx],
        renewal_case_id: newCase.id,
        status: enquiries[eIdx].status === 'new' ? 'contacted' : enquiries[eIdx].status,
        contacted_at: enquiries[eIdx].contacted_at || now,
        updated_at: now,
      };
      this.set(STORAGE_KEYS.ENQUIRIES, enquiries);
      this.syncToCloud('enquiries', 'update', enquiries[eIdx], enquiry.id);
    }

    this.logActivity(
      'INSERT',
      'renewal_cases',
      newCase.id,
      `Started licence renewal case for ${newCase.full_name} (${newCase.phone})`,
      undefined,
      newCase,
      role
    );
    this.syncToCloud('renewal_cases', 'insert', newCase);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }

    return newCase;
  }

  /**
   * Direct walk-in / phone / WhatsApp renewal entry (without requiring a prior public enquiry).
   * Prevents duplicate open renewal cases for the same normalized phone number.
   */
  createDirectRenewalCase(
    input: {
      full_name: string;
      phone: string;
      source?: AttributionSource;
      licence_number?: string;
      licence_expiry_date?: string | null;
      expiry_unknown?: boolean;
      follow_up_date?: string;
      notes?: string;
    },
    role: UserRole = 'admin'
  ): { renewalCase: RenewalCase; isExistingDuplicate: boolean } {
    const cleanPhone = input.phone.replace(/[^0-9]/g, '');
    const cases = this.get<RenewalCase[]>(STORAGE_KEYS.RENEWAL_CASES, []);
    const existingOpen = cases.find((c) => {
      const cDigits = (c.phone || '').replace(/[^0-9]/g, '');
      return cDigits && cleanPhone && cDigits.slice(-10) === cleanPhone.slice(-10) && c.follow_up_status !== 'completed';
    });
    if (existingOpen) {
      return { renewalCase: existingOpen, isExistingDuplicate: true };
    }

    const now = new Date().toISOString();
    const unknownExp = Boolean(input.expiry_unknown || !input.licence_expiry_date);
    const noteParts = [
      input.follow_up_date ? `Follow-up: ${input.follow_up_date}` : '',
      input.notes?.trim() || '',
    ].filter(Boolean);

    const newCase: RenewalCase = {
      id: generateUUID(),
      enquiry_id: null,
      full_name: input.full_name.trim(),
      phone: input.phone.trim(),
      licence_number: input.licence_number?.trim() || '',
      licence_expiry_date: unknownExp ? null : (input.licence_expiry_date || null),
      expiry_unknown: unknownExp,
      follow_up_status: 'pending',
      notes: noteParts.join(' · '),
      reminder_days_before: 30,
      last_completed_at: null,
      history: [],
      source: input.source || 'phone',
      campaign: null,
      admin_id: this.activeSchoolAdminId || undefined,
      created_at: now,
      updated_at: now,
    };

    cases.unshift(newCase);
    this.set(STORAGE_KEYS.RENEWAL_CASES, cases);
    this.logActivity(
      'INSERT',
      'renewal_cases',
      newCase.id,
      `Created direct renewal entry for ${newCase.full_name} (${newCase.phone})`,
      undefined,
      newCase,
      role
    );
    this.syncToCloud('renewal_cases', 'insert', newCase);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }

    return { renewalCase: newCase, isExistingDuplicate: false };
  }

  updateRenewalCase(
    id: string,
    updates: Partial<RenewalCase>,
    role: UserRole = 'admin'
  ): RenewalCase {
    const cases = this.get<RenewalCase[]>(STORAGE_KEYS.RENEWAL_CASES, []);
    const idx = cases.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('Renewal case not found');

    const old = cases[idx];
    const nextExpiry = updates.licence_expiry_date !== undefined ? updates.licence_expiry_date : old.licence_expiry_date;
    const nextUnknown =
      updates.expiry_unknown !== undefined
        ? updates.expiry_unknown
        : !nextExpiry;

    const updated: RenewalCase = {
      ...old,
      ...updates,
      licence_expiry_date: nextUnknown ? null : (nextExpiry || null),
      expiry_unknown: nextUnknown,
      updated_at: new Date().toISOString(),
    };

    cases[idx] = updated;
    this.set(STORAGE_KEYS.RENEWAL_CASES, cases);
    this.logActivity(
      'UPDATE',
      'renewal_cases',
      id,
      `Updated renewal case for ${updated.full_name} (${updated.follow_up_status})`,
      old,
      updated,
      role
    );
    this.syncToCloud('renewal_cases', 'update', updated, id);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }

    return updated;
  }

  completeRenewalCase(
    id: string,
    params: {
      completionDate: string;
      newExpiryDate: string;
      licenceNumber?: string;
      notes?: string;
    },
    role: UserRole = 'admin'
  ): RenewalCase {
    if (role !== 'admin') {
      throw new Error('Only Admin can mark a licence renewal complete.');
    }
    if (!params.completionDate || !params.newExpiryDate) {
      throw new Error('Both completion date and new expiry date are required.');
    }

    const cases = this.get<RenewalCase[]>(STORAGE_KEYS.RENEWAL_CASES, []);
    const idx = cases.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('Renewal case not found');

    const old = cases[idx];
    const now = new Date().toISOString();
    const historyEntry: RenewalHistoryEntry = {
      id: generateUUID(),
      previous_expiry_date: old.licence_expiry_date || null,
      completed_date: params.completionDate,
      new_expiry_date: params.newExpiryDate,
      notes: params.notes || old.notes,
      completed_by: this.activeUserId || 'Admin',
      created_at: now,
    };

    const updated: RenewalCase = {
      ...old,
      licence_number: params.licenceNumber !== undefined ? params.licenceNumber : old.licence_number,
      licence_expiry_date: params.newExpiryDate,
      expiry_unknown: false,
      follow_up_status: 'completed',
      last_completed_at: params.completionDate,
      notes: params.notes !== undefined ? params.notes : old.notes,
      history: [...(old.history || []), historyEntry],
      updated_at: now,
    };

    cases[idx] = updated;
    this.set(STORAGE_KEYS.RENEWAL_CASES, cases);

    this.logActivity(
      'UPDATE',
      'renewal_cases',
      id,
      `Completed licence renewal for ${updated.full_name}; new expiry ${params.newExpiryDate}`,
      old,
      updated,
      role
    );
    this.syncToCloud('renewal_cases', 'update', updated, id);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }

    return updated;
  }

  getDueRenewalCases(referenceDateStr?: string): Array<RenewalCase & { daysRemaining: number; isOverdue: boolean }> {
    const pad = (n: number) => String(n).padStart(2, '0');
    const now = new Date();
    const todayStr =
      referenceDateStr ||
      `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const todayMs = new Date(`${todayStr}T00:00:00Z`).getTime();

    return this.getRenewalCases()
      .filter((c) => !c.expiry_unknown && Boolean(c.licence_expiry_date))
      .map((c) => {
        const expMs = new Date(`${c.licence_expiry_date}T00:00:00Z`).getTime();
        const daysRemaining = Math.round((expMs - todayMs) / 86400000);
        return {
          ...c,
          daysRemaining,
          isOverdue: daysRemaining < 0,
        };
      })
      .filter((c) => c.daysRemaining <= (c.reminder_days_before || 30))
      .sort((a, b) => a.daysRemaining - b.daysRemaining);
  }

  getUnknownExpiryRenewalCases(): RenewalCase[] {
    return this.getRenewalCases().filter(
      (c) => (c.expiry_unknown || !c.licence_expiry_date) && c.follow_up_status !== 'completed'
    );
  }

  matchPackageForEnquiry(enquiry: Enquiry, overridePackageId?: string): Package {
    const packages = this.getPackages(true);
    if (overridePackageId) {
      const explicit = packages.find((p) => p.id === overridePackageId);
      if (explicit) return explicit;
    }
    if (enquiry.package_id) {
      const byId = packages.find((p) => p.id === enquiry.package_id);
      if (byId) return byId;
    }

    const courseInterest = (enquiry.course_interest || '').trim();
    let matchedPkg = packages.find(
      (p) => p.name.toLowerCase() === courseInterest.toLowerCase()
    );

    if (!matchedPkg) {
      matchedPkg = packages.find(
        (p) =>
          courseInterest.toLowerCase().includes(p.name.toLowerCase()) ||
          p.name.toLowerCase().includes(courseInterest.toLowerCase())
      );
    }

    if (!matchedPkg) {
      const lower = courseInterest.toLowerCase();
      if (lower.includes('licence') || lower.includes('license')) {
        matchedPkg = packages.find(
          (p) => p.name.toLowerCase().includes('licence') || p.name.toLowerCase().includes('license')
        );
      } else if (lower.includes('two') || lower.includes('bike') || (lower.includes('wheeler') && !lower.includes('four'))) {
        matchedPkg = packages.find((p) => p.vehicle_type === 'bike' || p.name.toLowerCase().includes('two'));
      } else if (lower.includes('four') || lower.includes('comprehensive') || lower.includes('car') || lower.includes('standard')) {
        matchedPkg = packages.find(
          (p) =>
            p.name.toLowerCase().includes('comprehensive') ||
            p.name.toLowerCase().includes('four') ||
            p.name.toLowerCase().includes('standard') ||
            p.vehicle_type === 'car'
        );
      }
    }

    return matchedPkg || packages[0] || DEFAULT_PACKAGES[0];
  }

  private buildConversionPayload(
    enquiry: Enquiry,
    options?: {
      packageId?: string;
      offerIdOrSlug?: string | null;
      offerEligibilityConfirmed?: boolean;
      dateOfBirth?: string;
      linkedEnrollmentId?: string | null;
      notes?: string;
      source?: string;
      campaign?: string;
    }
  ) {
    if (this.isRenewalEnquiry(enquiry)) {
      throw new Error(
        'Licence renewal enquiries cannot create a training enrolment or course fee balance. Use "Start Renewal" instead.'
      );
    }

    const today = getTodayIST();
    const matchedPkg = this.matchPackageForEnquiry(enquiry, options?.packageId);
    const originalFee = matchedPkg.fee;

    // Resolve offer: only apply published offers eligible for this package
    const requestedOfferKey =
      options?.offerIdOrSlug !== undefined
        ? options.offerIdOrSlug
        : (enquiry.offer_id || enquiry.offer_slug);
    const candidateOffer = requestedOfferKey
      ? this.getOfferBySlugOrId(requestedOfferKey, true)
      : undefined;
    const validOffer =
      candidateOffer && this.isOfferEligibleForPackage(candidateOffer, matchedPkg.id)
        ? candidateOffer
        : undefined;

    // Confirm eligibility for Birthday Month Offer
    let eligibilityConfirmed = options?.offerEligibilityConfirmed;
    if (validOffer?.benefit_type === 'percentage_discount') {
      if (eligibilityConfirmed === undefined) {
        if (options?.dateOfBirth) {
          const birthMonth = new Date(options.dateOfBirth).getMonth();
          const joinMonth = new Date(today).getMonth();
          eligibilityConfirmed = birthMonth === joinMonth;
        } else {
          eligibilityConfirmed = true;
        }
      }
    } else if (validOffer) {
      eligibilityConfirmed = eligibilityConfirmed ?? true;
    }

    const pricing = this.calculateOfferPricing({
      offer: validOffer,
      originalFee,
      eligibilityConfirmed,
      hasLinkedPartner: Boolean(options?.linkedEnrollmentId),
    });

    const source = normalizeSource(options?.source || enquiry.source || 'unknown');
    const campaign = options?.campaign !== undefined ? (options.campaign || null) : (enquiry.campaign || null);

    const packageSelection = {
      package_id: matchedPkg.id,
      total_classes: matchedPkg.total_classes,
      total_fee: originalFee,
      original_fee: originalFee,
      discount_amount: pricing.discountAmount,
      agreed_fee: pricing.agreedFee,
      start_date: today,
      source,
      campaign,
      enquiry_id: enquiry.id,
      offer_id: validOffer?.id || null,
      offer_slug: validOffer?.slug || null,
      offer_title: validOffer?.title || null,
      offer_benefit_type: validOffer?.benefit_type || null,
      offer_terms_snapshot: validOffer ? `${validOffer.terms}` : null,
      offer_eligibility_snapshot: validOffer ? `${validOffer.eligibility}` : null,
      offer_eligibility_confirmed: Boolean(validOffer && eligibilityConfirmed),
      payment_plan: pricing.paymentPlan,
      linked_enrollment_id: options?.linkedEnrollmentId || null,
      friend_discount_amount: pricing.pendingFriendDiscount,
      friend_discount_applied: Boolean(validOffer?.benefit_type === 'fixed_discount' && options?.linkedEnrollmentId && pricing.discountAmount > 0),
      schedule_change_allowed: pricing.scheduleChangeAllowed,
      schedule_change_used: false,
      everyday_route_allowed: pricing.everydayRouteAllowed,
    };

    const cleanMobile = enquiry.phone ? enquiry.phone.replace(/\D/g, '').slice(-10) : '9999999999';
    const offerNote = validOffer
      ? ` Offer: ${validOffer.title} (Original ₹${originalFee}, Discount ₹${pricing.discountAmount}, Agreed ₹${pricing.agreedFee}).`
      : '';
    const candidateData = {
      full_name: enquiry.full_name,
      mobile: cleanMobile || enquiry.phone,
      date_of_birth: options?.dateOfBirth || undefined,
      joining_date: today,
      status: 'active' as const,
      source,
      campaign,
      enquiry_id: enquiry.id,
      notes_summary: `Enrolled from enquiry for ${matchedPkg.name} (₹${pricing.agreedFee}).${offerNote} ${enquiry.message ? `Message: "${enquiry.message}". ` : ''}${options?.notes || enquiry.notes ? `Staff notes: ${options?.notes || enquiry.notes}` : ''}`.trim(),
    };

    return { matchedPkg, validOffer, pricing, packageSelection, candidateData };
  }

  convertEnquiryToCandidate(
    id: string,
    role: UserRole = 'admin',
    options?: {
      packageId?: string;
      offerIdOrSlug?: string | null;
      offerEligibilityConfirmed?: boolean;
      dateOfBirth?: string;
      linkedEnrollmentId?: string | null;
      initialPayment?: {
        amount: number;
        mode: 'cash' | 'upi' | 'card' | 'bank_transfer' | 'online';
        remarks?: string;
      };
      notes?: string;
      source?: string;
      campaign?: string;
    }
  ): Candidate {
    if (options?.linkedEnrollmentId && role !== 'admin') {
      throw new Error('Only Admin can confirm and apply friend/family enrolment pairing discounts.');
    }
    const enquiry = this.getEnquiryById(id);
    if (!enquiry) throw new Error('Enquiry not found');

    const { packageSelection, candidateData } = this.buildConversionPayload(enquiry, options);

    const result = this.createCandidateWithEnrollment(
      candidateData,
      packageSelection,
      options?.initialPayment,
      role
    );

    if (options?.linkedEnrollmentId && result.enrollment.offer_benefit_type === 'fixed_discount') {
      this.linkFriendEnrollments(result.enrollment.id, options.linkedEnrollmentId, role);
    }

    this.updateEnquiryStatus(id, 'converted', options?.notes ?? enquiry.notes, role);
    return result.candidate;
  }

  async convertEnquiryToCandidateAsync(
    id: string,
    role: UserRole = 'admin',
    options?: {
      packageId?: string;
      offerIdOrSlug?: string | null;
      offerEligibilityConfirmed?: boolean;
      dateOfBirth?: string;
      linkedEnrollmentId?: string | null;
      initialPayment?: {
        amount: number;
        mode: 'cash' | 'upi' | 'card' | 'bank_transfer' | 'online';
        remarks?: string;
      };
      notes?: string;
      source?: string;
      campaign?: string;
    }
  ): Promise<Candidate> {
    if (options?.linkedEnrollmentId && role !== 'admin') {
      throw new Error('Only Admin can confirm and apply friend/family enrolment pairing discounts.');
    }
    const enquiry = this.getEnquiryById(id);
    if (!enquiry) throw new Error('Enquiry not found');

    const { packageSelection, candidateData } = this.buildConversionPayload(enquiry, options);

    const result = await this.createCandidateWithEnrollmentAsync(
      candidateData,
      packageSelection,
      options?.initialPayment,
      role
    );

    if (options?.linkedEnrollmentId && result.enrollment.offer_benefit_type === 'fixed_discount') {
      this.linkFriendEnrollments(result.enrollment.id, options.linkedEnrollmentId, role);
    }

    const updatedEnquiry = this.updateEnquiryStatus(id, 'converted', options?.notes ?? enquiry.notes, role);
    if (supabase) {
      try {
        await this.syncToCloud('enquiries', 'update', updatedEnquiry, id);
      } catch (e) {
        console.warn('Enquiry status cloud sync warning:', e);
      }
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }

    return result.candidate;
  }

  // --- CANDIDATES & ENROLLMENTS ---
  getCandidates(includeDeleted = false): Candidate[] {
    const deletedIds = this.getDeletedCandidateIds();
    const list = this.get<Candidate[]>(STORAGE_KEYS.CANDIDATES, []);
    return includeDeleted
      ? list.filter((c) => !deletedIds.includes(c.id))
      : list.filter((c) => !c.deleted_at && !deletedIds.includes(c.id));
  }

  getCandidateById(id: string): Candidate | undefined {
    return this.getCandidates().find((c) => c.id === id);
  }

  getEnrollments(candidateId?: string): Enrollment[] {
    const list = this.get<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, []);
    const packages = this.getPackages();
    const enriched = list.map((e) => {
      const pkg = packages.find((p) => p.id === e.package_id);
      return {
        ...e,
        package_name: e.package_name || pkg?.name || 'Driving Package',
        vehicle_type: e.vehicle_type || pkg?.vehicle_type || 'car',
      };
    });
    return candidateId ? enriched.filter((e) => e.candidate_id === candidateId) : enriched;
  }

  getEnrollmentById(id: string): Enrollment | undefined {
    return this.getEnrollments().find((e) => e.id === id);
  }

  createEnrollment(
    data: Omit<Enrollment, 'id' | 'created_at' | 'updated_at'>,
    role: UserRole = 'admin'
  ): Enrollment {
    const list = this.get<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, []);
    const newEnrollment: Enrollment = {
      ...data,
      id: generateUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    list.push(newEnrollment);
    this.set(STORAGE_KEYS.ENROLLMENTS, list);
    this.logActivity('INSERT', 'enrollments', newEnrollment.id, `Created enrollment for candidate`, undefined, newEnrollment, role);
    this.syncToCloud('enrollments', 'insert', newEnrollment);
    return newEnrollment;
  }

  // CALCULATE STATS (DO NOT store derived numbers)
  calculateEnrollmentStats(enrollmentId: string): EnrollmentCalculatedStats | null {
    const enrollment = this.getEnrollmentById(enrollmentId);
    if (!enrollment) return null;

    const settings = this.getSettings();
    const payments = this.getPayments(enrollmentId);
    const appointments = this.getAppointments({ enrollmentId });

    // Net paid = sum of regular payments - reversals
    const amount_paid = payments.reduce((sum, p) => {
      if (p.is_reversal) {
        return sum - p.amount;
      }
      return sum + p.amount;
    }, 0);

    const originalFee = enrollment.original_fee ?? enrollment.total_fee;
    const net_fee =
      enrollment.agreed_fee !== undefined && enrollment.agreed_fee !== null
        ? Math.max(0, enrollment.agreed_fee)
        : Math.max(0, originalFee - (enrollment.discount_amount || 0));
    const balance = net_fee - amount_paid;

    const completedCount = appointments.filter((a) => a.status === 'completed' && !a.deleted_at).length;
    const absentCount = appointments.filter((a) => a.status === 'absent' && !a.deleted_at).length;

    // Business rule: absent_consumes_class
    const classes_used = completedCount + (settings.absent_consumes_class ? absentCount : 0);
    const classes_remaining = Math.max(0, enrollment.total_classes - classes_used);

    let is_expired = false;
    if (enrollment.expiry_date) {
      const today = getTodayIST();
      is_expired = enrollment.expiry_date < today;
    }

    return {
      enrollment_id: enrollment.id,
      candidate_id: enrollment.candidate_id,
      package_id: enrollment.package_id,
      package_name: enrollment.package_name || 'Driving Package',
      vehicle_type: enrollment.vehicle_type || 'car',
      total_classes: enrollment.total_classes,
      total_fee: enrollment.total_fee,
      discount_amount: enrollment.discount_amount || 0,
      net_fee,
      amount_paid,
      balance,
      classes_completed: completedCount,
      classes_absent: absentCount,
      classes_used,
      classes_remaining,
      is_expired,
      expiry_date: enrollment.expiry_date,
    };
  }

  getCandidatesWithStats(): CandidateWithStats[] {
    const candidates = this.getCandidates();
    const instructors = this.getInstructors();

    return candidates.map((cand) => {
      const enrollments = this.getEnrollments(cand.id);
      const activeEnrollment = enrollments.find((e) => e.status === 'active') || enrollments[0];

      let stats: EnrollmentCalculatedStats | undefined = undefined;
      let total_balance_all_enrollments = 0;
      let total_classes_completed_all = 0;

      enrollments.forEach((e) => {
        const s = this.calculateEnrollmentStats(e.id);
        if (s) {
          total_balance_all_enrollments += s.balance;
          total_classes_completed_all += s.classes_completed;
          if (activeEnrollment && e.id === activeEnrollment.id) {
            stats = s;
          }
        }
      });

      // Find primary instructor from appointments if any
      const candidateAppointments = this.getAppointments({ candidateId: cand.id });
      let assigned_instructor_name: string | undefined = undefined;
      if (candidateAppointments.length > 0) {
        const lastApp = candidateAppointments[candidateAppointments.length - 1];
        const inst = instructors.find((i) => i.id === lastApp.instructor_id);
        if (inst) assigned_instructor_name = inst.name;
      }

      return {
        ...cand,
        active_enrollment: activeEnrollment,
        stats,
        total_balance_all_enrollments,
        total_classes_completed_all,
        assigned_instructor_name,
      };
    });
  }

  createCandidateWithEnrollment(
    candidateData: Omit<Candidate, 'id' | 'candidate_code' | 'deleted_at' | 'created_at' | 'updated_at'>,
    packageSelection: {
      package_id: string;
      total_classes: number;
      total_fee: number;
      discount_amount: number;
      start_date: string;
      original_fee?: number;
      agreed_fee?: number;
      source?: AttributionSource | null;
      campaign?: string | null;
      enquiry_id?: string | null;
      offer_id?: string | null;
      offer_slug?: string | null;
      offer_title?: string | null;
      offer_benefit_type?: OfferBenefitType | null;
      offer_terms_snapshot?: string | null;
      offer_eligibility_snapshot?: string | null;
      offer_eligibility_confirmed?: boolean;
      payment_plan?: 'full' | 'two_installments';
      linked_enrollment_id?: string | null;
      friend_discount_amount?: number;
      friend_discount_applied?: boolean;
      schedule_change_allowed?: boolean;
      schedule_change_used?: boolean;
      everyday_route_allowed?: boolean;
    },
    initialPayment?: {
      amount: number;
      mode: 'cash' | 'upi' | 'card' | 'bank_transfer' | 'online';
      remarks?: string;
    },
    role: UserRole = 'admin'
  ): { candidate: Candidate; enrollment: Enrollment; payment?: Payment } {
    const candidateCode = this.getNextCandidateCode();
    const candidateId = generateUUID();
    const enrollmentId = generateUUID();

    const selectedPkg = this.getPackageById(packageSelection.package_id);
    const settings = this.getSettings();

    // Calculate expiry date if validity days given
    let expiryDate: string | null = null;
    const validityDays = selectedPkg?.validity_days || settings.default_package_validity_days;
    if (validityDays) {
      expiryDate = addDaysYMD(packageSelection.start_date, validityDays);
    }

    const normalizedSource = normalizeSource(
      candidateData.source ?? packageSelection.source ?? (candidateData.enquiry_id ? 'direct' : 'walk_in')
    );
    const campaign = candidateData.campaign ?? packageSelection.campaign ?? null;

    const newCandidate: Candidate = {
      ...candidateData,
      source: normalizedSource,
      campaign,
      enquiry_id: candidateData.enquiry_id ?? packageSelection.enquiry_id ?? null,
      id: candidateId,
      candidate_code: candidateCode,
      deleted_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const originalFee = packageSelection.original_fee ?? packageSelection.total_fee;
    const discountAmount = packageSelection.discount_amount || 0;
    const agreedFee =
      packageSelection.agreed_fee !== undefined
        ? packageSelection.agreed_fee
        : Math.max(0, originalFee - discountAmount);

    const newEnrollment: Enrollment = {
      id: enrollmentId,
      candidate_id: candidateId,
      package_id: packageSelection.package_id,
      package_name: selectedPkg?.name || 'Driving Package',
      vehicle_type: selectedPkg?.vehicle_type || 'car',
      start_date: packageSelection.start_date,
      total_classes: packageSelection.total_classes,
      total_fee: packageSelection.total_fee,
      original_fee: originalFee,
      discount_amount: discountAmount,
      agreed_fee: agreedFee,
      status: 'active',
      expiry_date: expiryDate,
      source: normalizedSource,
      campaign,
      enquiry_id: packageSelection.enquiry_id ?? candidateData.enquiry_id ?? null,
      offer_id: packageSelection.offer_id ?? null,
      offer_slug: packageSelection.offer_slug ?? null,
      offer_title: packageSelection.offer_title ?? null,
      offer_benefit_type: packageSelection.offer_benefit_type ?? null,
      offer_terms_snapshot: packageSelection.offer_terms_snapshot ?? null,
      offer_eligibility_snapshot: packageSelection.offer_eligibility_snapshot ?? null,
      offer_eligibility_confirmed: packageSelection.offer_eligibility_confirmed ?? false,
      payment_plan: packageSelection.payment_plan ?? 'full',
      linked_enrollment_id: packageSelection.linked_enrollment_id ?? null,
      friend_discount_amount: packageSelection.friend_discount_amount ?? 0,
      friend_discount_applied: packageSelection.friend_discount_applied ?? false,
      schedule_change_allowed: packageSelection.schedule_change_allowed ?? false,
      schedule_change_used: packageSelection.schedule_change_used ?? false,
      schedule_change_used_at: null,
      schedule_change_appointment_id: null,
      everyday_route_allowed: packageSelection.everyday_route_allowed ?? false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Save Candidate
    const candidates = this.getCandidates(true);
    candidates.push(newCandidate);
    this.set(STORAGE_KEYS.CANDIDATES, candidates);

    // Save Enrollment
    const enrollments = this.getEnrollments();
    enrollments.push(newEnrollment);
    this.set(STORAGE_KEYS.ENROLLMENTS, enrollments);

    this.logActivity('INSERT', 'candidates', candidateId, `Added candidate ${newCandidate.full_name} (${candidateCode})`, undefined, newCandidate, role);
    this.logActivity('INSERT', 'enrollments', enrollmentId, `Enrolled ${newCandidate.full_name} in ${newEnrollment.package_name}`, undefined, newEnrollment, role);

    // Sync to Supabase Cloud
    this.syncToCloud('candidates', 'insert', newCandidate);
    this.syncToCloud('enrollments', 'insert', newEnrollment);

    // Initial payment if any
    let recordedPayment: Payment | undefined = undefined;
    if (initialPayment && initialPayment.amount > 0) {
      recordedPayment = this.recordPayment(
        {
          candidate_id: candidateId,
          enrollment_id: enrollmentId,
          amount: initialPayment.amount,
          payment_date: packageSelection.start_date,
          mode: initialPayment.mode,
          remarks: initialPayment.remarks || 'Admission initial payment',
        },
        role
      );
    }

    // Initialize RTO Record
    const rtoRecords = this.getRTORecords();
    const newRTO: RTOTrainingRecord = {
      id: generateUUID(),
      enrollment_id: enrollmentId,
      candidate_id: candidateId,
      stage: candidateData.ll_number ? 'training_ongoing' : 'll_pending',
      ll_number: candidateData.ll_number,
      test_result: 'pending',
      remarks: 'Initial enrollment',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    rtoRecords.push(newRTO);
    this.set(STORAGE_KEYS.RTO, rtoRecords);
    this.syncToCloud('rto_tracking', 'insert', newRTO);

    return { candidate: newCandidate, enrollment: newEnrollment, payment: recordedPayment };
  }

  async createCandidateWithEnrollmentAsync(
    candidateData: Omit<Candidate, 'id' | 'candidate_code' | 'deleted_at' | 'created_at' | 'updated_at'>,
    packageSelection: Parameters<DriveDeskStorage['createCandidateWithEnrollment']>[1],
    initialPayment?: {
      amount: number;
      mode: 'cash' | 'upi' | 'card' | 'bank_transfer' | 'online';
      remarks?: string;
    },
    role: UserRole = 'admin'
  ): Promise<{ candidate: Candidate; enrollment: Enrollment; payment?: Payment }> {
    // 1. Save locally first for snappy UI
    const result = this.createCandidateWithEnrollment(candidateData, packageSelection, initialPayment, role);

    // 2. Directly await Supabase Cloud writes so it persists across all devices & incognito
    if (supabase) {
      try {
        await this.syncToCloud('candidates', 'insert', result.candidate);
        await this.syncToCloud('enrollments', 'insert', result.enrollment);
        if (result.payment) {
          await this.syncToCloud('payments', 'insert', result.payment);
        }
        const rtoRecord = this.getRTORecordByCandidateId(result.candidate.id);
        if (rtoRecord) {
          await this.syncToCloud('rto_tracking', 'insert', rtoRecord);
        }
      } catch (err) {
        console.warn('Direct cloud sync error on candidate creation:', err);
      }
    }

    return result;
  }

  /**
   * Link two enrolments for the "Join With a Friend or Family Member" offer.
   * Applies each learner's agreed fixed discount ONCE after both enrolments are confirmed.
   */
  linkFriendEnrollments(
    enrollmentIdA: string,
    enrollmentIdB: string,
    role: UserRole = 'admin'
  ): { enrollmentA: Enrollment; enrollmentB: Enrollment } {
    if (role !== 'admin') {
      throw new Error('Only Admin can confirm and apply friend/family enrolment pairing discounts.');
    }
    if (enrollmentIdA === enrollmentIdB) {
      throw new Error('Cannot link an enrolment to itself.');
    }
    const list = this.get<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, []);
    const idxA = list.findIndex((e) => e.id === enrollmentIdA);
    const idxB = list.findIndex((e) => e.id === enrollmentIdB);
    if (idxA === -1 || idxB === -1) {
      throw new Error('Both enrolments must exist to confirm friend/family pairing.');
    }

    const enrA = list[idxA];
    const enrB = list[idxB];
    if (enrA.status === 'cancelled' || enrB.status === 'cancelled') {
      throw new Error('Cannot confirm friend pairing with a cancelled enrolment.');
    }
    if (enrA.linked_enrollment_id && enrA.linked_enrollment_id !== enrB.id) {
      throw new Error('First enrolment is already paired with another learner.');
    }
    if (enrB.linked_enrollment_id && enrB.linked_enrollment_id !== enrA.id) {
      throw new Error('Second enrolment is already paired with another learner.');
    }

    const now = new Date().toISOString();
    const fallbackOffer = this.getOfferBySlugOrId('friend-family', false);
    const fallbackAmount = Math.max(0, Number(fallbackOffer?.discount_amount) || 0);

    const applyForSide = (enr: Enrollment, partnerId: string): Enrollment => {
      const agreedDiscount = Math.max(0, Number(enr.friend_discount_amount) || fallbackAmount);
      const alreadyApplied = Boolean(enr.friend_discount_applied);
      const originalFee = enr.original_fee ?? enr.total_fee;
      const newDiscount = alreadyApplied
        ? enr.discount_amount
        : Math.min(originalFee, (enr.discount_amount || 0) + agreedDiscount);
      const newAgreed = Math.max(0, originalFee - newDiscount);

      return {
        ...enr,
        linked_enrollment_id: partnerId,
        friend_discount_amount: agreedDiscount,
        friend_discount_applied: true,
        discount_amount: newDiscount,
        agreed_fee: newAgreed,
        offer_eligibility_confirmed: true,
        updated_at: now,
      };
    };

    const updatedA = applyForSide(enrA, enrB.id);
    const updatedB = applyForSide(enrB, enrA.id);

    list[idxA] = updatedA;
    list[idxB] = updatedB;
    this.set(STORAGE_KEYS.ENROLLMENTS, list);

    this.logActivity(
      'UPDATE',
      'enrollments',
      updatedA.id,
      `Linked friend/family enrolments (${updatedA.id} <-> ${updatedB.id}) and applied paired discount`,
      enrA,
      updatedA,
      role
    );
    this.syncToCloud('enrollments', 'update', updatedA, updatedA.id);
    this.syncToCloud('enrollments', 'update', updatedB, updatedB.id);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }

    return { enrollmentA: updatedA, enrollmentB: updatedB };
  }

  updateCandidate(id: string, updates: Partial<Candidate>, role: UserRole = 'admin'): Candidate {
    const candidates = this.getCandidates(true);
    const idx = candidates.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('Candidate not found');
    const old = candidates[idx];
    const updated: Candidate = { ...old, ...updates, updated_at: new Date().toISOString() };
    candidates[idx] = updated;
    this.set(STORAGE_KEYS.CANDIDATES, candidates);
    this.logActivity('UPDATE', 'candidates', id, `Updated candidate ${updated.full_name}`, old, updated, role);
    this.syncToCloud('candidates', 'update', updated, id);
    return updated;
  }

  softDeleteCandidate(id: string, role: UserRole = 'admin'): void {
    this.deleteCandidate(id, role);
  }

  deleteCandidate(id: string, role: UserRole = 'admin'): void {
    const candidates = this.getCandidates(true);
    const idx = candidates.findIndex((c) => c.id === id);
    const old = idx !== -1 ? candidates[idx] : undefined;
    const now = new Date().toISOString();

    // Remove candidate immediately from active local candidates list
    const remainingCandidates = candidates.filter((c) => c.id !== id);
    this.set(STORAGE_KEYS.CANDIDATES, remainingCandidates);

    // Record ID in permanent deleted candidates list
    const deletedIds = this.getDeletedCandidateIds();
    if (!deletedIds.includes(id)) {
      deletedIds.push(id);
      this.set(STORAGE_KEYS.DELETED_CANDIDATES, deletedIds);
    }

    // Remove any enrollments for this candidate locally
    const allEnrollments = this.get<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, []);
    this.set(
      STORAGE_KEYS.ENROLLMENTS,
      allEnrollments.filter((e) => e.candidate_id !== id)
    );

    // Remove any appointments for this candidate locally
    const apps = this.getAppointments({ candidateId: id, includeDeleted: true });
    apps.forEach((a) => {
      this.deleteAppointment(a.id, role);
    });

    // Remove any RTO records for this candidate locally
    const rtoRecords = this.getRTORecordsByCandidateId(id);
    rtoRecords.forEach((r) => {
      this.deleteRTORecord(r.id, role);
    });

    if (old) {
      this.logActivity('DELETE', 'candidates', id, `Deleted candidate ${old.full_name} (${old.candidate_code})`, old, undefined, role);
    }

    // Dispatch update events to all open components and tabs
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }

    // Sync deletion and soft-delete timestamp to Supabase Cloud
    if (supabase) {
      // 1. Delete appointments for candidate in Supabase to avoid foreign key block
      supabase
        .from('appointments')
        .delete()
        .eq('candidate_id', id)
        .then(() => {
          // 2. Delete RTO records for candidate in Supabase
          supabase.from('rto_tracking').delete().eq('candidate_id', id).then(() => {
            // 3. Delete enrollments for candidate in Supabase (if no payments block)
            supabase.from('enrollments').delete().eq('candidate_id', id).then(() => {
              // 4. Mark candidate deleted_at in Supabase (ensures .is('deleted_at', null) will NEVER fetch them)
              supabase
                .from('candidates')
                .update({ deleted_at: now })
                .eq('id', id)
                .then(() => {
                  // 5. Try hard-delete if no payment foreign keys exist
                  supabase.from('candidates').delete().eq('id', id);
                });
            });
          });
        });
    }
  }

  addEnrollment(
    candidateId: string,
    packageSelection: {
      package_id: string;
      total_classes: number;
      total_fee: number;
      discount_amount: number;
      start_date: string;
    },
    role: UserRole = 'admin'
  ): Enrollment {
    const selectedPkg = this.getPackageById(packageSelection.package_id);
    const settings = this.getSettings();
    let expiryDate: string | null = null;
    const validityDays = selectedPkg?.validity_days || settings.default_package_validity_days;
    if (validityDays) {
      expiryDate = addDaysYMD(packageSelection.start_date, validityDays);
    }

    const newEnrollment: Enrollment = {
      id: generateUUID(),
      candidate_id: candidateId,
      package_id: packageSelection.package_id,
      package_name: selectedPkg?.name || 'Package',
      vehicle_type: selectedPkg?.vehicle_type || 'car',
      start_date: packageSelection.start_date,
      total_classes: packageSelection.total_classes,
      total_fee: packageSelection.total_fee,
      discount_amount: packageSelection.discount_amount || 0,
      status: 'active',
      expiry_date: expiryDate,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const enrollments = this.getEnrollments();
    enrollments.push(newEnrollment);
    this.set(STORAGE_KEYS.ENROLLMENTS, enrollments);
    this.logActivity('INSERT', 'enrollments', newEnrollment.id, `Added enrollment for package ${newEnrollment.package_name}`, undefined, newEnrollment, role);
    this.syncToCloud('enrollments', 'insert', newEnrollment);
    return newEnrollment;
  }

  // --- PAYMENTS & REVERSALS ---
  getPayments(enrollmentId?: string): Payment[] {
    const list = this.get<Payment[]>(STORAGE_KEYS.PAYMENTS, []);
    return enrollmentId ? list.filter((p) => p.enrollment_id === enrollmentId) : list;
  }

  getPaymentById(id: string): Payment | undefined {
    return this.getPayments().find((p) => p.id === id);
  }

  recordPayment(
    data: {
      enrollment_id: string;
      candidate_id: string;
      amount: number;
      payment_date: string;
      mode: 'cash' | 'upi' | 'card' | 'bank_transfer' | 'online';
      remarks?: string;
    },
    role: UserRole = 'admin'
  ): Payment {
    if (role !== 'admin') {
      throw new Error('Only Admin can record fee payments.');
    }
    if (data.amount <= 0) {
      throw new Error('Payment amount must be greater than zero');
    }
    const stats = this.calculateEnrollmentStats(data.enrollment_id);
    if (stats && data.amount > stats.balance) {
      throw new Error(
        `Payment of ₹${data.amount} exceeds the remaining fee balance of ₹${stats.balance}.`
      );
    }

    const receiptNumber = this.getNextReceiptNumber();
    const newPayment: Payment = {
      id: generateUUID(),
      enrollment_id: data.enrollment_id,
      candidate_id: data.candidate_id,
      amount: data.amount,
      payment_date: data.payment_date,
      mode: data.mode,
      receipt_number: receiptNumber,
      remarks: data.remarks || '',
      is_reversal: false,
      reverses_payment_id: null,
      created_by: this.activeUserId || undefined,
      created_at: new Date().toISOString(),
    };

    const payments = this.getPayments();
    payments.push(newPayment);
    this.set(STORAGE_KEYS.PAYMENTS, payments);

    const cand = this.getCandidateById(data.candidate_id);
    this.logActivity(
      'INSERT',
      'payments',
      newPayment.id,
      `Recorded payment ₹${data.amount} (${receiptNumber}) for ${cand?.full_name || 'Candidate'}`,
      undefined,
      newPayment,
      role
    );
    this.syncToCloud('payments', 'insert', newPayment);

    return newPayment;
  }

  reversePayment(
    originalPaymentId: string,
    reason: string,
    role: UserRole = 'admin'
  ): Payment {
    if (role !== 'admin') {
      throw new Error('Only Admin can reverse recorded payments.');
    }
    const original = this.getPaymentById(originalPaymentId);
    if (!original) throw new Error('Original payment not found');
    if (original.is_reversal) throw new Error('Cannot reverse a reversal entry');
    if (this.getPayments().some((p) => p.reverses_payment_id === originalPaymentId)) {
      throw new Error('This payment has already been reversed.');
    }

    const receiptNumber = `${original.receipt_number}-REV`;
    const reversalPayment: Payment = {
      id: generateUUID(),
      enrollment_id: original.enrollment_id,
      candidate_id: original.candidate_id,
      amount: original.amount,
      payment_date: getTodayIST(),
      mode: original.mode,
      receipt_number: receiptNumber,
      remarks: `Reversal: ${reason}`,
      is_reversal: true,
      reverses_payment_id: original.id,
      reversal_reason: reason,
      created_by: this.activeUserId || undefined,
      created_at: new Date().toISOString(),
    };

    const payments = this.getPayments();
    payments.push(reversalPayment);
    this.set(STORAGE_KEYS.PAYMENTS, payments);

    this.logActivity(
      'INSERT',
      'payments',
      reversalPayment.id,
      `Reversed payment ${original.receipt_number} of ₹${original.amount}. Reason: ${reason}`,
      original,
      reversalPayment,
      role
    );
    this.syncToCloud('payments', 'insert', reversalPayment);

    return reversalPayment;
  }

  // --- INSTRUCTORS & LEAVES ---
  getInstructors(): Instructor[] {
    const deletedIds = this.getDeletedInstructorIds();
    const list = this.get<Instructor[]>(STORAGE_KEYS.INSTRUCTORS, DEFAULT_INSTRUCTORS);
    return list.filter((i) => !deletedIds.includes(i.id));
  }

  getInstructorById(id: string): Instructor | undefined {
    return this.getInstructors().find((i) => i.id === id);
  }

  updateInstructor(id: string, updates: Partial<Instructor>, role: UserRole = 'admin'): Instructor {
    const list = this.getInstructors();
    const idx = list.findIndex((i) => i.id === id);
    if (idx === -1) throw new Error('Instructor not found');
    const old = list[idx];
    const updated = { ...old, ...updates, updated_at: new Date().toISOString() };
    list[idx] = updated;
    this.set(STORAGE_KEYS.INSTRUCTORS, list);
    this.logActivity('UPDATE', 'instructors', id, `Updated instructor ${updated.name}`, old, updated, role);
    this.syncToCloud('instructors', 'update', updated, id);
    return updated;
  }

  deleteInstructor(id: string, role: UserRole = 'admin'): void {
    const list = this.getInstructors();
    const idx = list.findIndex((i) => i.id === id);
    if (idx === -1) throw new Error('Instructor not found');
    const old = list[idx];
    list.splice(idx, 1);
    this.set(STORAGE_KEYS.INSTRUCTORS, list);

    // Track ID in deleted instructors list to prevent resurrecting
    const deletedIds = this.getDeletedInstructorIds();
    if (!deletedIds.includes(id)) {
      deletedIds.push(id);
      this.set(STORAGE_KEYS.DELETED_INSTRUCTORS, deletedIds);
    }

    // Unassign this instructor from any vehicle
    const vehicles = this.getVehicles();
    vehicles.forEach((v) => {
      if (v.assigned_instructor_id === id) {
        this.updateVehicle(v.id, { assigned_instructor_id: null }, role);
      }
    });

    // Clear any appointments booked for this instructor locally
    const appointments = this.getAppointments();
    const remainingAppointments = appointments.filter((a) => a.instructor_id !== id);
    if (remainingAppointments.length !== appointments.length) {
      this.set(STORAGE_KEYS.APPOINTMENTS, remainingAppointments);
    }

    // Nullify instructor_id in matching expenses
    const expenses = this.getExpenses();
    let expModified = false;
    expenses.forEach((e) => {
      if (e.instructor_id === id) {
        e.instructor_id = null;
        expModified = true;
      }
    });
    if (expModified) {
      this.set(STORAGE_KEYS.EXPENSES, expenses);
    }

    // In Supabase, delete any appointments for this instructor first so foreign keys don't block deletion
    if (supabase) {
      supabase
        .from('appointments')
        .delete()
        .eq('instructor_id', id)
        .then(() => {
          this.syncToCloud('instructors', 'delete', undefined, id);
        });
    } else {
      this.syncToCloud('instructors', 'delete', undefined, id);
    }

    this.logActivity('DELETE', 'instructors', id, `Deleted instructor ${old.name}`, old, undefined, role);
  }

  getInstructorLeaves(instructorId?: string): InstructorLeave[] {
    const list = this.get<InstructorLeave[]>(STORAGE_KEYS.INSTRUCTOR_LEAVES, []);
    return instructorId ? list.filter((l) => l.instructor_id === instructorId) : list;
  }

  addInstructorLeave(leave: Omit<InstructorLeave, 'id' | 'created_at'>, role: UserRole = 'admin'): InstructorLeave {
    const leaves = this.getInstructorLeaves();
    const newLeave: InstructorLeave = {
      ...leave,
      id: generateUUID(),
      created_at: new Date().toISOString(),
    };
    leaves.push(newLeave);
    this.set(STORAGE_KEYS.INSTRUCTOR_LEAVES, leaves);
    this.logActivity('INSERT', 'instructor_leaves', newLeave.id, `Added leave from ${leave.from_date} to ${leave.to_date}`, undefined, newLeave, role);
    this.syncToCloud('instructor_leaves', 'insert', newLeave);
    return newLeave;
  }

  // --- VEHICLES ---
  getVehicles(): Vehicle[] {
    const deletedIds = this.getDeletedVehicleIds();
    const list = this.get<Vehicle[]>(STORAGE_KEYS.VEHICLES, DEFAULT_VEHICLES);
    return list.filter((v) => !deletedIds.includes(v.id));
  }

  getVehicleById(id: string): Vehicle | undefined {
    return this.getVehicles().find((v) => v.id === id);
  }

  createVehicle(
    data: Omit<Vehicle, 'id' | 'created_at' | 'updated_at'>,
    role: UserRole = 'admin'
  ): Vehicle {
    const list = this.getVehicles();
    const newVehicle: Vehicle = {
      ...data,
      id: generateUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const deletedIds = this.getDeletedVehicleIds();
    if (deletedIds.includes(newVehicle.id)) {
      this.set(STORAGE_KEYS.DELETED_VEHICLES, deletedIds.filter((id) => id !== newVehicle.id));
    }

    list.push(newVehicle);
    this.set(STORAGE_KEYS.VEHICLES, list);
    this.logActivity('INSERT', 'vehicles', newVehicle.id, `Created vehicle ${newVehicle.registration_number}`, undefined, newVehicle, role);
    this.syncToCloud('vehicles', 'insert', newVehicle);
    return newVehicle;
  }

  updateVehicle(id: string, updates: Partial<Vehicle>, role: UserRole = 'admin'): Vehicle {
    const list = this.getVehicles();
    const idx = list.findIndex((v) => v.id === id);
    if (idx === -1) throw new Error('Vehicle not found');
    const old = list[idx];
    const updated = { ...old, ...updates, updated_at: new Date().toISOString() };
    list[idx] = updated;
    this.set(STORAGE_KEYS.VEHICLES, list);
    this.logActivity('UPDATE', 'vehicles', id, `Updated vehicle ${updated.registration_number}`, old, updated, role);
    this.syncToCloud('vehicles', 'update', updated, id);
    return updated;
  }

  deleteVehicle(id: string, role: UserRole = 'admin'): void {
    const list = this.getVehicles();
    const idx = list.findIndex((v) => v.id === id);
    if (idx === -1) throw new Error('Vehicle not found');
    const old = list[idx];
    list.splice(idx, 1);
    this.set(STORAGE_KEYS.VEHICLES, list);

    // Track ID in deleted vehicles list to prevent resurrecting
    const deletedIds = this.getDeletedVehicleIds();
    if (!deletedIds.includes(id)) {
      deletedIds.push(id);
      this.set(STORAGE_KEYS.DELETED_VEHICLES, deletedIds);
    }

    // Unassign vehicle from any instructor
    const instructors = this.getInstructors();
    instructors.forEach((i) => {
      if (i.assigned_vehicle_id === id) {
        this.updateInstructor(i.id, { assigned_vehicle_id: null }, role);
      }
    });

    // Clear any appointments booked for this vehicle locally
    const appointments = this.getAppointments();
    const remainingAppointments = appointments.filter((a) => a.vehicle_id !== id);
    if (remainingAppointments.length !== appointments.length) {
      this.set(STORAGE_KEYS.APPOINTMENTS, remainingAppointments);
    }

    // Nullify vehicle_id in matching expenses
    const expenses = this.getExpenses();
    let expModified = false;
    expenses.forEach((e) => {
      if (e.vehicle_id === id) {
        e.vehicle_id = null;
        expModified = true;
      }
    });
    if (expModified) {
      this.set(STORAGE_KEYS.EXPENSES, expenses);
    }

    // In Supabase, delete any appointments for this vehicle first so foreign keys don't block deletion
    if (supabase) {
      supabase
        .from('appointments')
        .delete()
        .eq('vehicle_id', id)
        .then(() => {
          this.syncToCloud('vehicles', 'delete', undefined, id);
        });
    } else {
      this.syncToCloud('vehicles', 'delete', undefined, id);
    }

    this.logActivity('DELETE', 'vehicles', id, `Deleted vehicle ${old.registration_number}`, old, undefined, role);
  }

  // --- HOLIDAYS ---
  getHolidays(): Holiday[] {
    return this.get<Holiday[]>(STORAGE_KEYS.HOLIDAYS, []);
  }

  isHoliday(dateString: string): boolean {
    return this.getHolidays().some((h) => h.date === dateString);
  }

  // --- APPOINTMENTS & DOUBLE BOOKING PREVENTION ---
  getAppointments(filters?: {
    candidateId?: string;
    enrollmentId?: string;
    instructorId?: string;
    vehicleId?: string;
    date?: string;
    includeDeleted?: boolean;
  }): Appointment[] {
    let list = this.get<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, []);
    if (!filters?.includeDeleted) {
      list = list.filter((a) => !a.deleted_at);
    }
    if (filters?.candidateId) list = list.filter((a) => a.candidate_id === filters.candidateId);
    if (filters?.enrollmentId) list = list.filter((a) => a.enrollment_id === filters.enrollmentId);
    if (filters?.instructorId) list = list.filter((a) => a.instructor_id === filters.instructorId);
    if (filters?.vehicleId) list = list.filter((a) => a.vehicle_id === filters.vehicleId);
    if (filters?.date) list = list.filter((a) => a.appointment_date === filters.date);
    return list;
  }

  /**
   * DATABASE-LEVEL DOUBLE BOOKING ENFORCEMENT SIMULATION
   * Enforces partial unique constraints:
   * 1. (instructor_id, appointment_date, start_time) unique for booked/completed/absent
   * 2. (vehicle_id, appointment_date, start_time) unique for booked/completed/absent
   * 3. (candidate_id, appointment_date, start_time) unique for booked/completed/absent
   * 4. Block on holidays
   * 5. Block on instructor leaves
   * 6. Block on vehicle 'service' or 'not_available'
   */
  validateBookingSlot(params: {
    instructor_id: string;
    vehicle_id: string;
    candidate_id: string;
    appointment_date: string;
    start_time: string;
    end_time?: string;
    excludeAppointmentId?: string;
  }): { valid: boolean; reason?: string } {
    const {
      instructor_id,
      vehicle_id,
      candidate_id,
      appointment_date,
      start_time,
      end_time,
      excludeAppointmentId,
    } = params;

    const toMinutes = (hhmm?: string): number | null => {
      if (!hhmm || !/^\d{1,2}:\d{2}/.test(hhmm)) return null;
      const [h, m] = hhmm.split(':').map(Number);
      return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null;
    };

    const reqStartMin = toMinutes(start_time);
    const reqEndMin = toMinutes(end_time) ?? (reqStartMin !== null ? reqStartMin + 60 : null);

    // 1. Holiday check
    if (this.isHoliday(appointment_date)) {
      const holiday = this.getHolidays().find((h) => h.date === appointment_date);
      return { valid: false, reason: `Booking blocked: ${appointment_date} is a holiday (${holiday?.description || 'Holiday'})` };
    }

    // 2. Instructor leave check
    const leaves = this.getInstructorLeaves(instructor_id);
    const onLeave = leaves.some((l) => appointment_date >= l.from_date && appointment_date <= l.to_date);
    if (onLeave) {
      const inst = this.getInstructorById(instructor_id);
      return { valid: false, reason: `Booking blocked: Instructor ${inst?.name || ''} is on leave on ${appointment_date}` };
    }

    // 3. Vehicle service status check
    const vehicle = this.getVehicleById(vehicle_id);
    if (vehicle && (vehicle.status === 'service' || vehicle.status === 'not_available')) {
      return { valid: false, reason: `Booking blocked: Vehicle ${vehicle.registration_number} is currently under service / unavailable` };
    }

    // 4. Overlap checks against existing booked/completed/absent appointments
    const allApps = this.getAppointments();
    const blockingStatuses = ['booked', 'completed', 'absent'];

    for (const app of allApps) {
      if (excludeAppointmentId && app.id === excludeAppointmentId) continue;
      if (!blockingStatuses.includes(app.status)) continue;
      if (app.appointment_date !== appointment_date) continue;

      const appStartMin = toMinutes(app.start_time);
      const appEndMin = toMinutes(app.end_time) ?? (appStartMin !== null ? appStartMin + 60 : null);
      const overlaps =
        reqStartMin !== null &&
        reqEndMin !== null &&
        appStartMin !== null &&
        appEndMin !== null
          ? reqStartMin < appEndMin && appStartMin < reqEndMin
          : app.start_time === start_time;

      if (!overlaps) continue;

      if (app.instructor_id === instructor_id) {
        const inst = this.getInstructorById(instructor_id);
        return {
          valid: false,
          reason: `Double-booking conflict: Instructor ${inst?.name || 'Selected instructor'} already has an appointment (${app.start_time}-${app.end_time || '?'}) overlapping ${start_time} on ${appointment_date}`,
        };
      }

      if (app.vehicle_id === vehicle_id) {
        return {
          valid: false,
          reason: `Double-booking conflict: Vehicle ${vehicle?.registration_number || 'Selected vehicle'} is already booked (${app.start_time}-${app.end_time || '?'}) overlapping ${start_time} on ${appointment_date}`,
        };
      }

      if (app.candidate_id === candidate_id) {
        const cand = this.getCandidateById(candidate_id);
        return {
          valid: false,
          reason: `Double-booking conflict: Candidate ${cand?.full_name || 'Candidate'} already has a scheduled class (${app.start_time}-${app.end_time || '?'}) overlapping ${start_time} on ${appointment_date}`,
        };
      }
    }

    return { valid: true };
  }

  createAppointment(
    data: Omit<Appointment, 'id' | 'deleted_at' | 'created_at' | 'updated_at'>,
    role: UserRole = 'admin'
  ): Appointment {
    const validation = this.validateBookingSlot({
      instructor_id: data.instructor_id,
      vehicle_id: data.vehicle_id,
      candidate_id: data.candidate_id,
      appointment_date: data.appointment_date,
      start_time: data.start_time,
      end_time: data.end_time,
    });

    if (!validation.valid) {
      throw new Error(validation.reason);
    }

    const newApp: Appointment = {
      ...data,
      id: generateUUID(),
      created_by: this.activeUserId || undefined,
      deleted_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const apps = this.getAppointments({ includeDeleted: true });
    apps.push(newApp);
    this.set(STORAGE_KEYS.APPOINTMENTS, apps);

    const cand = this.getCandidateById(data.candidate_id);
    this.logActivity(
      'INSERT',
      'appointments',
      newApp.id,
      `Booked appointment for ${cand?.full_name} on ${data.appointment_date} at ${data.start_time}`,
      undefined,
      newApp,
      role
    );
    this.syncToCloud('appointments', 'insert', newApp);

    return newApp;
  }

  updateAppointmentStatus(
    id: string,
    status: 'booked' | 'completed' | 'absent' | 'cancelled' | 'rescheduled',
    remarks?: string,
    role: UserRole = 'admin'
  ): Appointment {
    const apps = this.getAppointments({ includeDeleted: true });
    const idx = apps.findIndex((a) => a.id === id);
    if (idx === -1) throw new Error('Appointment not found');

    const old = apps[idx];
    const updated: Appointment = {
      ...old,
      status,
      remarks: remarks !== undefined ? remarks : old.remarks,
      updated_at: new Date().toISOString(),
    };

    apps[idx] = updated;
    this.set(STORAGE_KEYS.APPOINTMENTS, apps);

    this.logActivity('UPDATE', 'appointments', id, `Updated appointment status to ${status}`, old, updated, role);
    this.syncToCloud('appointments', 'update', updated, id);
    return updated;
  }

  deleteAppointment(id: string, role: UserRole = 'admin'): void {
    const apps = this.getAppointments({ includeDeleted: true });
    const idx = apps.findIndex((a) => a.id === id);
    if (idx === -1) return;
    const old = apps[idx];
    apps.splice(idx, 1);
    this.set(STORAGE_KEYS.APPOINTMENTS, apps);
    this.logActivity('DELETE', 'appointments', id, `Deleted appointment on ${old.appointment_date} at ${old.start_time}`, old, undefined, role);
    this.syncToCloud('appointments', 'delete', undefined, id);
  }

  rescheduleAppointment(
    appointmentId: string,
    newDate: string,
    newStartTime: string,
    newEndTime: string,
    reason?: string,
    role: UserRole = 'admin'
  ): Appointment {
    const apps = this.getAppointments({ includeDeleted: true });
    const original = apps.find((a) => a.id === appointmentId);
    if (!original) throw new Error('Original appointment not found');

    // Validate new slot
    const validation = this.validateBookingSlot({
      instructor_id: original.instructor_id,
      vehicle_id: original.vehicle_id,
      candidate_id: original.candidate_id,
      appointment_date: newDate,
      start_time: newStartTime,
      end_time: newEndTime,
      excludeAppointmentId: original.id,
    });

    if (!validation.valid) {
      throw new Error(validation.reason);
    }

    // Mark original as rescheduled
    original.status = 'rescheduled';
    original.remarks = reason ? `Rescheduled: ${reason}` : 'Rescheduled';
    original.updated_at = new Date().toISOString();

    // Create new appointment linking back
    const newApp: Appointment = {
      id: generateUUID(),
      enrollment_id: original.enrollment_id,
      candidate_id: original.candidate_id,
      instructor_id: original.instructor_id,
      vehicle_id: original.vehicle_id,
      appointment_date: newDate,
      start_time: newStartTime,
      end_time: newEndTime,
      status: 'booked',
      remarks: reason ? `Rescheduled from ${original.appointment_date}: ${reason}` : `Rescheduled from ${original.appointment_date}`,
      rescheduled_from_id: original.id,
      created_by: role === 'admin' ? 'Admin' : 'Staff',
      deleted_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    apps.push(newApp);
    this.set(STORAGE_KEYS.APPOINTMENTS, apps);

    this.logActivity('UPDATE', 'appointments', original.id, `Rescheduled appointment to ${newDate} at ${newStartTime}`, original, newApp, role);
    this.syncToCloud('appointments', 'update', { status: 'rescheduled', remarks: original.remarks, updated_at: original.updated_at }, original.id);
    this.syncToCloud('appointments', 'insert', newApp);
    return newApp;
  }

  /**
   * "One-Time Schedule Change" offer benefit:
   * - Requires at least 24 hours' notice prior to the original appointment start.
   * - Checks instructor and vehicle availability at the target slot.
   * - Updates the EXISTING appointment and records when the benefit was used on the enrollment.
   */
  useOneTimeScheduleChange(
    appointmentId: string,
    newDate: string,
    newStartTime: string,
    newEndTime: string,
    reason?: string,
    role: UserRole = 'admin',
    referenceNowIso?: string
  ): Appointment {
    const apps = this.getAppointments({ includeDeleted: true });
    const idx = apps.findIndex((a) => a.id === appointmentId);
    if (idx === -1) throw new Error('Appointment not found');

    const appointment = apps[idx];
    if (appointment.status !== 'booked') {
      throw new Error('Only booked appointments can be moved using the One-Time Schedule Change benefit.');
    }

    const enrollments = this.get<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, []);
    const enrIdx = enrollments.findIndex((e) => e.id === appointment.enrollment_id);
    const enrollment = enrIdx !== -1 ? enrollments[enrIdx] : undefined;

    if (!enrollment || (!enrollment.schedule_change_allowed && enrollment.offer_benefit_type !== 'schedule_change')) {
      throw new Error('This enrolment does not include the One-Time Schedule Change offer benefit.');
    }
    if (enrollment.schedule_change_used) {
      throw new Error(
        `One-Time Schedule Change benefit was already used on ${enrollment.schedule_change_used_at ? enrollment.schedule_change_used_at.split('T')[0] : 'a previous lesson'}.`
      );
    }

    const scheduledMs = new Date(`${appointment.appointment_date}T${appointment.start_time}:00`).getTime();
    const nowMs = referenceNowIso ? new Date(referenceNowIso).getTime() : Date.now();
    const noticeHours = (scheduledMs - nowMs) / (1000 * 60 * 60);
    if (noticeHours < 24) {
      throw new Error(
        `At least 24 hours' notice is required for One-Time Schedule Change (current notice: ${Math.max(0, Math.round(noticeHours * 10) / 10)} hrs).`
      );
    }

    const validation = this.validateBookingSlot({
      instructor_id: appointment.instructor_id,
      vehicle_id: appointment.vehicle_id,
      candidate_id: appointment.candidate_id,
      appointment_date: newDate,
      start_time: newStartTime,
      end_time: newEndTime,
      excludeAppointmentId: appointment.id,
    });
    if (!validation.valid) {
      throw new Error(validation.reason);
    }

    const nowIso = referenceNowIso || new Date().toISOString();
    const oldAppointment = { ...appointment };
    const prevSummary = `${appointment.appointment_date} ${appointment.start_time}`;

    const updatedApp: Appointment = {
      ...appointment,
      appointment_date: newDate,
      start_time: newStartTime,
      end_time: newEndTime,
      schedule_change_benefit_used: true,
      schedule_change_notice_hours: Math.round(noticeHours * 10) / 10,
      remarks: [
        appointment.remarks,
        `One-Time Schedule Change used (moved from ${prevSummary}${reason ? `: ${reason}` : ''})`,
      ]
        .filter(Boolean)
        .join(' | '),
      updated_at: nowIso,
    };

    apps[idx] = updatedApp;
    this.set(STORAGE_KEYS.APPOINTMENTS, apps);

    const oldEnrollment = { ...enrollment };
    const updatedEnrollment: Enrollment = {
      ...enrollment,
      schedule_change_used: true,
      schedule_change_used_at: nowIso,
      schedule_change_appointment_id: updatedApp.id,
      updated_at: nowIso,
    };
    enrollments[enrIdx] = updatedEnrollment;
    this.set(STORAGE_KEYS.ENROLLMENTS, enrollments);

    this.logActivity(
      'UPDATE',
      'appointments',
      updatedApp.id,
      `Used One-Time Schedule Change offer: moved ${prevSummary} -> ${newDate} ${newStartTime}`,
      oldAppointment,
      updatedApp,
      role
    );
    this.logActivity(
      'UPDATE',
      'enrollments',
      updatedEnrollment.id,
      `Recorded One-Time Schedule Change usage on ${nowIso.split('T')[0]}`,
      oldEnrollment,
      updatedEnrollment,
      role
    );

    this.syncToCloud('appointments', 'update', updatedApp, updatedApp.id);
    this.syncToCloud('enrollments', 'update', updatedEnrollment, updatedEnrollment.id);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }

    return updatedApp;
  }

  /**
   * "Practise Your Everyday Route" offer benefit:
   * Records the familiar local route request and instructor approval against the appointment
   * while keeping lesson duration and package class count strictly unchanged.
   */
  updateAppointmentCustomRoute(
    appointmentId: string,
    params: {
      routeRequested: string;
      approvalStatus: 'pending' | 'approved' | 'declined';
      approvedBy?: string;
    },
    role: UserRole = 'admin'
  ): Appointment {
    const apps = this.getAppointments({ includeDeleted: true });
    const idx = apps.findIndex((a) => a.id === appointmentId);
    if (idx === -1) throw new Error('Appointment not found');

    const old = apps[idx];
    const now = new Date().toISOString();
    const updated: Appointment = {
      ...old,
      custom_route_requested: params.routeRequested.trim() || null,
      custom_route_approval_status: params.approvalStatus,
      custom_route_approved_by:
        params.approvalStatus === 'approved' || params.approvalStatus === 'declined'
          ? (params.approvedBy || this.getInstructorById(old.instructor_id)?.name || (role === 'admin' ? 'Admin' : 'Staff'))
          : null,
      custom_route_approved_at:
        params.approvalStatus === 'approved' || params.approvalStatus === 'declined' ? now : null,
      updated_at: now,
    };

    apps[idx] = updated;
    this.set(STORAGE_KEYS.APPOINTMENTS, apps);

    this.logActivity(
      'UPDATE',
      'appointments',
      appointmentId,
      `Updated everyday route request ("${updated.custom_route_requested || '-'}") — ${params.approvalStatus.toUpperCase()}`,
      old,
      updated,
      role
    );
    this.syncToCloud('appointments', 'update', updated, appointmentId);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('drivedesk_sync_complete'));
    }

    return updated;
  }

  cancelAppointment(
    appointmentId: string,
    reason: string,
    role: UserRole = 'admin'
  ): Appointment {
    return this.updateAppointmentStatus(appointmentId, 'cancelled', `Cancelled: ${reason}`, role);
  }

  reassignAppointment(
    appointmentId: string,
    newInstructorId: string,
    newVehicleId: string,
    role: UserRole = 'admin'
  ): Appointment {
    const apps = this.getAppointments({ includeDeleted: true });
    const idx = apps.findIndex((a) => a.id === appointmentId);
    if (idx === -1) throw new Error('Appointment not found');

    const app = apps[idx];

    // Validate new instructor and vehicle
    const validation = this.validateBookingSlot({
      instructor_id: newInstructorId,
      vehicle_id: newVehicleId,
      candidate_id: app.candidate_id,
      appointment_date: app.appointment_date,
      start_time: app.start_time,
      end_time: app.end_time,
      excludeAppointmentId: app.id,
    });

    if (!validation.valid) {
      throw new Error(validation.reason);
    }

    const old = { ...app };
    app.instructor_id = newInstructorId;
    app.vehicle_id = newVehicleId;
    app.updated_at = new Date().toISOString();

    apps[idx] = app;
    this.set(STORAGE_KEYS.APPOINTMENTS, apps);

    const inst = this.getInstructorById(newInstructorId);
    const veh = this.getVehicleById(newVehicleId);
    this.logActivity(
      'UPDATE',
      'appointments',
      app.id,
      `Reassigned appointment to ${inst?.name || 'Instructor'} (${veh?.registration_number || 'Vehicle'})`,
      old,
      app,
      role
    );
    this.syncToCloud('appointments', 'update', { instructor_id: newInstructorId, vehicle_id: newVehicleId, updated_at: app.updated_at }, app.id);
    return app;
  }

  bulkReassign(
    params: {
      affectedInstructorId?: string;
      affectedVehicleId?: string;
      fromDate?: string;
      toDate?: string;
      newInstructorId?: string;
      newVehicleId?: string;
    },
    role: UserRole = 'admin'
  ): { reassignedCount: number; conflicts: string[] } {
    const apps = this.getAppointments({ includeDeleted: false });
    const matching = apps.filter((a) => {
      if (a.status !== 'booked') return false;
      if (params.affectedInstructorId && a.instructor_id !== params.affectedInstructorId) return false;
      if (params.affectedVehicleId && a.vehicle_id !== params.affectedVehicleId) return false;
      if (params.fromDate && a.appointment_date < params.fromDate) return false;
      if (params.toDate && a.appointment_date > params.toDate) return false;
      return true;
    });

    let reassignedCount = 0;
    const conflicts: string[] = [];

    matching.forEach((a) => {
      const targetInstructorId = params.newInstructorId || a.instructor_id;
      const targetVehicleId = params.newVehicleId || a.vehicle_id;

      const validation = this.validateBookingSlot({
        instructor_id: targetInstructorId,
        vehicle_id: targetVehicleId,
        candidate_id: a.candidate_id,
        appointment_date: a.appointment_date,
        start_time: a.start_time,
        end_time: a.end_time,
        excludeAppointmentId: a.id,
      });

      if (validation.valid) {
        a.instructor_id = targetInstructorId;
        a.vehicle_id = targetVehicleId;
        a.updated_at = new Date().toISOString();
        reassignedCount++;
      } else {
        const cand = this.getCandidateById(a.candidate_id);
        conflicts.push(`${cand?.full_name || 'Candidate'} on ${a.appointment_date} at ${a.start_time}: ${validation.reason}`);
      }
    });

    this.set(STORAGE_KEYS.APPOINTMENTS, apps);
    this.logActivity('UPDATE', 'appointments', 'bulk', `Bulk reassigned ${reassignedCount} appointments (${conflicts.length} conflicts)`, undefined, undefined, role);

    return { reassignedCount, conflicts };
  }

  bookMultipleClasses(
    params: {
      candidate_id: string;
      enrollment_id: string;
      instructor_id: string;
      vehicle_id: string;
      start_date: string;
      num_classes: number;
      start_time: string;
      end_time: string;
      selected_weekdays?: number[]; // 0=Sunday, 1=Monday...
      admin_override?: boolean;
    },
    role: UserRole = 'admin'
  ): { booked: Appointment[]; skipped: { date: string; reason: string }[] } {
    const booked: Appointment[] = [];
    const skipped: { date: string; reason: string }[] = [];

    // Check remaining classes
    const stats = this.calculateEnrollmentStats(params.enrollment_id);
    if (stats && stats.classes_remaining < params.num_classes && !params.admin_override) {
      throw new Error(
        `Candidate only has ${stats.classes_remaining} remaining classes in active package. (Admin override required to exceed)`
      );
    }

    let dayOffset = 0;
    let attempts = 0;
    const maxDaysToScan = 60; // scan up to 60 days to fill the requested classes

    while (booked.length < params.num_classes && attempts < maxDaysToScan) {
      attempts++;
      const dateStr = addDaysYMD(params.start_date, dayOffset);
      const [y, m, d] = dateStr.split('-').map(Number);
      const dayOfWeek = new Date(Date.UTC(y, m - 1, d)).getUTCDay();

      // Check if day is selected (if weekday filter given)
      if (params.selected_weekdays && params.selected_weekdays.length > 0) {
        if (!params.selected_weekdays.includes(dayOfWeek)) {
          dayOffset += 1;
          continue;
        }
      }

      // Validate slot
      const validation = this.validateBookingSlot({
        instructor_id: params.instructor_id,
        vehicle_id: params.vehicle_id,
        candidate_id: params.candidate_id,
        appointment_date: dateStr,
        start_time: params.start_time,
        end_time: params.end_time,
      });

      if (validation.valid) {
        const app = this.createAppointment(
          {
            enrollment_id: params.enrollment_id,
            candidate_id: params.candidate_id,
            instructor_id: params.instructor_id,
            vehicle_id: params.vehicle_id,
            appointment_date: dateStr,
            start_time: params.start_time,
            end_time: params.end_time,
            status: 'booked',
            remarks: `Recurring booking (${booked.length + 1} of ${params.num_classes})`,
            rescheduled_from_id: null,
            created_by: role === 'admin' ? 'Admin' : 'Staff',
          },
          role
        );
        booked.push(app);
      } else {
        skipped.push({ date: dateStr, reason: validation.reason || 'Slot occupied' });
      }

      dayOffset += 1;
    }

    return { booked, skipped };
  }

  // --- PENDING BALANCE TABLE HELPER ---
  getPendingBalanceSummaryList() {
    const candidates = this.getCandidates();
    const payments = this.getPayments();
    const appointments = this.getAppointments();
    const today = getTodayIST();

    const result = candidates
      .map((c) => {
        const enrollments = this.getEnrollments(c.id);
        const activeEnr = enrollments.find((e) => e.status === 'active') || enrollments[0];
        if (!activeEnr) return null;

        const stats = this.calculateEnrollmentStats(activeEnr.id);
        const balance = stats?.balance || 0;
        if (balance <= 0) return null;

        // Last payment
        const cPayments = payments.filter((p) => p.candidate_id === c.id && !p.is_reversal);
        cPayments.sort((a, b) => b.payment_date.localeCompare(a.payment_date));
        const lastPayment = cPayments[0];

        // Next class
        const futureApps = appointments.filter(
          (a) => a.candidate_id === c.id && a.appointment_date >= today && a.status === 'booked'
        );
        futureApps.sort((a, b) => a.appointment_date.localeCompare(b.appointment_date));
        const nextClass = futureApps[0];

        // Days since joining
        const joinDate = new Date(c.joining_date);
        const now = new Date();
        const diffDays = Math.max(0, Math.floor((now.getTime() - joinDate.getTime()) / (1000 * 3600 * 24)));

        return {
          candidate: c,
          activeEnrollment: activeEnr,
          total_fee: activeEnr.total_fee,
          amount_paid: stats?.amount_paid || 0,
          balance,
          last_payment_date: lastPayment?.payment_date,
          last_payment_amount: lastPayment?.amount,
          next_class_date: nextClass?.appointment_date,
          next_class_time: nextClass?.start_time,
          days_since_joining: diffDays,
        };
      })
      .filter(Boolean) as {
      candidate: Candidate;
      activeEnrollment: Enrollment;
      total_fee: number;
      amount_paid: number;
      balance: number;
      last_payment_date?: string;
      last_payment_amount?: number;
      next_class_date?: string;
      next_class_time?: string;
      days_since_joining: number;
    }[];

    result.sort((a, b) => b.balance - a.balance);
    return result;
  }

  // --- MONTHLY FINANCIAL SUMMARY (LAST 6 MONTHS) ---
  getMonthlyFinancialHistory() {
    const payments = this.getPayments();
    const expenses = this.getExpenses();

    const months: { monthKey: string; label: string; income: number; expense: number; net: number }[] = [];
    const date = new Date();

    for (let i = 5; i >= 0; i--) {
      const d = new Date(date.getFullYear(), date.getMonth() - i, 1);
      const year = d.getFullYear();
      const monthNum = String(d.getMonth() + 1).padStart(2, '0');
      const monthKey = `${year}-${monthNum}`;
      const monthLabel = d.toLocaleString('en-US', { month: 'short' });

      // Income in this month
      const monthPayments = payments.filter((p) => p.payment_date.startsWith(monthKey));
      const income = monthPayments.reduce((sum, p) => (p.is_reversal ? sum - p.amount : sum + p.amount), 0);

      // Expense in this month
      const monthExpenses = expenses.filter((e) => e.expense_date.startsWith(monthKey));
      const expense = monthExpenses.reduce((sum, e) => sum + e.amount, 0);

      months.push({
        monthKey,
        label: monthLabel,
        income,
        expense,
        net: income - expense,
      });
    }

    return months;
  }

  // --- RTO TRACKING ---
  getRTORecords(): RTOTrainingRecord[] {
    return this.get<RTOTrainingRecord[]>(STORAGE_KEYS.RTO, []);
  }

  getRTORecordsByCandidateId(candidateId: string): RTOTrainingRecord[] {
    const enrollments = this.getEnrollments().filter((e) => e.candidate_id === candidateId);
    const enrollmentIds = new Set(enrollments.map((e) => e.id));
    return this.getRTORecords().filter(
      (r) => r.candidate_id === candidateId || (r.enrollment_id && enrollmentIds.has(r.enrollment_id))
    );
  }

  getRTORecordByCandidateId(candidateId: string): RTOTrainingRecord | undefined {
    return this.getRTORecordsByCandidateId(candidateId)[0];
  }

  createRTORecord(
    data: Omit<RTOTrainingRecord, 'id' | 'created_at' | 'updated_at'>,
    role: UserRole = 'admin'
  ): RTOTrainingRecord {
    const list = this.getRTORecords();
    const newRecord: RTOTrainingRecord = {
      ...data,
      id: generateUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    list.unshift(newRecord);
    this.set(STORAGE_KEYS.RTO, list);
    this.logActivity('INSERT', 'rto_tracking', newRecord.id, `Created driving test entry for candidate`, undefined, newRecord, role);
    this.syncToCloud('rto_tracking', 'insert', newRecord);
    return newRecord;
  }

  deleteRTORecord(id: string, role: UserRole = 'admin'): void {
    const list = this.getRTORecords();
    const idx = list.findIndex((r) => r.id === id);
    if (idx === -1) return;
    const old = list[idx];
    list.splice(idx, 1);
    this.set(STORAGE_KEYS.RTO, list);
    this.logActivity('DELETE', 'rto_tracking', id, `Deleted driving test entry`, old, undefined, role);
    this.syncToCloud('rto_tracking', 'delete', undefined, id);
  }

  // --- EXPENSES ---
  getExpenses(): Expense[] {
    return this.get<Expense[]>(STORAGE_KEYS.EXPENSES, []);
  }

  addExpense(data: Omit<Expense, 'id' | 'created_at'>, role: UserRole = 'admin'): Expense {
    const list = this.getExpenses();
    const newExpense: Expense = {
      ...data,
      vehicle_id: data.vehicle_id || null,
      instructor_id: data.instructor_id || null,
      id: generateUUID(),
      created_at: new Date().toISOString(),
    };
    list.unshift(newExpense);
    this.set(STORAGE_KEYS.EXPENSES, list);
    this.logActivity('INSERT', 'expenses', newExpense.id, `Recorded expense ₹${data.amount} for ${data.category}`, undefined, newExpense, role);
    this.syncToCloud('expenses', 'insert', newExpense);
    return newExpense;
  }

  updateExpense(id: string, updates: Partial<Expense>, role: UserRole = 'admin'): Expense {
    const list = this.getExpenses();
    const idx = list.findIndex((e) => e.id === id);
    if (idx === -1) throw new Error('Expense not found');
    const old = list[idx];
    const updated: Expense = { ...old, ...updates };
    list[idx] = updated;
    this.set(STORAGE_KEYS.EXPENSES, list);
    this.logActivity('UPDATE', 'expenses', id, `Updated expense details for ${updated.category}`, old, updated, role);
    this.syncToCloud('expenses', 'update', updated, id);
    return updated;
  }

  deleteExpense(id: string, role: UserRole = 'admin'): void {
    const list = this.getExpenses();
    const idx = list.findIndex((e) => e.id === id);
    if (idx === -1) throw new Error('Expense not found');
    const old = list[idx];
    list.splice(idx, 1);
    this.set(STORAGE_KEYS.EXPENSES, list);
    this.logActivity('DELETE', 'expenses', id, `Deleted expense of ₹${old.amount} (${old.category})`, old, undefined, role);
    this.syncToCloud('expenses', 'delete', undefined, id);
  }

  // --- NOTES ---
  getCandidateNotes(candidateId?: string): CandidateNote[] {
    const list = this.get<CandidateNote[]>(STORAGE_KEYS.NOTES, []);
    return candidateId ? list.filter((n) => n.candidate_id === candidateId) : list;
  }

  addCandidateNote(data: Omit<CandidateNote, 'id' | 'created_at'>, _role: UserRole = 'admin'): CandidateNote {
    const list = this.getCandidateNotes();
    const newNote: CandidateNote = {
      ...data,
      id: generateUUID(),
      created_at: new Date().toISOString(),
    };
    list.unshift(newNote);
    this.set(STORAGE_KEYS.NOTES, list);
    this.syncToCloud('candidate_notes', 'insert', newNote);
    return newNote;
  }

  toggleNoteDone(noteId: string, _role: UserRole = 'admin'): CandidateNote | undefined {
    const list = this.getCandidateNotes();
    const note = list.find((n) => n.id === noteId);
    if (!note) return undefined;
    note.is_done = !note.is_done;
    this.set(STORAGE_KEYS.NOTES, list);
    this.syncToCloud('candidate_notes', 'update', { is_done: note.is_done }, noteId);
    return note;
  }

  createInstructor(
    data: Omit<Instructor, 'id' | 'created_at' | 'updated_at'>,
    role: UserRole = 'admin'
  ): Instructor {
    const list = this.getInstructors();
    const newInst: Instructor = {
      ...data,
      id: generateUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const deletedIds = this.getDeletedInstructorIds();
    if (deletedIds.includes(newInst.id)) {
      this.set(STORAGE_KEYS.DELETED_INSTRUCTORS, deletedIds.filter((id) => id !== newInst.id));
    }
    list.push(newInst);
    this.set(STORAGE_KEYS.INSTRUCTORS, list);
    this.logActivity('INSERT', 'instructors', newInst.id, `Created instructor ${newInst.name}`, undefined, newInst, role);
    this.syncToCloud('instructors', 'insert', newInst);
    return newInst;
  }

  getInstructorStats(instructorId: string, monthKey?: string) {
    const appointments = this.getAppointments();
    const today = getTodayIST();

    const instApps = appointments.filter((a) => a.instructor_id === instructorId && !a.deleted_at);
    const todayCount = instApps.filter((a) => a.appointment_date === today).length;

    // Filter by month for completed classes
    const completedApps = instApps.filter((a) => {
      if (a.status !== 'completed') return false;
      if (monthKey && !a.appointment_date.startsWith(monthKey)) return false;
      return true;
    });

    // Unique active candidates instructed
    const activeCandidatesIds = new Set(instApps.filter((a) => a.status === 'booked' || a.status === 'completed').map((a) => a.candidate_id));

    return {
      todayClassesCount: todayCount,
      completedClassesCount: completedApps.length,
      activeCandidatesCount: activeCandidatesIds.size,
      totalClasses: instApps.length,
      appointments: instApps,
    };
  }

  getVehicleExpenses(vehicleId: string): { expenses: Expense[]; totalCost: number } {
    const allExpenses = this.getExpenses();
    const vehicleExpenses = allExpenses.filter((e) => e.vehicle_id === vehicleId);
    const totalCost = vehicleExpenses.reduce((sum, e) => sum + e.amount, 0);
    return { expenses: vehicleExpenses, totalCost };
  }

  updateRTORecord(id: string, updates: Partial<RTOTrainingRecord>, role: UserRole = 'admin'): RTOTrainingRecord {
    const list = this.getRTORecords();
    const idx = list.findIndex((r) => r.id === id);
    if (idx === -1) throw new Error('RTO Record not found');

    const old = list[idx];
    const updated: RTOTrainingRecord = { ...old, ...updates, updated_at: new Date().toISOString() };
    list[idx] = updated;
    this.set(STORAGE_KEYS.RTO, list);
    this.logActivity('UPDATE', 'rto_tracking', id, `Updated RTO tracking details for candidate`, old, updated, role);
    this.syncToCloud('rto_tracking', 'update', updated, id);
    return updated;
  }

  updateRTOStage(
    rtoId: string,
    newStage: 'll_pending' | 'll_completed' | 'training_ongoing' | 'test_booked' | 'test_completed' | 'licence_received',
    notes?: string,
    role: UserRole = 'admin'
  ): RTOTrainingRecord {
    const list = this.getRTORecords();
    const idx = list.findIndex((r) => r.id === rtoId);
    if (idx === -1) throw new Error('RTO Record not found');

    const old = list[idx];
    const updated: RTOTrainingRecord = {
      ...old,
      stage: newStage,
      updated_at: new Date().toISOString(),
    };

    list[idx] = updated;
    this.set(STORAGE_KEYS.RTO, list);

    this.logActivity(
      'UPDATE',
      'rto_tracking',
      rtoId,
      `Moved RTO stage to ${newStage.replace('_', ' ').toUpperCase()}${notes ? ` (${notes})` : ''}`,
      old,
      updated,
      role
    );
    this.syncToCloud('rto_tracking', 'update', updated, rtoId);

    return updated;
  }

  recordTestResult(
    rtoId: string,
    testResult: 'pass' | 'fail' | 'pending',
    notes?: string,
    rescheduleDate?: string,
    role: UserRole = 'admin'
  ): RTOTrainingRecord {
    const list = this.getRTORecords();
    const idx = list.findIndex((r) => r.id === rtoId);
    if (idx === -1) throw new Error('RTO Record not found');

    const old = list[idx];
    const updated: RTOTrainingRecord = {
      ...old,
      test_result: testResult,
      remarks: notes ? `${old.remarks ? old.remarks + ' | ' : ''}${notes}` : old.remarks,
      test_date: testResult === 'fail' && rescheduleDate ? rescheduleDate : old.test_date,
      stage: testResult === 'pass' ? 'test_completed' : old.stage,
      updated_at: new Date().toISOString(),
    };

    list[idx] = updated;
    this.set(STORAGE_KEYS.RTO, list);

    this.logActivity(
      'UPDATE',
      'rto_tracking',
      rtoId,
      `Recorded driving test result: ${testResult.toUpperCase()}${rescheduleDate ? ` (Rescheduled to ${rescheduleDate})` : ''}`,
      old,
      updated,
      role
    );
    this.syncToCloud('rto_tracking', 'update', updated, rtoId);

    return updated;
  }

  // =========================================================================
  // CAMPAIGN ATTRIBUTION & CONVERSION SUMMARY (ADMIN REPORTS)
  // =========================================================================

  getCampaignAttributionSummary(range?: { startDate?: string; endDate?: string }): {
    groups: Array<{
      source: string;
      campaign: string;
      uniqueEnquiries: number;
      uniqueTrainingEnquiries: number;
      enquiriesContacted: number;
      trainingAdmissions: number;
      conversionRate: number;
      renewalEnquiries: number;
      directAdmissionsWithoutEnquiry: number;
    }>;
    totals: {
      uniqueEnquiries: number;
      uniqueTrainingEnquiries: number;
      enquiriesContacted: number;
      trainingAdmissions: number;
      conversionRate: number;
      renewalEnquiries: number;
      directAdmissionsWithoutEnquiry: number;
    };
  } {
    const start = range?.startDate || '';
    const end = range?.endDate || '';
    const inRange = (dateLike?: string | null) => {
      const d = (dateLike || '').slice(0, 10);
      if (!d) return !start && !end;
      if (start && d < start) return false;
      if (end && d > end) return false;
      return true;
    };

    const allEnquiries = this.getEnquiries();
    const allEnrollments = this.getEnrollments();
    const allCandidates = this.getCandidates(true);

    const groupsMap = new Map<
      string,
      {
        source: string;
        campaign: string;
        uniqueEnquiries: number;
        uniqueTrainingEnquiries: number;
        enquiriesContacted: number;
        trainingAdmissions: number;
        conversionRate: number;
        renewalEnquiries: number;
        directAdmissionsWithoutEnquiry: number;
      }
    >();

    const ensureGroup = (rawSource?: string | null, rawCampaign?: string | null) => {
      const normalized = normalizeSource(rawSource);
      const source = normalized === 'unknown' ? 'Unknown' : normalized;
      const campaign = rawCampaign && rawCampaign.trim() ? rawCampaign.trim() : '—';
      const key = `${source}::${campaign}`;
      let row = groupsMap.get(key);
      if (!row) {
        row = {
          source,
          campaign,
          uniqueEnquiries: 0,
          uniqueTrainingEnquiries: 0,
          enquiriesContacted: 0,
          trainingAdmissions: 0,
          conversionRate: 0,
          renewalEnquiries: 0,
          directAdmissionsWithoutEnquiry: 0,
        };
        groupsMap.set(key, row);
      }
      return row;
    };

    const seenEnquiryIds = new Set<string>();
    const linkedEnquiryIdsWithAdmissions = new Set<string>();

    for (const enq of allEnquiries) {
      if (!inRange(enq.created_at)) continue;
      if (seenEnquiryIds.has(enq.id)) continue;
      seenEnquiryIds.add(enq.id);

      const row = ensureGroup(enq.source, enq.campaign);
      row.uniqueEnquiries += 1;

      if (enq.contacted_at || enq.status === 'contacted') {
        row.enquiriesContacted += 1;
      }

      if (this.isRenewalEnquiry(enq)) {
        row.renewalEnquiries += 1;
        continue;
      }

      row.uniqueTrainingEnquiries += 1;
      const convertedViaCandidate = allCandidates.some((c) => c.enquiry_id === enq.id);
      const convertedViaEnr = allEnrollments.some((enr) => enr.enquiry_id === enq.id);
      if (enq.status === 'converted' || convertedViaCandidate || convertedViaEnr) {
        row.trainingAdmissions += 1;
        linkedEnquiryIdsWithAdmissions.add(enq.id);
      }
    }

    // Also surface direct portal/walk-in enrollments that did not originate from an enquiry
    for (const enr of allEnrollments) {
      const dateStr = enr.start_date || enr.created_at;
      if (!inRange(dateStr)) continue;
      if (enr.enquiry_id && (seenEnquiryIds.has(enr.enquiry_id) || linkedEnquiryIdsWithAdmissions.has(enr.enquiry_id))) {
        continue;
      }
      const cand = allCandidates.find((c) => c.id === enr.candidate_id);
      const row = ensureGroup(enr.source || cand?.source, enr.campaign || cand?.campaign);
      row.directAdmissionsWithoutEnquiry += 1;
    }

    const groups = Array.from(groupsMap.values())
      .map((g) => ({
        ...g,
        conversionRate:
          g.uniqueTrainingEnquiries > 0
            ? Math.round((g.trainingAdmissions / g.uniqueTrainingEnquiries) * 1000) / 10
            : 0,
      }))
      .sort(
        (a, b) =>
          b.uniqueEnquiries - a.uniqueEnquiries ||
          b.directAdmissionsWithoutEnquiry - a.directAdmissionsWithoutEnquiry ||
          a.source.localeCompare(b.source)
      );

    const totals = groups.reduce(
      (acc, g) => {
        acc.uniqueEnquiries += g.uniqueEnquiries;
        acc.uniqueTrainingEnquiries += g.uniqueTrainingEnquiries;
        acc.enquiriesContacted += g.enquiriesContacted;
        acc.trainingAdmissions += g.trainingAdmissions;
        acc.renewalEnquiries += g.renewalEnquiries;
        acc.directAdmissionsWithoutEnquiry += g.directAdmissionsWithoutEnquiry;
        return acc;
      },
      {
        uniqueEnquiries: 0,
        uniqueTrainingEnquiries: 0,
        enquiriesContacted: 0,
        trainingAdmissions: 0,
        conversionRate: 0,
        renewalEnquiries: 0,
        directAdmissionsWithoutEnquiry: 0,
      }
    );
    totals.conversionRate =
      totals.uniqueTrainingEnquiries > 0
        ? Math.round((totals.trainingAdmissions / totals.uniqueTrainingEnquiries) * 1000) / 10
        : 0;

    return { groups, totals };
  }
}

export const db = new DriveDeskStorage();
