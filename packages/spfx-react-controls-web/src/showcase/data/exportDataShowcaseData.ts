/* ─── useExportData Showcase — Sample Data ─────────────────────────────────── */

/* ── Types ─────────────────────────────────────────────────────────────────── */

export interface IEmployee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  jobTitle: string;
  salary: number;
  hireDate: string;
  country: string;
  city: string;
  isActive: boolean;
  performanceScore: number;
}

export interface ISalesOrder {
  orderId: string;
  customerId: string;
  customerName: string;
  product: string;
  category: string;
  quantity: number;
  unitPrice: number;
  total: number;
  discount: number;
  orderDate: string;
  shipDate: string;
  status: string;
  region: string;
  salesRep: string;
}

export interface IEventLog {
  eventId: string;
  timestamp: string;
  level: string;
  source: string;
  message: string;
  userId: string;
  ipAddress: string;
  durationMs: number;
  environment: string;
  correlationId: string;
}

/* ── Helpers ────────────────────────────────────────────────────────────────── */

const pad2 = (n: number) => String(n).padStart(2, '0');

const fmtDate = (y: number, m: number, d: number) =>
  `${y}-${pad2(m)}-${pad2(d)}`;

const fmtTs = (y: number, mo: number, d: number, h: number, mi: number, s: number) =>
  `${fmtDate(y, mo, d)}T${pad2(h)}:${pad2(mi)}:${pad2(s)}Z`;

const uuid = (seed: number) => {
  const hex = (n: number, len: number) => n.toString(16).padStart(len, '0');
  const a = seed * 1_000_003;
  const b = seed * 999_983;
  const c = seed * 1_000_033;
  return `${hex(a & 0xffff_ffff, 8)}-${hex(b & 0xffff, 4)}-4${hex((b >> 4) & 0xfff, 3)}-${hex((c >> 4) & 0x3fff | 0x8000, 4)}-${hex(c & 0xffff_ffff, 8)}${hex(a & 0xffff, 4)}`;
};

/* ── Lookup arrays ──────────────────────────────────────────────────────────── */

const FIRST_NAMES = [
  'Alice', 'Bob', 'Carol', 'David', 'Emma', 'Frank', 'Grace', 'Henry',
  'Isabella', 'James', 'Karen', 'Liam', 'Mia', 'Noah', 'Olivia', 'Peter',
  'Quinn', 'Rachel', 'Samuel', 'Tiffany', 'Ursula', 'Victor', 'Wendy',
  'Xavier', 'Yara', 'Zachary', 'Ana', 'Bruno', 'Clara', 'Diego', 'Eva',
  'Felipe', 'Giulia', 'Hugo', 'Iris', 'João', 'Katia', 'Luiz', 'Marina',
  'Nelson', 'Paula', 'Roberto', 'Sofia', 'Tiago', 'Uma', 'Valentina',
  'William', 'Ximena', 'Yasmin', 'Zara',
];

const LAST_NAMES = [
  'Anderson', 'Baker', 'Clark', 'Davis', 'Evans', 'Foster', 'Garcia',
  'Harris', 'Irving', 'Jones', 'Kim', 'Lewis', 'Moore', 'Nelson', 'Owen',
  'Perez', 'Quinn', 'Reed', 'Smith', 'Taylor', 'Upton', 'Vargas', 'Walker',
  'Xavier', 'Young', 'Zimmer', 'Alves', 'Barbosa', 'Costa', 'Dias',
  'Esteves', 'Ferreira', 'Gomes', 'Henriques', 'Ito', 'Johnstone',
  'Kimura', 'Lima', 'Martins', 'Nunes', 'Oliveira', 'Pinto', 'Rodrigues',
  'Santos', 'Torres', 'Vasconcelos', 'White', 'Xu', 'Yamamoto', 'Zhang',
];

