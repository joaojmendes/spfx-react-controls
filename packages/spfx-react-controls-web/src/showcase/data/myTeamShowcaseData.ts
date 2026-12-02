import type { ITeamMember } from '@spteck/spfx-react-controls';

export const sampleCurrentUser: ITeamMember = {
  id: 'u-001',
  displayName: 'Alex Johnson',
  jobTitle: 'Senior Engineering Manager',
  mail: 'alex.johnson@contoso.com',
  userPrincipalName: 'alex.johnson@contoso.com',
  department: 'Engineering',
  officeLocation: 'Seattle, WA',
};

export const sampleManager: ITeamMember = {
  id: 'u-000',
  displayName: 'Patricia Wells',
  jobTitle: 'VP of Engineering',
  mail: 'patricia.wells@contoso.com',
  userPrincipalName: 'patricia.wells@contoso.com',
  department: 'Engineering',
  officeLocation: 'Seattle, WA',
};

// ─── Name / location pools ────────────────────────────────────────────────────

const FIRST = [
  'Sophie','Carlos','Yuki','Amara','Liam','Nadia','Hiroshi','Fatima',
  'Tomasz','Ana','Kwame','Elena','Lucas','Soo-Yeon','Marco','Aisha',
  'Ethan','Mei-Ling','Rafael','Ingrid','David','Chloe','Omar','Valentina',
  'Arjun','Zoe','Maria','James','Priya','Thomas','Isabel','Kenji',
  'Layla','Dmitri','Chiara','Olumide','Sara','Hans','Aigerim','Viktor',
  'Blessing','Pierre','Hana','Sebastian','Yara','Kofi','Nina','Felix',
  'Amina','Ravi','Jin','Clara','Samuel','Leila','Patrick','Yuna',
  'Andile','Rosa','Tariq','Freya','Chukwu','Mia','Aleksei','Daria',
  'Olusegun','Emre','Astrid','Bogdan','Liliana','Tunde','Siobhan','Haruto',
  'Nadège','Cristobal','Elif','Wojciech','Adaeze','Miriam','Takeshi','Ivana',
  'Bongani','Solange','Ryota','Ekaterina','Chiamaka','Daan','Sunita','Leandro',
  'Yewande','Kiri','Balázs','Fatou','Michał','Thandi','Aarav','Soledad',
  'Oumar','Marisol','Tae-Yang','Aoife','Bakari','Linh','Karim','Ximena',
];

const LAST = [
  'Leclerc','Ruiz','Tanaka','Diallo','OBrien','Kovac','Yamamoto','Al-Hassan',
  'Wisniewski','Costa','Asante','Volkov','Petit','Park','Ferretti','Kamara',
  'Brooks','Zhou','Oliveira','Lindqvist','Okonkwo','Dupont','Shaikh','Rossi',
  'Mehta','Nakamura','Garcia','Wilson','Patel','Muller','Santos','Watanabe',
  'Hassan','Ivanov','Bianchi','Adeyemi','Nielsen','Schmidt','Bekova','Petrov',
  'Eze','Martin','Kim','Romero','Abbas','Mensah','Johansson','Wagner',
  'Traore','Sharma','Silva','Nakagawa','Nwosu','Kaya','Fontaine','Bergstrom',
  'Dlamini','Morales','Al-Rashid','Andersen','Osei','Fernandez','Sato','Horak',
  'Nkosi','Yilmaz','Larsson','Munteanu','Flores','Adewale','Macdonald','Inoue',
  'Dube','Girard','Suzuki','Morozova','Eze-Nwosu','Visser','Gupta','Alves',
  'Olawale','Tane','Szabo','Diagne','Kowalski','Dlamini2','Agarwal','Vega',
  'Diallo2','Cruz','Bae','Murphy','Diarra','Tran','El-Amin','Reyes',
  'Sow','Vargas','Jeong','Flynn','Bakayoko','Nguyen','Benali','Herrera',
];

const PEER_TITLES = [
  'Product Manager','UX Design Lead','Principal Data Scientist','DevOps Lead',
  'Security Engineering Manager','Principal Program Manager','ML Platform Lead',
  'Cloud Architecture Lead','Site Reliability Manager','Engineering Manager',
  'Product Design Manager','Enterprise Architect','Analytics Manager',
  'Principal Engineer','Agile Coach','Research Lead','Compliance Manager',
  'Finance Manager','Marketing Manager','Operations Manager',
];

const DR_TITLES = [
  'Senior Software Engineer','Software Engineer II','Staff Engineer',
  'Software Engineer I','Frontend Engineer','Backend Engineer',
  'DevOps Engineer','QA Engineer','Platform Engineer','Tech Lead',
  'Mobile Engineer','Infrastructure Engineer','Full-Stack Engineer',
  'Data Engineer','Embedded Systems Engineer','Site Reliability Engineer',
  'Security Engineer','Cloud Engineer','API Engineer','Test Automation Engineer',
];

const PEER_DEPTS = [
  'Product','Design','Data & AI','Platform','Security','PMO',
  'Architecture','Finance','Marketing','Operations',
];

const LOCATIONS = [
  'Seattle, WA','New York, NY','London, UK','Tokyo, JP','Paris, FR',
  'Berlin, DE','São Paulo, BR','Sydney, AU','Toronto, CA','Singapore, SG',
  'Dubai, AE','Stockholm, SE','Amsterdam, NL','Seoul, KR','Mumbai, IN',
  'Dublin, IE','Warsaw, PL','Lisbon, PT','Milan, IT','Lagos, NG',
  'Nairobi, KE','Cairo, EG','Accra, GH','Osaka, JP','Madrid, ES',
  'Vancouver, CA','Chicago, IL','Austin, TX','Zurich, CH','Vienna, AT',
];

function gen(prefix: string, count: number, titles: string[], depts: string[], offset = 0): ITeamMember[] {
  return Array.from({ length: count }, (_, i) => {
    const fi = (i + offset) % FIRST.length;
    const li = ((i + offset) * 7 + 3) % LAST.length;
    const first = FIRST[fi];
    const last  = LAST[li];
    const slug  = `${first.toLowerCase().replace(/[^a-z]/g, '')}.${last.toLowerCase().replace(/[^a-z]/g, '')}${i + 1}`;
    return {
      id: `${prefix}-${String(i + 1).padStart(3, '0')}`,
      displayName: `${first} ${last}`,
      jobTitle: titles[i % titles.length],
      mail: `${slug}@contoso.com`,
      userPrincipalName: `${slug}@contoso.com`,
      department: depts[i % depts.length],
      officeLocation: LOCATIONS[i % LOCATIONS.length],
    };
  });
}

export const samplePeers: ITeamMember[] = gen('p', 100, PEER_TITLES, PEER_DEPTS, 0);
export const sampleDirectReports: ITeamMember[] = gen('d', 400, DR_TITLES, ['Engineering'], 5);

