import type {
  LandingPageConfig,
  LandingOfferConfig,
  SchoolVideoItem,
} from '../types';

export interface WhyUsItem {
  id: string;
  iconName: 'Award' | 'Clock' | 'ShieldCheck' | 'BarChart3' | 'FileCheck' | 'HeartHandshake';
  title: string;
  description: string;
}

export const DEFAULT_OFFERS: LandingOfferConfig[] = [
  {
    id: 'offer-birthday-month',
    slug: 'birthday-month',
    title: 'Birthday Month Offer',
    badge: '10% Off • Active',
    description: 'Celebrate your birthday month with 10% off the full course fee when you join as a new learner.',
    eligibility: 'New customer enrolling during their birthday month (valid ID / DOB proof confirmed at admission).',
    terms: '10% discount applies once on the full standard package fee. Cannot be combined with another fee discount.',
    status: 'published',
    benefit_type: 'percentage_discount',
    discount_percent: 10,
    discount_amount: null,
    applicable_package_ids: [],
    cta_text: 'Enquire about this offer',
  },
  {
    id: 'offer-friend-family',
    slug: 'friend-family',
    title: 'Join With a Friend or Family Member',
    badge: 'Buddy Savings',
    description: 'Both learners receive a fixed fee discount when enrolling together with a friend or family member.',
    eligibility: 'Two learners enrolling together who link their admissions under this paired offer.',
    terms: 'Fixed discount is applied once to each learner after both paired enrolments are confirmed.',
    status: 'draft',
    benefit_type: 'fixed_discount',
    discount_percent: 0,
    discount_amount: null,
    applicable_package_ids: [],
    cta_text: 'Enquire about this offer',
  },
  {
    id: 'offer-pay-in-two',
    slug: 'pay-in-two',
    title: 'Learn Now, Pay in Two',
    badge: 'Split Payment',
    description: 'Start training immediately by paying 50% at admission and the remaining 50% before the second half of your course.',
    eligibility: 'Available on eligible training packages with total course fee unchanged.',
    terms: 'First 50% payable at admission; second 50% due prior to commencing the second half of scheduled classes.',
    status: 'draft',
    benefit_type: 'installment_plan',
    discount_percent: 0,
    discount_amount: null,
    applicable_package_ids: [],
    cta_text: 'Enquire about this offer',
  },
  {
    id: 'offer-schedule-change',
    slug: 'one-time-schedule-change',
    title: 'One-Time Schedule Change',
    badge: 'Flexible Slot',
    description: 'Move one booked lesson to another available instructor and vehicle slot with at least 24 hours’ notice.',
    eligibility: 'Enrolled learners requesting a one-time slot move at least 24 hours before the lesson.',
    terms: 'Valid for one reschedule per enrolment subject to instructor and vehicle availability with 24h+ notice.',
    status: 'draft',
    benefit_type: 'schedule_change',
    discount_percent: 0,
    discount_amount: null,
    applicable_package_ids: [],
    cta_text: 'Enquire about this offer',
  },
  {
    id: 'offer-everyday-route',
    slug: 'everyday-route',
    title: 'Practise Your Everyday Route',
    badge: 'Local Route',
    description: 'Request practice on your familiar daily commute route during a regular scheduled driving lesson.',
    eligibility: 'Enrolled learners requesting a safe local route approved by their assigned instructor.',
    terms: 'Standard lesson duration and total package class count remain unchanged; subject to instructor approval.',
    status: 'draft',
    benefit_type: 'route_practice',
    discount_percent: 0,
    discount_amount: null,
    applicable_package_ids: [],
    cta_text: 'Enquire about this offer',
  },
];

export interface TrafficSignItem {
  id: string;
  name: string;
  category: 'Mandatory' | 'Cautionary' | 'Informatory';
  description: string;
  shape: 'circle' | 'triangle' | 'octagon' | 'square';
  colorTheme: 'red' | 'amber' | 'blue';
  iconType: 'stop' | 'speed50' | 'pedestrian' | 'giveway' | 'noUturn' | 'parking';
}