const DEPARTMENTS = [
  'Engineering', 'Product', 'Design', 'Marketing', 'Sales',
  'Finance', 'HR', 'Legal', 'Operations', 'Customer Success',
  'Data & Analytics', 'Security', 'IT Support',
];

const JOB_TITLES: Record<string, string[]> = {
  Engineering: ['Software Engineer', 'Senior Engineer', 'Staff Engineer', 'Principal Engineer', 'Engineering Manager'],
  Product: ['Product Manager', 'Senior PM', 'Director of Product', 'Associate PM'],
  Design: ['UX Designer', 'UI Designer', 'Senior Designer', 'Design Lead', 'Motion Designer'],
  Marketing: ['Marketing Specialist', 'Content Strategist', 'SEO Manager', 'Growth Manager', 'Brand Designer'],
  Sales: ['Account Executive', 'Sales Engineer', 'Business Development Rep', 'Sales Manager', 'VP Sales'],
  Finance: ['Financial Analyst', 'Accountant', 'Controller', 'CFO', 'Treasury Manager'],
  HR: ['HR Specialist', 'Recruiter', 'HR Business Partner', 'Head of Talent', 'Compensation Analyst'],
  Legal: ['Legal Counsel', 'Associate', 'Paralegal', 'Contract Manager', 'General Counsel'],
  Operations: ['Operations Analyst', 'Ops Manager', 'Supply Chain Specialist', 'COO', 'Logistics Coordinator'],
  'Customer Success': ['CSM', 'Senior CSM', 'Director of CS', 'Onboarding Specialist', 'Support Engineer'],
  'Data & Analytics': ['Data Analyst', 'Data Scientist', 'Analytics Engineer', 'BI Developer', 'Head of Data'],
  Security: ['Security Analyst', 'SOC Engineer', 'Penetration Tester', 'CISO', 'Cloud Security Architect'],
  'IT Support': ['IT Technician', 'Systems Administrator', 'Help Desk Specialist', 'Network Engineer', 'IT Manager'],
};

const COUNTRIES = [
  'United States', 'United Kingdom', 'Germany', 'France', 'Brazil',
  'Portugal', 'Spain', 'Canada', 'Australia', 'Netherlands',
  'Sweden', 'Norway', 'Denmark', 'Japan', 'India',
];

const CITIES: Record<string, string[]> = {
  'United States': ['New York', 'San Francisco', 'Seattle', 'Chicago', 'Austin'],
  'United Kingdom': ['London', 'Manchester', 'Bristol', 'Edinburgh'],
  Germany: ['Berlin', 'Munich', 'Hamburg', 'Frankfurt'],
  France: ['Paris', 'Lyon', 'Bordeaux', 'Toulouse'],
  Brazil: ['São Paulo', 'Rio de Janeiro', 'Belo Horizonte', 'Curitiba'],
  Portugal: ['Lisbon', 'Porto', 'Braga', 'Faro'],
  Spain: ['Madrid', 'Barcelona', 'Valencia', 'Seville'],
  Canada: ['Toronto', 'Vancouver', 'Montreal', 'Calgary'],
  Australia: ['Sydney', 'Melbourne', 'Brisbane', 'Perth'],
  Netherlands: ['Amsterdam', 'Rotterdam', 'Utrecht', 'Eindhoven'],
  Sweden: ['Stockholm', 'Göteborg', 'Malmö'],
  Norway: ['Oslo', 'Bergen', 'Trondheim'],
  Denmark: ['Copenhagen', 'Aarhus'],
  Japan: ['Tokyo', 'Osaka', 'Kyoto', 'Nagoya'],
  India: ['Bangalore', 'Mumbai', 'Hyderabad', 'Chennai'],
};

const pick = <T,>(arr: T[], seed: number): T => arr[seed % arr.length];

/* ── Employees — 350 rows ───────────────────────────────────────────────────── */

