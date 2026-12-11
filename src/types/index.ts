export type UserRole = 'admin' | 'staff';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  schoolAdminId?: string;
  adminEmail?: string;
}

export type CandidateStatus = 'active' | 'completed' | 'hold' | 'cancelled';
export type VehicleType = 'car' | 'bike';
export type PaymentMode = 'cash' | 'upi' | 'card' | 'bank_transfer' | 'online';
export type AppointmentStatus = 'booked' | 'completed' | 'absent' | 'cancelled' | 'rescheduled';
export type InstructorStatus = 'active' | 'on_leave' | 'inactive';
export type VehicleStatus = 'available' | 'service' | 'not_available';
export type RTOStage = 'll_pending' | 'll_completed' | 'training_ongoing' | 'test_booked' | 'test_completed' | 'licence_received';
export type TestResult = 'pass' | 'fail' | 'pending';
export type ExpenseCategory = 'fuel' | 'vehicle_service' | 'repairs' | 'salary' | 'office' | 'rto' | 'miscellaneous';

export interface Package {
  id: string;
  name: string;
  vehicle_type: VehicleType;
  total_classes: number;
  fee: number;
  validity_days: number | null;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Candidate {
  id: string;
  candidate_code: string; // e.g. "DS0001"
  full_name: string;
  mobile: string;
  alt_mobile?: string;
  address?: string;
  date_of_birth?: string;
  joining_date: string;
  ll_number?: string;
  ll_issue_date?: string;
  ll_expiry_date?: string;
  status: CandidateStatus;
  notes_summary?: string;
  source?: AttributionSource | null;
  campaign?: string | null;
  enquiry_id?: string | null;
  deleted_at?: string | null;
  created_at: string;
  updated_at: string;
}

export type OfferBenefitType =
  | 'percentage_discount'
  | 'fixed_discount'
  | 'installment_plan'
  | 'schedule_change'
  | 'route_practice';

export type OfferStatus = 'published' | 'draft';

export interface LandingOfferConfig {
  id: string;
  slug: string;
  title: string;
  badge: string;
  description: string;
  eligibility: string;
  terms: string;
  status: OfferStatus;
  benefit_type: OfferBenefitType;
  discount_percent?: number;
  discount_amount?: number | null;
  applicable_package_ids: string[]; // empty array = all active training packages
  cta_text?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Enrollment {
  id: string;
  candidate_id: string;
  package_id: string;
  package_name?: string;
  vehicle_type?: VehicleType;
  start_date: string;
  total_classes: number;
  total_fee: number;
  discount_amount: number;
  original_fee?: number;
  agreed_fee?: number;
  status: 'active' | 'completed' | 'cancelled' | 'expired';
  expiry_date?: string | null;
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
  schedule_change_used_at?: string | null;
  schedule_change_appointment_id?: string | null;
  everyday_route_allowed?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  enrollment_id: string;
  candidate_id: string;
  amount: number;
  payment_date: string;
  mode: PaymentMode;
  receipt_number: string; // e.g. "R-1001"
  remarks?: string;
  is_reversal: boolean;
  reverses_payment_id?: string | null;
  reversal_reason?: string;
  created_by?: string;
  created_at: string;
}

export interface Instructor {
  id: string;
  name: string;
  mobile: string;
  licence_number: string;
  licence_expiry?: string;
  working_start_time: string; // e.g. "06:00"
  working_end_time: string; // e.g. "20:00"
  assigned_vehicle_id?: string | null;
  status: InstructorStatus;
  joining_date: string;
  created_at: string;
  updated_at: string;
}

export interface InstructorLeave {
  id: string;
  instructor_id: string;
  from_date: string;
  to_date: string;
  reason: string;
  created_at: string;
}

export interface Vehicle {
  id: string;
  registration_number: string;
  type: VehicleType;
  model: string;
  assigned_instructor_id?: string | null;
  insurance_expiry?: string;
  pollution_expiry?: string;
  fitness_expiry?: string;
  last_service_date?: string;
  next_service_date?: string;
  status: VehicleStatus;
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  id: string;
  enrollment_id: string;
  candidate_id: string;
  instructor_id: string;
  vehicle_id: string;
  appointment_date: string; // YYYY-MM-DD
  start_time: string; // "09:00"
  end_time: string; // "09:30"
  status: AppointmentStatus;
  remarks?: string;
  rescheduled_from_id?: string | null;
  schedule_change_benefit_used?: boolean;
  schedule_change_notice_hours?: number | null;
  custom_route_requested?: string | null;
  custom_route_approval_status?: 'pending' | 'approved' | 'declined' | null;
  custom_route_approved_by?: string | null;
  custom_route_approved_at?: string | null;
  created_by?: string;
  deleted_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface RTOTrainingRecord {
  id: string;
  enrollment_id: string;
  candidate_id: string;
  stage: RTOStage;
  test_type?: string;
  rto_office?: string;
  ll_number?: string;
  test_date?: string;
  test_time?: string;
  test_result?: TestResult;
  licence_number?: string;
  licence_received_date?: string;
  remarks?: string;
  created_at: string;
  updated_at: string;
}

export interface RTOStageHistory {
  id: string;
  rto_tracking_id: string;
  stage: RTOStage;
  changed_at: string;
  changed_by?: string;
  notes?: string;
}

export interface Expense {
  id: string;
  expense_date: string;
  category: ExpenseCategory;
  amount: number;
  vehicle_id?: string | null;
  instructor_id?: string | null;
  payment_mode: PaymentMode;
  description: string;
  created_by?: string;
  created_at: string;
}

export interface CandidateNote {
  id: string;
  candidate_id: string;
  note_text: string;
  follow_up_date?: string | null;
  is_done: boolean;
  created_by?: string;
  created_at: string;
}

export interface Holiday {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  created_at: string;
}

export interface SchoolSettings {
  id: number;
  school_name: string;
  address: string;
  phone: string;
  gst_number?: string;
  receipt_footer_text: string;
  slot_length: number; // 30 mins
  cancellation_cutoff_hours: number; // 3 hours
  absent_consumes_class: boolean; // default true
  default_package_validity_days: number | null; // 90
  created_at?: string;
  updated_at?: string;
}

export interface ActivityLogItem {
  id: string;
  user_id?: string;
  user_name?: string;
  user_role?: UserRole;
  table_name: string;
  record_id: string;
  action: 'INSERT' | 'UPDATE' | 'DELETE';
  details?: string;
  old_values?: any;
  new_values?: any;
  created_at: string;
}

// Derived statistics per enrollment / candidate
export interface EnrollmentCalculatedStats {
  enrollment_id: string;
  candidate_id: string;
  package_id: string;
  package_name: string;
  vehicle_type: VehicleType;
  total_classes: number;
  total_fee: number;
  discount_amount: number;
  net_fee: number; // total_fee - discount_amount
  amount_paid: number; // sum of positive payments - reversals
  balance: number; // net_fee - amount_paid
  classes_completed: number;
  classes_absent: number;
  classes_used: number; // completed + (absent if absent_consumes_class)
  classes_remaining: number; // total_classes - classes_used
  is_expired: boolean;
  expiry_date?: string | null;
}

export interface CandidateWithStats extends Candidate {
  active_enrollment?: Enrollment;
  stats?: EnrollmentCalculatedStats;
  total_balance_all_enrollments: number;
  total_classes_completed_all: number;
  assigned_instructor_name?: string;
}

export type EnquiryStatus = 'new' | 'contacted' | 'converted' | 'archived';
export type EnquiryServiceType = 'training' | 'licence_renewal';
export type AttributionSource =
  | 'instagram'
  | 'facebook'
  | 'youtube'
  | 'whatsapp'
  | 'direct'
  | 'phone'
  | 'walk_in'
  | 'unknown'
  | (string & {});

export interface Enquiry {
  id: string;
  full_name: string;
  phone: string;
  course_interest: string;
  service_type?: EnquiryServiceType;
  package_id?: string | null;
  licence_expiry_date?: string | null;
  expiry_unknown?: boolean;
  source?: AttributionSource | null;
  campaign?: string | null;
  offer_id?: string | null;
  offer_slug?: string | null;
  offer_title?: string | null;
  contacted_at?: string | null;
  converted_at?: string | null;
  renewal_case_id?: string | null;
  message?: string;
  status: EnquiryStatus;
  admin_id?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export type RenewalFollowUpStatus =
  | 'pending'
  | 'contacted'
  | 'documents_collected'
  | 'submitted'
  | 'completed';

export interface RenewalHistoryEntry {
  id: string;
  previous_expiry_date?: string | null;
  completed_date: string;
  new_expiry_date: string;
  notes?: string;
  completed_by?: string;
  created_at: string;
}

export interface RenewalCase {
  id: string;
  enquiry_id?: string | null;
  full_name: string;
  phone: string;
  licence_number?: string;
  licence_expiry_date?: string | null;
  expiry_unknown?: boolean;
  follow_up_status: RenewalFollowUpStatus;
  notes?: string;
  reminder_days_before: number;
  last_completed_at?: string | null;
  history: RenewalHistoryEntry[];
  source?: AttributionSource | null;
  campaign?: string | null;
  admin_id?: string;
  created_at: string;
  updated_at: string;
}

export type VideoOrientation = 'portrait' | 'landscape';

export interface SchoolVideoItem {
  id: string;
  order: number;
  title: string;
  duration: string;
  orientation: VideoOrientation;
  status: 'published' | 'draft';
  featuredOnHomepage: boolean;
  videoUrl?: string;
  posterUrl?: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

// --- LANDING PAGE & CMS CONFIGURATION ---
export interface LandingPageSections {
  hero: boolean;
  courses: boolean;
  offers?: boolean;
  renewal?: boolean;
  videoGallery?: boolean;
  whyUs: boolean;
  howItWorks: boolean;
  trafficRules: boolean;
  testimonials: boolean;
  faq: boolean;
  contact: boolean;
}

export interface LandingHeroConfig {
  badge: string;
  headline: string;
  highlightWord: string;
  subheadline: string;
  ctaExploreText: string;
  ctaLoginText: string;
  statExperience: string;
  statStudents: string;
  statPassRate: string;
}

export interface LandingCourseConfig {
  id: string;
  title: string;
  badge: string;
  isPopular?: boolean;
  description: string;
  duration: string;
  sessions: string;
  fee: string;
  features: string[];
  imageUrl: string;
}

export interface LandingTestimonialConfig {
  id: string;
  author: string;
  role: string;
  course: string;
  rating: number;
  date: string;
  comment: string;
}

export interface LandingFAQConfig {
  id: string;
  question: string;
  answer: string;
  category?: string;
}

export interface LandingPageConfig {
  schoolName: string;
  tagline: string;
  phone: string;
  altPhone: string;
  email: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  openingHours: string;
  operatingDays: string;
  whatsappNumber: string;
  logoUrl: string;
  sections: LandingPageSections;
  hero: LandingHeroConfig;
  courses: LandingCourseConfig[];
  offers?: LandingOfferConfig[];
  videos?: SchoolVideoItem[];
  testimonials: LandingTestimonialConfig[];
  faqs: LandingFAQConfig[];
  updated_at?: string;
}

