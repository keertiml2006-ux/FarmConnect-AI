export const navLinks = [
  { name: 'Home', href: '#home' },
  { name: 'About', href: '#about' },
  { name: 'How It Works', href: '#how-it-works' },
  { name: 'Features', href: '#features' },
  { name: 'Benefits', href: '#benefits' },
  { name: 'Contact', href: '#contact' },
];

export const statisticsData = [
  {
    id: 1,
    value: '25,000+',
    label: 'Labour Hours Saved',
    subtext: 'Across seasonal crop cycles',
    badge: 'Demo Figure',
    growth: '+42% YoY'
  },
  {
    id: 2,
    value: '98.4%',
    label: 'Job Match Fulfillment',
    subtext: 'Within 4 hours of job posting',
    badge: 'Demo Figure',
    growth: 'Same-day response'
  },
  {
    id: 3,
    value: '14,200+',
    label: 'Verified Farm Workers',
    subtext: 'Skilled crews & operators',
    badge: 'Demo Figure',
    growth: '100% vetted profiles'
  },
  {
    id: 4,
    value: '$2.4M+',
    label: 'Direct Fair Wages Paid',
    subtext: 'Instant digital escrow settlement',
    badge: 'Demo Figure',
    growth: 'Zero commission delay'
  }
];

export const howItWorksSteps = [
  {
    step: '01',
    title: 'Farmer posts a job',
    description: 'Specify the crop, field acreage, task requirements (e.g. paddy harvesting, drip laying, tractor plowing), required workforce size, and wage offer.',
    details: ['Voice or form job creation in 60s', 'Location-based field geofence', 'Flexible hourly, daily, or piece-rate options'],
    tag: 'Quick Post'
  },
  {
    step: '02',
    title: 'AI identifies job requirements',
    description: 'Our proprietary AgriMatch AI analyzes crop maturity urgency, machinery compatibility, regional soil conditions, and optimal worker skill sets.',
    details: ['Machine learning task decomposition', 'Weather & harvest window analysis', 'Automated equipment compatibility check'],
    tag: 'AgriMatch Engine'
  },
  {
    step: '03',
    title: 'Suitable workers are recommended',
    description: 'The platform shortlists verified individual laborers, specialized harvesting squads, or machinery operators nearby with proven reliability scores.',
    details: ['Proximity-based routing (within 15km)', 'Skill and past employer rating match', 'Real-time crew availability confirmation'],
    tag: 'Smart Recommendation'
  },
  {
    step: '04',
    title: 'Farmer selects and confirms workers',
    description: 'Review worker profiles, badges, and rates. Confirm bookings with one tap, lock funds into secure escrow, and track daily attendance automatically.',
    details: ['Digital job agreement & terms', 'Transparent escrow protection', 'Instant SMS & WhatsApp confirmations'],
    tag: 'Guaranteed Deployment'
  }
];

export const featuresData = [
  {
    id: 'ai-matching',
    iconName: 'Cpu',
    title: 'AI Worker Matching',
    subtitle: 'Precision Task Allocation',
    description: 'Self-learning algorithms match farmers with verified agricultural laborers based on crop type, task complexity, physical readiness, and travel radius.',
    highlights: ['Skill-to-task scoring', 'Multi-lingual voice matching', 'Seasonal demand forecasting'],
    category: 'Core AI'
  },
  {
    id: 'job-posting',
    iconName: 'FileSpreadsheet',
    title: 'Agricultural Job Posting',
    subtitle: 'Simplified Job Creation',
    description: 'Create detailed agricultural job postings in under a minute with pre-built crop templates, voice input, and localized dialect support.',
    highlights: ['Pre-loaded templates for 40+ crops', 'Flexible pricing benchmarks', 'Multi-day seasonal contracts'],
    category: 'Management'
  },
  {
    id: 'group-booking',
    iconName: 'Users',
    title: 'Group Labour Booking',
    subtitle: 'Coordinated Squads',
    description: 'Hire pre-formed, experienced farm labor crews with dedicated team leaders for intensive operations like harvesting, transplanting, and weeding.',
    highlights: ['Single contract for 5-50+ workers', 'Dedicated crew leader point of contact', 'Bulk rate efficiency'],
    category: 'Workforce'
  },
  {
    id: 'equipment-rental',
    iconName: 'Tractor',
    title: 'Equipment Rental',
    subtitle: 'Machinery With Operators',
    description: 'Rent modern tractors, combine harvesters, drone sprayers, and rotavators bundled with certified, skilled operators directly on demand.',
    highlights: ['Operator-inclusive bookings', 'GPS-tracked machinery utilization', 'No heavy capital investment required'],
    category: 'Machinery'
  },
  {
    id: 'attendance-management',
    iconName: 'CalendarCheck',
    title: 'Attendance Management',
    subtitle: 'Geofenced Field Verification',
    description: 'Ensure honest field shifts with GPS geofencing, QR code check-ins, or simple supervisor biometric scans eliminating proxy attendance.',
    highlights: ['Farm border GPS verification', 'Automated overtime & break logs', 'Daily work completion receipts'],
    category: 'Tracking'
  },
  {
    id: 'wage-tracking',
    iconName: 'BadgeDollarSign',
    title: 'Wage Tracking & Settlement',
    subtitle: 'Transparent Escrow Payouts',
    description: 'Eliminate cash disputes with itemized digital ledgers, government-standard wage rate compliance, and same-day direct bank transfers.',
    highlights: ['Secure milestone escrow vault', 'Daily piece-rate calculation', 'Transparent printable audit receipts'],
    category: 'Finance'
  }
];

