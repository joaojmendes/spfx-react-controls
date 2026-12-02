/*     Shared sample data for data controls     */

export interface SampleRow {
  id: number;
  name: string;
  role: string;
  department: string;
  status: string;
  icon?: React.ReactNode;
}

export const sampleData: SampleRow[] = [
  {
    id: 1,
    name: 'Alice Johnson',
    role: 'Engineer',
    department: 'Engineering',
    status: 'Active',
  },
  {
    id: 2,
    name: 'Bob Smith',
    role: 'Designer',
    department: 'Design',
    status: 'Active',
  },
  {
    id: 3,
    name: 'Carol Williams',
    role: 'PM',
    department: 'Product',
    status: 'On Leave',
  },
  {
    id: 4,
    name: 'David Brown',
    role: 'Engineer',
    department: 'Engineering',
    status: 'Active',
  },
  {
    id: 5,
    name: 'Eve Davis',
    role: 'Analyst',
    department: 'Analytics',
    status: 'Active',
  },
  {
    id: 6,
    name: 'Frank Miller',
    role: 'DevOps',
    department: 'Infrastructure',
    status: 'Active',
  },
  {
    id: 7,
    name: 'Grace Lee',
    role: 'QA Lead',
    department: 'Quality',
    status: 'Active',
  },
  {
    id: 8,
    name: 'Henry Clark',
    role: 'Architect',
    department: 'Engineering',
    status: 'On Leave',
  },
  {
    id: 9,
    name: 'Ivy Wilson',
    role: 'HR Manager',
    department: 'Human Resources',
    status: 'Active',
  },
  {
    id: 10,
    name: 'Jack Taylor',
    role: 'Support',
    department: 'Customer Support',
    status: 'Active',
  },    
  {
    id: 11,
    name: 'Karen Anderson',
    role: 'Engineer',
    department: 'Engineering',
    status: 'Active',
  },
  {
    id: 12,
    name: 'Leo Martinez',
    role: 'Designer', 
    department: 'Design',
    status: 'On Leave', 
  },
  {
    id: 13,
    name: 'Mia Rodriguez',
    role: 'PM',
    department: 'Product',
    status: 'Active',
  },
  {
    id: 14,
    name: 'Noah Garcia',    
    role: 'Engineer',
    department: 'Engineering',
    status: 'Active',
  },
  {
    id: 15,
    name: 'Olivia Hernandez',
    role: 'Analyst',
    department: 'Analytics',
    status: 'Active',

  }

];

export interface WideSampleRow {
  id: number;
  employee: string;
  department: string;
  role: string;
  region: string;
  city: string;
  manager: string;
  project: string;
  status: string;
  startDate: string;
  allocation: string;
  email: string;
}

const WIDE_SAMPLE_ROW_COUNT = 80;
const departments = ['Engineering', 'Product', 'Design', 'Finance', 'Operations'];
const roles = ['Engineer', 'Product Manager', 'Designer', 'Analyst', 'Consultant'];
const regions = ['Europe', 'North America', 'South America', 'Asia Pacific'];
const cities = ['Lisbon', 'London', 'New York', 'São Paulo', 'Singapore'];
const managers = ['Adele Vance', 'Alex Wilber', 'Megan Bowen', 'Pradeep Gupta'];
const projects = ['Atlas', 'Horizon', 'Northstar', 'Orion', 'Summit'];
const statuses = ['Active', 'On Leave', 'Remote', 'Traveling'];

export const wideSampleData: WideSampleRow[] = Array.from(
  { length: WIDE_SAMPLE_ROW_COUNT },
  (_, index) => {
    const employeeNumber = index + 1;
    const month = String((index % 12) + 1).padStart(2, '0');
    const day = String((index % 28) + 1).padStart(2, '0');

    return {
      id: employeeNumber,
      employee: `Employee ${employeeNumber}`,
      department: departments[index % departments.length],
      role: roles[index % roles.length],
      region: regions[index % regions.length],
      city: cities[index % cities.length],
      manager: managers[index % managers.length],
      project: projects[index % projects.length],
      status: statuses[index % statuses.length],
      startDate: `2025-${month}-${day}`,
      allocation: `${60 + (index % 5) * 10}%`,
      email: `employee.${employeeNumber}@contoso.com`,
    };
  },
);

/*     Adaptive Card payload     */

export const sampleAdaptiveCard = {
  type: 'AdaptiveCard',
  $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
  version: '1.5',
  body: [
    {
      type: 'ColumnSet',
      columns: [
        {
          type: 'Column',
          width: 'auto',
          items: [
            {
              type: 'Image',
              url: 'https://i.pravatar.cc/80?img=12',
              size: 'Small',
              style: 'Person',
            },
          ],
        },
        {
          type: 'Column',
          width: 'stretch',
          items: [
            {
              type: 'TextBlock',
              text: 'Joao Mendes',
              weight: 'Bolder',
              size: 'Medium',
              wrap: true,
            },
            {
              type: 'TextBlock',
              text: 'Senior Software Engineer',
              spacing: 'None',
              isSubtle: true,
              wrap: true,
            },
          ],
        },
      ],
    },
    {
      type: 'FactSet',
      facts: [
        { title: 'Department', value: 'Engineering' },
        { title: 'Location', value: 'Lisbon, Portugal' },
        { title: 'Email', value: 'joao@spteck.com' },
      ],
    },
  ],
  actions: [
    {
      type: 'Action.OpenUrl',
      title: 'View Profile',
      url: 'https://github.com/joaojmendes',
    },
    {
      type: 'Action.Submit',
      title: 'Send Message',
      data: { action: 'sendMessage' },
    },
  ],
};

/*   Markdown sample   */

export const sampleMarkdown = `## Hello Markdown

This is rendered with **MarkdownRenderer**.

- Item one
- Item two
- Item three

\`\`\`typescript
const greeting = "Hello from code!";
\`\`\`
`;