export const DEFAULT_VIDEOS: SchoolVideoItem[] = [
  {
    id: 'video-01',
    order: 1,
    title: 'School video 01',
    duration: '0:25',
    orientation: 'portrait',
    status: 'published',
    featuredOnHomepage: true,
    videoUrl: '/videos/school-video-01.mp4?v=2',
    posterUrl: '/videos/school-video-01.jpg?v=2',
    description: 'First moves, steering hold and mirror checks before starting on Ballari roads.',
  },
  {
    id: 'video-02',
    order: 2,
    title: 'School video 02',
    duration: '0:36',
    orientation: 'portrait',
    status: 'published',
    featuredOnHomepage: true,
    videoUrl: '/videos/school-video-02.mp4?v=2',
    posterUrl: '/videos/school-video-02.jpg?v=2',
    description: 'Smooth clutch release and slow-speed traffic control in a dual-control car.',
  },
  {
    id: 'video-03',
    order: 3,
    title: 'School video 03',
    duration: '0:35',
    orientation: 'portrait',
    status: 'published',
    featuredOnHomepage: true,
    videoUrl: '/videos/school-video-03.mp4?v=2',
    posterUrl: '/videos/school-video-03.jpg?v=2',
    description: 'Turning, lane discipline and everyday road confidence.',
  },
  {
    id: 'video-04',
    order: 4,
    title: 'School video 04',
    duration: '0:52',
    orientation: 'portrait',
    status: 'published',
    featuredOnHomepage: false,
    description: 'Parallel and reverse parking step-by-step.',
  },
  {
    id: 'video-05',
    order: 5,
    title: 'School video 05',
    duration: '0:45',
    orientation: 'portrait',
    status: 'published',
    featuredOnHomepage: false,
    description: 'Two-wheeler balance and figure-8 track practice.',
  },
  {
    id: 'video-06',
    order: 6,
    title: 'School video 06',
    duration: '1:10',
    orientation: 'portrait',
    status: 'published',
    featuredOnHomepage: false,
    description: 'Hill start and ramp hold without rollback.',
  },
  {
    id: 'video-07',
    order: 7,
    title: 'School video 07',
    duration: '0:54',
    orientation: 'portrait',
    status: 'published',
    featuredOnHomepage: false,
    description: 'Navigating busy junctions and pedestrian crossings.',
  },
  {
    id: 'video-08',
    order: 8,
    title: 'School video 08',
    duration: '1:05',
    orientation: 'portrait',
    status: 'published',
    featuredOnHomepage: false,
    description: 'Highway merging and overtaking safely.',
  },
  {
    id: 'video-09',
    order: 9,
    title: 'School video 09',
    duration: '0:58',
    orientation: 'portrait',
    status: 'published',
    featuredOnHomepage: false,
    description: 'RTO driving test track walkthrough and tips.',
  },
  {
    id: 'video-10',
    order: 10,
    title: 'School video 10',
    duration: '1:12',
    orientation: 'portrait',
    status: 'draft',
    featuredOnHomepage: false,
    description: 'Night driving visibility and headlight etiquette.',
  },
];