export const benefitsData = {
  farmers: {
    title: 'Why Modern Farmers Trust FarmConnect AI',
    subtitle: 'Minimize harvest losses, secure timely skilled labor, and manage operations with total clarity.',
    badge: 'For Farmers & Farm Owners',
    points: [
      {
        title: 'Zero Peak-Season Labor Scarcity',
        description: 'Never worry about unharvested crops rotting in fields. Tap into pre-vetted labor pools ready to deploy within hours.',
        icon: 'ShieldCheck'
      },
      {
        title: '15-25% Cost Reduction',
        description: 'Direct task-based matching eliminates predatory middlemen commissions and provides standardized transparent pricing.',
        icon: 'TrendingDown'
      },
      {
        title: 'Skilled Machinery & Drone Access',
        description: 'Rent advanced agricultural machinery with certified drivers on an hourly or acre basis without costly ownership overhead.',
        icon: 'Tractor'
      },
      {
        title: 'Verified Skill Ratings & Attendance',
        description: 'Know exactly who is working on your land. Review verified agricultural performance histories and automated GPS attendance.',
        icon: 'CheckCircle2'
      }
    ]
  },
  workers: {
    title: 'Empowering Agricultural Workers & Operators',
    subtitle: 'Secure steady seasonal work, fair wages, transparent contracts, and dignity in agricultural labor.',
    badge: 'For Workers & Crew Leaders',
    points: [
      {
        title: 'Guaranteed Timely Escrow Payouts',
        description: 'Never chase payments again. Funds are locked into escrow before work begins and transferred directly to your bank account upon completion.',
        icon: 'Wallet'
      },
      {
        title: 'Year-Round Continuous Employment',
        description: 'Connect across neighboring districts and diverse crop harvesting cycles to ensure non-stop work throughout the calendar year.',
        icon: 'CalendarRange'
      },
      {
        title: 'Skill Growth & Operator Certification',
        description: 'Receive digital badges for modern techniques, drone piloting, and machinery operation that command premium wage rates.',
        icon: 'Award'
      },
      {
        title: 'Accident Coverage & Crew Welfare',
        description: 'Access optional micro-insurance policies and safety protections tailored specifically for field labor crews.',
        icon: 'HeartHandshake'
      }
    ]
  }
};

export const testimonialsData = [
  {
    id: 1,
    name: 'Balwinder Singh',
    role: 'Wheat & Mustard Farmer',
    location: 'Punjab, India',
    farmSize: '65 Acres',
    quote: 'During the unseasonal rains last month, I needed 20 harvesters within 24 hours. FarmConnect AI matched me with an experienced crew and a combine harvester in 2 hours. Saved over $8,000 worth of standing crop!',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=200&q=80',
    verifiedType: 'Verified Farm Owner'
  },
  {
    id: 2,
    name: 'Rameshwar Naik',
    role: 'Harvest Crew Leader (18 Workers)',
    location: 'Maharashtra, India',
    farmSize: 'Crew Fleet',
    quote: 'Before FarmConnect AI, our squad waited at village crossroads for days hoping for work. Now, our schedule is booked three weeks ahead with guaranteed escrow payments directly in our bank accounts.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    verifiedType: 'Verified Squad Leader'
  },
  {
    id: 3,
    name: 'Dr. Priya Nambiar',
    role: 'High-Density Apple Orchardist',
    location: 'Himachal Pradesh, India',
    farmSize: '28 Acres',
    quote: 'Pruning and delicate fruit picking require real expertise. The AI matching system shortlisted workers with certified horticulture experience. The attendance geofencing made managing payroll effortless.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    verifiedType: 'Verified Orchardist'
  }
];

export const sampleJobRoles = [
  { label: 'Paddy / Rice Harvesting Crew', icon: 'Wheat', avgWage: '$28/day', duration: 'Seasonal' },
  { label: 'Combine Harvester Operator', icon: 'Tractor', avgWage: '$45/acre', duration: 'On-Demand' },
  { label: 'Precision Drone Sprayer', icon: 'Plane', avgWage: '$35/hr', duration: 'Scheduled' },
  { label: 'Drip Irrigation & Tilling Specialist', icon: 'Wrench', avgWage: '$30/day', duration: 'Contract' },
];

export const contactDetails = {
  address: 'AgriTech Innovation Center, Green Belt Hub, Suite 400',
  phone: '+1 (800) 589-FARM / +91 (80) 4567-8900',
  email: 'support@farmconnectai.com',
  hours: 'Monday – Saturday: 6:00 AM – 8:00 PM (Local Farm Time)',
  emergency: '24/7 Peak Harvest Hotline Available'
};