export const employeeData: IEmployee[] = Array.from({ length: 350 }, (_, i) => {
  const id = i + 1001;
  const first = pick(FIRST_NAMES, i * 7 + 3);
  const last = pick(LAST_NAMES, i * 11 + 5);
  const dept = pick(DEPARTMENTS, i * 3 + 1);
  const titles = JOB_TITLES[dept] ?? ['Specialist'];
  const title = pick(titles, i * 5 + 2);
  const country = pick(COUNTRIES, i * 2 + 4);
  const citiesForCountry = CITIES[country] ?? ['Remote'];
  const city = pick(citiesForCountry, i * 4 + 1);
  const hireYear = 2010 + ((i * 3) % 14);
  const hireMonth = 1 + (i % 12);
  const hireDay = 1 + (i % 28);
  const baseSalary = 42_000 + ((i * 1_301) % 108_000);
  const salary = Math.round(baseSalary / 500) * 500;
  const score = 1 + ((i * 7 + 3) % 5);

  return {
    id,
    firstName: first,
    lastName: last,
    email: `${first.toLowerCase()}.${last.toLowerCase()}${id}@contoso.com`,
    department: dept,
    jobTitle: title,
    salary,
    hireDate: fmtDate(hireYear, hireMonth, hireDay),
    country,
    city,
    isActive: i % 17 !== 0,
    performanceScore: score,
  };
});

/* ── Sales Orders — 450 rows ───────────────────────────────────────────────── */

const PRODUCTS = [
  'Laptop Pro 15"', 'Wireless Keyboard', '4K Monitor', 'USB-C Hub', 'Webcam HD',
  'Noise-Cancelling Headphones', 'Mechanical Keyboard', 'Standing Desk', 'Ergonomic Chair',
  'Smart Display', 'SSD 2TB', 'Network Switch', 'IP Camera', 'Barcode Scanner',
  'Thermal Printer', 'Tablet 12"', 'Smartphone X12', 'Smartwatch Series 4',
  'Portable Charger', 'Dock Station', 'LED Strip Kit', 'Smart Lock', 'AI Speaker',
  'VR Headset', 'Graphics Card RTX', 'RAM 32GB Kit', 'NAS Storage', 'PoE Injector',
];

const CATEGORIES = ['Computers', 'Peripherals', 'Networking', 'Mobile', 'Furniture', 'Security', 'Audio/Visual'];

const REGIONS = ['North America', 'EMEA', 'LATAM', 'APAC', 'ANZ'];

const STATUSES = ['Shipped', 'Delivered', 'Processing', 'Pending', 'Cancelled', 'Returned'];

const CUSTOMERS = [
  'Fabrikam Inc.', 'Contoso Ltd.', 'Northwind Traders', 'Adventure Works', 'Tailspin Toys',
  'Woodgrove Bank', 'Litware Inc.', 'Proseware Corp.', 'A. Datum Corp.', 'Relecloud',
  'Wingtip Toys', 'Fourth Coffee', 'Graphic Design Institute', 'School of Fine Art',
  'Trey Research', 'Humongous Insurance', 'Wide World Importers', 'Blue Yonder Airlines',
];

const SALES_REPS = [
  'Alice Anderson', 'Bob Baker', 'Carol Clark', 'David Davis', 'Emma Evans',
  'Frank Foster', 'Grace Garcia', 'Henry Harris', 'Isabella Irving', 'James Jones',
];