export const DEFAULT_LANDING_CONFIG: LandingPageConfig = {
  schoolName: 'GEM DRIVING SCHOOL',
  tagline: 'Car & two-wheeler training • Licence renewal assistance',
  phone: '9845161574',
  altPhone: '+91 98451 61574',
  email: 'admissions@gymdrivingschool.in',
  addressLine1: 'Ballari Main Training Centre',
  addressLine2: 'Serving Toranagallu, Vaddu & JSW Township',
  city: 'Ballari, Karnataka',
  openingHours: 'Mon - Sat: 6:00 AM – 8:00 PM | Sun: 7:00 AM – 2:00 PM',
  operatingDays: 'Ballari · Toranagallu · Vaddu · JSW Township',
  whatsappNumber: '+919845161574',
  logoUrl: '/images/gem-mark.png',

  sections: {
    hero: true,
    courses: true,
    offers: true,
    renewal: true,
    videoGallery: true,
    whyUs: false,
    howItWorks: true,
    trafficRules: false,
    testimonials: false,
    faq: true,
    contact: true,
  },

  hero: {
    badge: 'LOCAL ROADS. REAL CONFIDENCE.',
    headline: 'Learn to drive',
    highlightWord: 'in Ballari',
    subheadline:
      'Car and two-wheeler training in Ballari, Toranagallu, Vaddu and JSW Township.',
    ctaExploreText: 'Explore courses',
    ctaLoginText: 'Staff Login',
    statExperience: '14+ Years',
    statStudents: '18,500+',
    statPassRate: '99.4%',
  },

  courses: [
    {
      id: 'four-wheeler',
      title: 'Four-Wheeler Comprehensive',
      badge: '01 / CAR TRAINING',
      isPopular: true,
      description: 'Complete practical training in city traffic, highway driving, and parking mastery.',
      duration: '20 Days',
      sessions: '20 classes',
      fee: '₹8,000',
      features: [
        'Modern dual-control hatchbacks & sedans',
        'City traffic & highway confidence',
        'Parallel, reverse & uphill parking drills',
      ],
      imageUrl: '/images/hero-training-car.webp',
    },
    {
      id: 'two-wheeler',
      title: 'Two-Wheeler Training',
      badge: '02 / TWO-WHEELER',
      description: 'Master balance, clutch coordination, road confidence, and track maneuvers.',
      duration: '10 Days',
      sessions: '10 classes',
      fee: '₹4,000',
      features: [
        'Geared & non-geared vehicle options',
        'Figure-8 & balance track practice',
        'Road safety & traffic drills',
      ],
      imageUrl: '/images/hero-training-car.webp',
    },
    {
      id: 'car-licence',
      title: 'Car + Licence Complete Package',
      badge: '03 / CAR + LICENCE',
      description: 'Complete practical driving curriculum bundled with full RTO licensing support.',
      duration: '30 Days',
      sessions: '20 classes',
      fee: '₹12,000',
      features: [
        'Dual-control training fleet',
        'End-to-end RTO documentation & slot booking',
        'Test day vehicle assistance',
      ],
      imageUrl: '/images/hero-training-car.webp',
    },
    {
      id: 'basic-car',
      title: 'Basic Car Training (10 Days Refresher)',
      badge: '04 / REFRESHER',
      description: 'Focused 10-class refresher for licensed drivers building everyday road confidence.',
      duration: '10 Days',
      sessions: '10 classes',
      fee: '₹5,000',
      features: [
        'Traffic & tight parking confidence',
        'Daily commute route practice',
        'Flexible morning & evening slots',
      ],
      imageUrl: '/images/hero-training-car.webp',
    },
  ],

  offers: DEFAULT_OFFERS,
  videos: DEFAULT_VIDEOS,

  testimonials: [
    {
      id: 'test-1',
      author: 'Priya Sharma',
      role: 'Software Engineer',
      course: 'Four-Wheeler Comprehensive',
      rating: 5,
      date: 'October 2026',
      comment:
        'My instructor was calm and methodical. Passed my driving test on my first attempt with complete confidence.',
    },
    {
      id: 'test-2',
      author: 'Rahul Verma',
      role: 'College Student',
      course: 'Two-Wheeler Training',
      rating: 5,
      date: 'September 2026',
      comment:
        'The figure-8 track practice gave me great balance and clutch control. Early morning slots were super convenient.',
    },
    {
      id: 'test-3',
      author: 'Ananya Kulkarni',
      role: 'Banking Professional',
      course: 'Car + Licence Complete Package',
      rating: 5,
      date: 'September 2026',
      comment:
        'The complete documentation assistance saved me countless trips to the RTO office. Patient and courteous instructors.',
    },
    {
      id: 'test-4',
      author: 'Karthik Sundaram',
      role: 'Product Designer',
      course: 'Basic Car Training (10 Days Refresher)',
      rating: 5,
      date: 'August 2026',
      comment:
        'Parking and hill start were my biggest fears. After dedicated drills, I now commute comfortably every day.',
    },
  ],

  faqs: [
    {
      id: 'faq-1',
      question: 'Where can I enquire about training?',
      answer:
        'GEM serves Ballari, Toranagallu, Vaddu and JSW Township. Contact the team to discuss a suitable training location.',
    },
    {
      id: 'faq-2',
      question: 'Do I need to create an account?',
      answer:
        'No. You can compare courses, enquire about training and request licence renewal assistance without logging in.',
    },
    {
      id: 'faq-3',
      question: 'Which package includes car training and a licence?',
      answer:
        'The Car + Licence Complete Package has 20 classes and a total fee of ₹12,000. Ask GEM for the package details.',
    },
  ],
};

export const TRAFFIC_SIGNS_DATA: TrafficSignItem[] = [
  {
    id: 'sign-stop',
    name: 'STOP',
    category: 'Mandatory',
    shape: 'octagon',
    colorTheme: 'red',
    iconType: 'stop',
    description: 'Driver must bring vehicle to a complete halt before stop line and proceed only when clear.',
  },
  {
    id: 'sign-giveway',
    name: 'GIVE WAY',
    category: 'Mandatory',
    shape: 'triangle',
    colorTheme: 'red',
    iconType: 'giveway',
    description: 'Yield right of way to traffic on the main road before entering an intersection.',
  },
  {
    id: 'sign-speed50',
    name: 'SPEED LIMIT (50 KM/H)',
    category: 'Mandatory',
    shape: 'circle',
    colorTheme: 'red',
    iconType: 'speed50',
    description: 'Maximum allowable speed is 50 km/h under normal road conditions.',
  },
  {
    id: 'sign-no-uturn',
    name: 'NO U-TURN',
    category: 'Mandatory',
    shape: 'circle',
    colorTheme: 'red',
    iconType: 'noUturn',
    description: 'U-turns are strictly prohibited at this intersection or median opening.',
  },
  {
    id: 'sign-pedestrian',
    name: 'PEDESTRIAN CROSSING',
    category: 'Cautionary',
    shape: 'triangle',
    colorTheme: 'amber',
    iconType: 'pedestrian',
    description: 'Zebra crossing ahead. Slow down and prepare to give priority to pedestrians.',
  },
  {
    id: 'sign-parking',
    name: 'PARKING AREA',
    category: 'Informatory',
    shape: 'square',
    colorTheme: 'blue',
    iconType: 'parking',
    description: 'Designated authorized parking bay. Park squarely within marked lines.',
  },
];

