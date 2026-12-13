/**
 * Master list of all recognised skills.
 * Used by the resume parser and the skill-selector UI.
 */
export const ALL_SKILLS = [
  // Frontend
  'React', 'Vue.js', 'Angular', 'Next.js', 'Svelte', 'TypeScript', 'JavaScript',
  'HTML', 'CSS', 'Tailwind CSS', 'SASS', 'Redux', 'GraphQL', 'REST API',
  'Webpack', 'Vite', 'Figma', 'Responsive Design', 'Web Accessibility',

  // Backend
  'Node.js', 'Express.js', 'Django', 'Flask', 'FastAPI', 'Spring Boot',
  'Ruby on Rails', 'Laravel', 'ASP.NET', 'Go', 'Rust', 'Java', 'Python',
  'PHP', 'Ruby', 'C#', 'C++', 'Kotlin', 'Swift',

  // Databases
  'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'SQLite', 'Firebase',
  'DynamoDB', 'Elasticsearch', 'Supabase', 'PrismaORM',

  // Cloud & DevOps
  'AWS', 'Google Cloud', 'Azure', 'Docker', 'Kubernetes', 'Terraform',
  'CI/CD', 'GitHub Actions', 'Linux', 'Nginx', 'Serverless',

  // Data & AI
  'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'scikit-learn',
  'Pandas', 'NumPy', 'Data Analysis', 'SQL', 'Tableau', 'Power BI',
  'Natural Language Processing', 'Computer Vision', 'LLMs', 'Prompt Engineering',

  // Mobile
  'React Native', 'Flutter', 'iOS Development', 'Android Development', 'Expo',

  // Testing & Quality
  'Jest', 'Vitest', 'Cypress', 'Playwright', 'Unit Testing', 'TDD',

  // Soft / General
  'Agile', 'Scrum', 'Communication', 'Leadership', 'Problem Solving',
  'System Design', 'Microservices', 'API Design', 'Technical Writing',
  'Product Management', 'UX Design', 'UI Design',
]

/** Skill categories for the selector UI */
export const SKILL_CATEGORIES = [
  {
    name: 'Frontend',
    skills: ['React', 'Vue.js', 'Angular', 'Next.js', 'Svelte', 'TypeScript', 'JavaScript',
             'HTML', 'CSS', 'Tailwind CSS', 'Redux', 'GraphQL', 'Figma', 'Responsive Design'],
  },
  {
    name: 'Backend',
    skills: ['Node.js', 'Express.js', 'Django', 'Flask', 'FastAPI', 'Spring Boot',
             'Go', 'Python', 'Java', 'PHP', 'Ruby', 'C#', 'REST API'],
  },
  {
    name: 'Databases',
    skills: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Firebase', 'Supabase', 'SQL', 'PrismaORM'],
  },
  {
    name: 'Cloud & DevOps',
    skills: ['AWS', 'Google Cloud', 'Azure', 'Docker', 'Kubernetes', 'CI/CD', 'Linux', 'Terraform', 'GitHub Actions'],
  },
  {
    name: 'Data & AI',
    skills: ['Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Data Analysis',
             'Pandas', 'NumPy', 'SQL', 'Tableau', 'NLP', 'LLMs', 'Prompt Engineering'],
  },
  {
    name: 'Mobile',
    skills: ['React Native', 'Flutter', 'iOS Development', 'Android Development', 'Expo'],
  },
  {
    name: 'Testing',
    skills: ['Jest', 'Cypress', 'Playwright', 'Unit Testing', 'TDD'],
  },
  {
    name: 'General',
    skills: ['Agile', 'Scrum', 'System Design', 'Microservices', 'API Design',
             'Leadership', 'Communication', 'UX Design', 'Product Management'],
  },
]