export const salesOrderData: ISalesOrder[] = Array.from({ length: 450 }, (_, i) => {
  const seq = i + 1;
  const customerName = pick(CUSTOMERS, i * 5 + 2);
  const product = pick(PRODUCTS, i * 7 + 3);
  const category = pick(CATEGORIES, PRODUCTS.indexOf(product) % CATEGORIES.length);
  const region = pick(REGIONS, i * 3 + 1);
  const status = pick(STATUSES, i * 2 + 4);
  const qty = 1 + (i % 25);
  const basePrice = 19.99 + ((i * 137) % 2480);
  const unitPrice = Math.round(basePrice * 100) / 100;
  const discountPct = [0, 0, 0, 5, 10, 15, 20][(i * 3) % 7];
  const discount = Math.round(unitPrice * qty * discountPct) / 100;
  const total = Math.round((unitPrice * qty - discount) * 100) / 100;
  const orderYear = 2022 + ((i * 2) % 3);
  const orderMonth = 1 + (i % 12);
  const orderDay = 1 + (i % 28);
  const shipDay = Math.min(28, orderDay + 1 + (i % 7));

  return {
    orderId: `ORD-${String(seq + 10000)}`,
    customerId: `CUS-${String((i * 17 + 3) % 9000 + 1000)}`,
    customerName,
    product,
    category,
    quantity: qty,
    unitPrice,
    total,
    discount,
    orderDate: fmtDate(orderYear, orderMonth, orderDay),
    shipDate: fmtDate(orderYear, orderMonth, shipDay),
    status,
    region,
    salesRep: pick(SALES_REPS, i * 4 + 1),
  };
});

/* ── Event Logs — 500 rows ─────────────────────────────────────────────────── */

const LOG_LEVELS = ['INFO', 'WARN', 'ERROR', 'DEBUG', 'FATAL'];

const LOG_SOURCES = [
  'auth-service', 'api-gateway', 'user-service', 'payment-service',
  'notification-service', 'data-pipeline', 'cache-layer', 'scheduler',
  'file-storage', 'search-index',
];

const LOG_MESSAGES: Record<string, string[]> = {
  INFO: [
    'User logged in successfully',
    'Session created for user',
    'Request completed in expected time',
    'Cache entry refreshed',
    'Background job finished',
    'Configuration reloaded',
    'Health check passed',
  ],
  WARN: [
    'Response time exceeded threshold',
    'Cache miss — falling back to database',
    'Retry attempt 2 of 3',
    'Low disk space on volume /data',
    'Rate limit approaching for client',
    'Deprecated API endpoint called',
  ],
  ERROR: [
    'Database connection timeout',
    'Failed to send notification email',
    'Payment gateway returned 503',
    'File upload exceeded size limit',
    'JWT token validation failed',
    'Unhandled exception in request handler',
  ],
  DEBUG: [
    'Entering resolveUser()',
    'Cache lookup key: user:1234',
    'SQL query executed in 12ms',
    'Dispatching event: OrderPlaced',
    'Middleware chain: [auth, rateLimit, cors]',
  ],
  FATAL: [
    'Out of memory — process exiting',
    'Cannot bind to port 443',
    'Unrecoverable state — shutting down',
    'Cluster node lost quorum',
  ],
};

const ENVIRONMENTS = ['production', 'staging', 'development'];

const ip = (seed: number) =>
  `${10 + (seed % 245)}.${(seed * 3) % 256}.${(seed * 7) % 256}.${(seed * 11) % 256}`;

export const eventLogData: IEventLog[] = Array.from({ length: 500 }, (_, i) => {
  const level = pick(LOG_LEVELS, i * 3 + (i % 5));
  const source = pick(LOG_SOURCES, i * 7 + 2);
  const messages = LOG_MESSAGES[level] ?? ['Unknown event'];
  const message = pick(messages, i * 5 + 3);
  const year = 2024;
  const mo = 1 + (i % 12);
  const d = 1 + (i % 28);
  const h = (i * 7) % 24;
  const mi = (i * 11) % 60;
  const s = (i * 13) % 60;

  return {
    eventId: uuid(i + 50001),
    timestamp: fmtTs(year, mo, d, h, mi, s),
    level,
    source,
    message,
    userId: `usr-${String((i * 17 + 3) % 9000 + 1000)}`,
    ipAddress: ip(i),
    durationMs: 1 + ((i * 31) % 4999),
    environment: pick(ENVIRONMENTS, i * 2 + 1),
    correlationId: uuid(i + 1),
  };
});