export const WHY_CHOOSE_US_DATA = [
  {
    id: 'certified',
    iconName: 'Award' as const,
    title: 'Certified & Patient Instructors',
    description: 'Government certified trainers who specialize in nervous beginners with zero shouting or stress.',
  },
  {
    id: 'flexible',
    iconName: 'Clock' as const,
    title: 'Flexible Morning & Evening Slots',
    description: 'Early morning slots (from 6:00 AM) and evening batches tailored for college students and working professionals.',
  },
  {
    id: 'dual-control',
    iconName: 'ShieldCheck' as const,
    title: 'Dual-Control Training Vehicles',
    description: 'Our fleet is fitted with secondary co-driver brakes and clutch for guaranteed safety at all times.',
  },
  {
    id: 'tracking',
    iconName: 'BarChart3' as const,
    title: 'Digital Progress Tracking',
    description: 'Log into your student account anytime to see remaining sessions, scheduled classes, and test readiness.',
  },
  {
    id: 'rto-help',
    iconName: 'FileCheck' as const,
    title: 'Complete RTO Assistance',
    description: 'End-to-end guidance with Learner’s Licence documentation, online slot booking, and driving test day setup.',
  },
  {
    id: 'safety',
    iconName: 'HeartHandshake' as const,
    title: 'Friendly, Safe Learning Space',
    description: 'Structured step-by-step curriculum with special safety orientation for women and first-time drivers.',
  },
];

export const HOW_IT_WORKS_DATA = [
  {
    stepNumber: '01',
    title: 'Enquire & Choose Course',
    shortDesc: 'Fill the quick enquiry form or call us to choose your course and preferred time slot.',
    details: 'Select Two-Wheeler, Four-Wheeler, or Car + Licence based on your learning goals.',
    badge: 'Step 1',
  },
  {
    stepNumber: '02',
    title: 'Get your Customer ID',
    shortDesc: 'Once enrolled, receive your unique student Customer ID via SMS and WhatsApp confirmation.',
    details: 'Your Customer ID is your personal key for class tracking and billing.',
    badge: 'Step 2',
  },
  {
    stepNumber: '03',
    title: 'Log In to Student Portal',
    shortDesc: 'Click "Customer Login" in the header to access your active driving dashboard.',
    details: 'Simple, secure access to your classes, payments, and instructor assignment.',
    badge: 'Step 3',
  },
  {
    stepNumber: '04',
    title: 'Manage Your Lessons & Test',
    shortDesc: 'View your booked slots, track instructor updates, and get notified for RTO test dates.',
    details: 'Complete your classes confidently with transparent attendance and fee receipts.',
    badge: 'Step 4',
  },
];

// Backward compatibility layer
export const LANDING_DATA = {
  schoolInfo: {
    name: DEFAULT_LANDING_CONFIG.schoolName,
    shortName: 'GYM',
    tagline: DEFAULT_LANDING_CONFIG.tagline,
    subheadline: DEFAULT_LANDING_CONFIG.hero.subheadline,
    logoUrl: DEFAULT_LANDING_CONFIG.logoUrl,
    phone: DEFAULT_LANDING_CONFIG.phone,
    altPhone: DEFAULT_LANDING_CONFIG.altPhone,
    email: DEFAULT_LANDING_CONFIG.email,
    addressLine1: DEFAULT_LANDING_CONFIG.addressLine1,
    addressLine2: DEFAULT_LANDING_CONFIG.addressLine2,
    city: DEFAULT_LANDING_CONFIG.city,
    openingHours: DEFAULT_LANDING_CONFIG.openingHours,
    operatingDays: DEFAULT_LANDING_CONFIG.operatingDays,
    whatsappNumber: DEFAULT_LANDING_CONFIG.whatsappNumber,
  },
  courses: DEFAULT_LANDING_CONFIG.courses,
  whyChooseUs: WHY_CHOOSE_US_DATA,
  howItWorks: HOW_IT_WORKS_DATA,
  trafficSigns: TRAFFIC_SIGNS_DATA,
  testimonials: DEFAULT_LANDING_CONFIG.testimonials,
  faqs: DEFAULT_LANDING_CONFIG.faqs,
};
