import { CENTRES, CENTRE_BY_ID } from "./centres";
import type {
  CentreId,
  Child,
  Database,
  Educator,
  JourneyEvent,
  JourneyType,
  SubjectName,
  TeachingAssignment,
} from "../types";

const DAY = 86_400_000;
const CURRENT_YEAR = new Date().getFullYear();

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed: number): () => number {
  let value = seed || 1;
  return () => {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, list: readonly T[]): T {
  return list[Math.floor(rng() * list.length)];
}

function weightedPick<T>(rng: () => number, items: ReadonlyArray<{ value: T; weight: number }>): T {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let roll = rng() * total;
  for (const item of items) {
    roll -= item.weight;
    if (roll <= 0) return item.value;
  }
  return items[items.length - 1].value;
}

function isoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isoDateTime(date: Date): string {
  return date.toISOString();
}

function daysAgo(now: Date, days: number, hours = 0): Date {
  return new Date(now.getTime() - days * DAY - hours * 3_600_000);
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const BOYS_NAMES = [
  "Aarav", "Abhay", "Aditya", "Akash", "Akhil", "Aman", "Anil", "Ankit", "Arjun", "Arun",
  "Ashwin", "Bharat", "Bhavesh", "Chetan", "Darshan", "Deepak", "Dhanush", "Dhruv", "Farhan",
  "Ganesh", "Gaurav", "Girish", "Harish", "Harsha", "Imran", "Irfan", "Jeevan", "Karthik",
  "Kaushik", "Kiran", "Kishore", "Kumar", "Lakshman", "Lokesh", "Madhav", "Mahesh", "Manoj",
  "Manjunath", "Mohammed", "Mohan", "Naveen", "Nikhil", "Nithin", "Pavan", "Pradeep", "Prakash",
  "Pranav", "Prashanth", "Praveen", "Rahul", "Rajesh", "Rakesh", "Ranjith", "Ravi", "Rohan",
  "Sachin", "Sagar", "Sahil", "Sandeep", "Sanjay", "Santosh", "Sathish", "Shankar", "Sharath",
  "Shashank", "Siddharth", "Sohail", "Sreekanth", "Sridhar", "Sudarshan", "Suhas", "Suman",
  "Suresh", "Tarun", "Tejas", "Uday", "Varun", "Vasanth", "Vijay", "Vikas", "Vinay", "Vinod",
  "Vishal", "Vivek", "Yash", "Yashwanth", "Zaid", "Sameer", "Rizwan", "Arbaz", "Rehan", "Ayush",
  "Ansh", "Dev", "Chinmay", "Hemanth", "Jagan", "Koushik", "Lohith", "Mithun", "Nandan", "Parth",
  "Rishab", "Samarth", "Shreyas", "Sukruth", "Tanish", "Vihan", "Abhinav", "Aravind", "Balaji",
  "Dinesh", "Eshwar", "Girish K", "Hari", "Ishaan", "Jithin", "Kunal", "Lalit", "Milan", "Nakul",
  "Om", "Puneet", "Rithik", "Sarthak", "Tilak", "Utkarsh", "Vedant", "Yuvan",
] as const;

const GIRLS_NAMES = [
  "Aadhya", "Aakanksha", "Aarti", "Aisha", "Akshata", "Amulya", "Ananya", "Anjali", "Anusha",
  "Aparna", "Archana", "Arpita", "Asha", "Ashwini", "Bhavana", "Bhoomika", "Chaithra", "Chandana",
  "Deepa", "Divya", "Farheen", "Fatima", "Gagana", "Gayathri", "Geetha", "Harshitha", "Heena",
  "Indira", "Ishitha", "Jhanavi", "Jyothi", "Kavana", "Kavya", "Keerthana", "Krupa", "Lakshmi",
  "Lavanya", "Madhuri", "Manasa", "Meghana", "Meera", "Nandini", "Nayana", "Neha", "Nethra",
  "Nikitha", "Pallavi", "Pooja", "Preethi", "Priya", "Rachana", "Radhika", "Raksha", "Ramya",
  "Rashi", "Rashmi", "Rekha", "Reshma", "Riya", "Sahana", "Saniya", "Saranya", "Shalini", "Shreya",
  "Shruthi", "Sindhu", "Siri", "Sneha", "Spandana", "Suma", "Sunitha", "Swathi", "Tanvi",
  "Tejaswini", "Trisha", "Vaishnavi", "Vandana", "Varsha", "Vidya", "Vismaya", "Zoya", "Zainab",
  "Nazia", "Ayesha", "Sania", "Anam", "Afreen", "Rukmini", "Sushma", "Savitha", "Hema", "Akanksha",
  "Bhumika", "Chaitra", "Devika", "Gowri", "Hamsini", "Ishani", "Janani", "Kalyani", "Lasya",
  "Maitri", "Nitya", "Oviya", "Pranitha", "Rithika", "Sahithi", "Tanya", "Uma", "Veda", "Yashaswini",
] as const;

const COMMON_SURNAMES = [
  "Rao", "Nair", "Shetty", "Gowda", "Patil", "Naik", "Hegde", "Bhat", "Kamath", "Pai",
  "Reddy", "Kumar", "Sharma", "Verma", "Singh", "Khan", "Sheikh", "Das", "Roy", "Sen",
  "Pillai", "Menon", "Iyer", "Kulkarni", "Desai", "Joshi", "Chavan", "Yadav", "Prasad",
  "Murugan", "Selvam", "Raju", "Prakash", "Babu", "Ahmed", "Ali", "Hussain", "Mishra",
  "Pandey", "Tiwari", "Ghosh", "Bose", "Dutta",
] as const;

const FEMALE_SURNAMES = [
  ...COMMON_SURNAMES,
  "Devi",
  "Kumari",
  "Lakshmi",
  "Sultana",
  "Banu",
] as const;

const MALE_GUARDIAN_NAMES = [
  "Ramesh", "Prakash", "Mohan", "Anwar", "Ganesh", "Suresh", "Vijay", "Mahesh",
] as const;

const FEMALE_GUARDIAN_NAMES = [
  "Lakshmamma", "Sadiya", "Maheshwari", "Naseem", "Savithri", "Rukmini", "Sujatha",
  "Vijayamma", "Razia", "Manjula",
] as const;

const HOME_LANGUAGES = [
  { value: "Kannada", weight: 45 },
  { value: "Hindi", weight: 15 },
  { value: "Tamil", weight: 11 },
  { value: "Telugu", weight: 10 },
  { value: "Urdu", weight: 8 },
  { value: "Bengali", weight: 5 },
  { value: "Marathi", weight: 4 },
  { value: "Malayalam", weight: 3 },
] as const;

const CHILD_NOTES = [
  "",
  "",
  "",
  "Admission record verified at centre.",
  "New joiner — orientation in progress.",
  "Guardian contact needs an update.",
  "Sibling also enrolled at the same centre.",
  "Transferred from another shelter home; records received.",
  "Prefers Kannada at home.",
  "Fee-free programme place; no documents pending.",
] as const;

const CHILD_COUNTS: Record<CentreId, number> = {
  snehghar: 27,
  shankara: 24,
  lakshya: 38,
  champion: 22,
  rainbow: 23,
  "free-basics": 18,
};

const GIRLS_CENTRES = new Set<CentreId>(["rainbow", "free-basics"]);

function makeChildName(
  rng: () => number,
  gender: "boy" | "girl",
  used: Set<string>,
): string {
  const pool = gender === "boy" ? BOYS_NAMES : GIRLS_NAMES;
  const surnames = gender === "boy" ? COMMON_SURNAMES : FEMALE_SURNAMES;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const candidate = `${pick(rng, pool)} ${pick(rng, surnames)}`;
    if (!used.has(candidate)) {
      used.add(candidate);
      return candidate;
    }
  }
  let index = used.size + 1;
  let candidate = `${pick(rng, pool)} ${index}`;
  while (used.has(candidate)) {
    index += 1;
    candidate = `${pick(rng, pool)} ${index}`;
  }
  used.add(candidate);
  return candidate;
}

function makeChildren(now: Date): Child[] {
  const rng = seededRandom(hashString("sparkl-datahub-children-v1"));
  const usedNames = new Set<string>();
  const children: Child[] = [];
  let globalIndex = 0;

  for (const centre of CENTRES) {
    const count = CHILD_COUNTS[centre.id];
    const gender = GIRLS_CENTRES.has(centre.id) ? "girl" : "boy";
    const startYear = Math.max(2021, centre.collaborationSince);

    for (let index = 0; index < count; index += 1) {
      globalIndex += 1;
      const name = makeChildName(rng, gender, usedNames);
      const age = weightedPick(rng, [
        { value: 6, weight: 10 },
        { value: 7, weight: 14 },
        { value: 8, weight: 16 },
        { value: 9, weight: 16 },
        { value: 10, weight: 14 },
        { value: 11, weight: 12 },
        { value: 12, weight: 10 },
        { value: 13, weight: 8 },
      ]);
      const standard = clamp(age - 5 + pick(rng, [-1, 0, 0, 1]), 1, 8);
      const missingDob = globalIndex % 47 === 0;
      const birthMonth = Math.floor(rng() * 12);
      const birthDay = 1 + Math.floor(rng() * 27);
      let birthDate = new Date(now.getFullYear() - age, birthMonth, birthDay);
      if (birthDate.getTime() > now.getTime()) {
        birthDate = new Date(now.getFullYear() - age - 1, birthMonth, birthDay);
      }

      const joinYear = startYear + Math.floor(rng() * (CURRENT_YEAR - startYear + 1));
      const joinMonth = Math.floor(rng() * 12);
      const joinDay = 1 + Math.floor(rng() * 27);
      let joined = new Date(joinYear, joinMonth, joinDay);
      if (joined.getTime() > now.getTime()) joined = daysAgo(now, 10 + Math.floor(rng() * 50));
      if (joined.getFullYear() < startYear) joined = new Date(startYear, 0, 15);

      const guardianRoll = rng();
      let guardianName: string;
      let guardianRelation: string;
      if (guardianRoll < 0.62) {
        guardianName = "House Warden";
        guardianRelation = "Residential guardian";
      } else if (guardianRoll < 0.84) {
        guardianName = `${pick(rng, FEMALE_GUARDIAN_NAMES)} ${pick(rng, FEMALE_SURNAMES)}`;
        guardianRelation = "Mother";
      } else if (guardianRoll < 0.96) {
        guardianName = `${pick(rng, MALE_GUARDIAN_NAMES)} ${pick(rng, COMMON_SURNAMES)}`;
        guardianRelation = "Father";
      } else {
        guardianName =
          rng() < 0.5
            ? `${pick(rng, FEMALE_GUARDIAN_NAMES)} ${pick(rng, FEMALE_SURNAMES)}`
            : `${pick(rng, MALE_GUARDIAN_NAMES)} ${pick(rng, COMMON_SURNAMES)}`;
        guardianRelation = "Legal guardian";
      }
      const missingPhone = globalIndex % 29 === 0;
      const missingArea = globalIndex % 37 === 0;
      const missingLanguage = globalIndex % 61 === 0;

      const status: Child["status"] =
        globalIndex % 43 === 0 ? "archived" : globalIndex % 17 === 0 ? "follow-up" : "active";
      const updatedDays = index < 3 ? Math.floor(rng() * 2) : Math.floor(rng() * 46);
      const updatedAt = daysAgo(now, updatedDays, Math.floor(rng() * 18));

      children.push({
        id: `child-${centre.id}-${String(index + 1).padStart(3, "0")}`,
        code: `SPK-${centre.code}-${String(index + 1).padStart(3, "0")}`,
        name,
        gender,
        dateOfBirth: missingDob ? "" : isoDate(birthDate),
        standard,
        school: centre.school,
        centreId: centre.id,
        joinedOn: isoDate(joined),
        homeLanguage: missingLanguage ? "" : weightedPick(rng, HOME_LANGUAGES),
        guardianName,
        guardianRelation,
        guardianPhone: missingPhone
          ? ""
          : `+91 90••• ••${String(100 + (globalIndex % 900)).padStart(3, "0")}`,
        addressArea: missingArea ? "" : centre.area,
        status,
        notes: pick(rng, CHILD_NOTES),
        updatedAt: isoDateTime(updatedAt),
        syncStatus: "local",
        isDemo: true,
      });
    }
  }

  return children.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

function teach(
  subject: SubjectName,
  levels: string[],
  focus: string,
): TeachingAssignment {
  return { subject, levels, focus };
}

interface EducatorSeed {
  name: string;
  role: string;
  centreIds: CentreId[];
  joinedOn: string;
  status?: Educator["status"];
  qualification: string;
  languages: string[];
  bio: string;
  teaching: TeachingAssignment[];
  extras?: Array<{
    date: string;
    type: JourneyType;
    title: string;
    detail: string;
  }>;
}

const ALL_CENTRES = CENTRES.map((centre) => centre.id);

const EDUCATOR_SEEDS: EducatorSeed[] = [
  {
    name: "Vinod Kumar",
    role: "Programme Lead",
    centreIds: ALL_CENTRES,
    joinedOn: "2021-02-01",
    qualification: "M.A. Education, Bengaluru University",
    languages: ["Kannada", "English", "Hindi"],
    bio: "Oversees curriculum and educator practice across the six centres. Previously taught Maths and English foundational groups.",
    teaching: [
      teach("Maths", ["Foundational", "Grade 1–2"], "Number sense, place value and concrete maths"),
      teach("English", ["Grade 1–2"], "Phonics, sight words and early reading"),
    ],
    extras: [
      {
        date: "2023-04-10",
        type: "promotion",
        title: "Became Programme Lead",
        detail: "Took on curriculum planning and practice support across all six homes.",
      },
      {
        date: "2026-06-05",
        type: "milestone",
        title: "Six-centre programme review",
        detail: "Facilitated a joint review of foundational groups with centre educators.",
      },
    ],
  },
  {
    name: "Arjun Shetty",
    role: "Training Coordinator",
    centreIds: ALL_CENTRES,
    joinedOn: "2022-04-15",
    qualification: "B.Ed, Mangalore University",
    languages: ["Kannada", "English", "Tulu"],
    bio: "Runs the twice-yearly intensive training and weekly educator circles; taught English and Maths groups in the early years.",
    teaching: [
      teach("English", ["Grade 3–5"], "Reading fluency and comprehension"),
      teach("Maths", ["Grade 1–2"], "Addition, subtraction and word problems"),
    ],
    extras: [
      {
        date: "2024-01-08",
        type: "promotion",
        title: "Became Training Coordinator",
        detail: "Started leading the intensive training calendar and classroom observations.",
      },
    ],
  },
  {
    name: "Meera Nair",
    role: "Senior Skills Educator",
    centreIds: ["snehghar"],
    joinedOn: "2022-01-10",
    qualification: "B.A. Kannada, D.Ed",
    languages: ["Kannada", "English", "Malayalam"],
    bio: "Deployed as Snehghar's first Skills Educator and now leads the foundational Kannada groups.",
    teaching: [
      teach("Kannada", ["Foundational", "Grade 1–2"], "Akshara, kagunita and word reading"),
      teach("Maths", ["Grade 1–2"], "Number recognition and basic operations"),
    ],
    extras: [
      {
        date: "2022-02-15",
        type: "milestone",
        title: "First Skills Educator at Snehghar",
        detail: "Started the on-site pilot with 27 children at the home.",
      },
      {
        date: "2024-06-03",
        type: "promotion",
        title: "Became Senior Skills Educator",
        detail: "Started mentoring newer educators and planning grouped sessions.",
      },
    ],
  },
  {
    name: "Kavya R",
    role: "Skills Educator",
    centreIds: ["snehghar"],
    joinedOn: "2023-06-05",
    qualification: "B.Sc, B.Ed",
    languages: ["Kannada", "English"],
    bio: "Works with Grade 1–3 groups on Kannada spelling and English reading fluency.",
    teaching: [
      teach("Kannada", ["Grade 1–2"], "Spelling and sentence construction"),
      teach("English", ["Grade 1–2"], "Letter sounds and graded readers"),
    ],
  },
  {
    name: "Shruti Patil",
    role: "Skills Educator",
    centreIds: ["snehghar"],
    joinedOn: "2024-09-02",
    qualification: "B.Com, D.Ed",
    languages: ["Kannada", "Marathi", "English"],
    bio: "Supports Maths and English groups, with a focus on multisensory number work.",
    teaching: [
      teach("Maths", ["Foundational", "Grade 1–2"], "Spatial reasoning and number bonds"),
      teach("English", ["Foundational"], "Vocabulary and spoken English routines"),
    ],
  },
  {
    name: "Ananya Rao",
    role: "Centre Coordinator",
    centreIds: ["shankara"],
    joinedOn: "2022-06-20",
    qualification: "B.A. English, B.Ed",
    languages: ["Kannada", "English", "Hindi"],
    bio: "Coordinates the Shankara centre and teaches English and Maths groups after school.",
    teaching: [
      teach("English", ["Grade 1–2"], "Reading fluency and comprehension"),
      teach("Maths", ["Grade 1–2"], "Multiplication and teaching-at-the-right-level groups"),
    ],
    extras: [
      {
        date: "2022-07-04",
        type: "milestone",
        title: "Opened the Shankara after-school programme",
        detail: "Set up the first timetable and grouped children with the school link.",
      },
      {
        date: "2025-01-13",
        type: "promotion",
        title: "Became Centre Coordinator",
        detail: "Took on attendance, parent contact and centre data upkeep.",
      },
    ],
  },
  {
    name: "Rekha M",
    role: "Skills Educator",
    centreIds: ["shankara"],
    joinedOn: "2023-07-17",
    qualification: "B.A. Kannada, NTT",
    languages: ["Kannada", "English"],
    bio: "Teaches Kannada and Maths foundational groups at Shankara.",
    teaching: [
      teach("Kannada", ["Foundational", "Grade 1–2"], "Akshara fluency and writing"),
      teach("Maths", ["Foundational"], "Counting, comparison and shapes"),
    ],
  },
  {
    name: "Sowmya K",
    role: "Senior Skills Educator",
    centreIds: ["lakshya"],
    joinedOn: "2023-02-01",
    qualification: "M.A. Kannada, B.Ed",
    languages: ["Kannada", "English", "Telugu"],
    bio: "One of two founding educators at Lakshya Udaan; leads Kannada and Maths groups.",
    teaching: [
      teach("Kannada", ["Foundational", "Grade 1–2"], "Reading fluency and spelling"),
      teach("Maths", ["Grade 1–2"], "Place value and subtraction"),
    ],
    extras: [
      {
        date: "2023-02-01",
        type: "milestone",
        title: "Founding educator at Lakshya Udaan",
        detail: "Started after-school classes with 40 children and one other educator.",
      },
      {
        date: "2025-06-09",
        type: "promotion",
        title: "Became Senior Skills Educator",
        detail: "Began leading group planning and supporting new joiner Farhana.",
      },
    ],
  },
  {
    name: "Nandini B",
    role: "Skills Educator",
    centreIds: ["lakshya"],
    joinedOn: "2023-02-01",
    qualification: "B.Sc, D.Ed",
    languages: ["Kannada", "English"],
    bio: "Founding educator at Lakshya Udaan; teaches English and Maths groups.",
    teaching: [
      teach("English", ["Foundational", "Grade 1–2"], "Phonics, reading and spelling"),
      teach("Maths", ["Grade 1–2"], "Number operations and maths games"),
    ],
    extras: [
      {
        date: "2023-02-01",
        type: "milestone",
        title: "Founding educator at Lakshya Udaan",
        detail: "Co-founded the centre's after-school learning groups.",
      },
    ],
  },
  {
    name: "Farhana Begum",
    role: "Skills Educator",
    centreIds: ["lakshya"],
    joinedOn: "2024-08-12",
    qualification: "B.A. English, B.Ed",
    languages: ["Kannada", "English", "Urdu", "Hindi"],
    bio: "Teaches Kannada and English groups, with support for children building early literacy.",
    teaching: [
      teach("Kannada", ["Grade 1–2"], "Sentence writing and oral reading"),
      teach("English", ["Foundational", "Grade 1–2"], "Vocabulary and phonics routines"),
    ],
  },
  {
    name: "Bhavya Gowda",
    role: "Centre Coordinator",
    centreIds: ["champion"],
    joinedOn: "2024-01-15",
    qualification: "B.A. English, B.Ed",
    languages: ["Kannada", "English"],
    bio: "Coordinates Champion Boys Home and teaches English and Maths.",
    teaching: [
      teach("English", ["Grade 1–2", "Grade 3–5"], "Reading fluency and comprehension"),
      teach("Maths", ["Foundational", "Grade 1–2"], "Concrete maths and daily-life problems"),
    ],
    extras: [
      {
        date: "2024-02-05",
        type: "milestone",
        title: "Started at Champion Boys Home",
        detail: "Set up the centre's first after-school groups.",
      },
      {
        date: "2025-07-01",
        type: "promotion",
        title: "Became Centre Coordinator",
        detail: "Started leading the centre team and school liaison.",
      },
    ],
  },
  {
    name: "Pooja Shetty",
    role: "Skills Educator",
    centreIds: ["champion"],
    joinedOn: "2024-03-04",
    qualification: "B.A. Kannada, NTT",
    languages: ["Kannada", "English"],
    bio: "Teaches Kannada and English foundational groups with a focus on reading confidence.",
    teaching: [
      teach("Kannada", ["Foundational", "Grade 1–2"], "Akshara and kagunita practice"),
      teach("English", ["Foundational"], "Letter sounds and speaking"),
    ],
  },
  {
    name: "Lakshmi Devi",
    role: "Senior Skills Educator",
    centreIds: ["rainbow"],
    joinedOn: "2024-03-18",
    qualification: "M.A. English, B.Ed",
    languages: ["Kannada", "English", "Hindi"],
    bio: "Leads Rainbow's bridging groups for children preparing for secondary education.",
    teaching: [
      teach("English", ["Grade 1–2", "Grade 3–5"], "Reading comprehension and sentence construction"),
      teach("Maths", ["Grade 3–5"], "Fractions, multiplication and functional maths"),
      teach("Kannada", ["Grade 1–2"], "Reading fluency and spelling"),
    ],
    extras: [
      {
        date: "2024-04-01",
        type: "milestone",
        title: "Started at Rainbow Home for Girls",
        detail: "Helped set up bridging groups for three-to-four-year grade gaps.",
      },
      {
        date: "2025-08-11",
        type: "promotion",
        title: "Became Senior Skills Educator",
        detail: "Started leading the centre's secondary-readiness planning.",
      },
    ],
  },
  {
    name: "Deepa S",
    role: "Skills Educator",
    centreIds: ["rainbow"],
    joinedOn: "2024-06-10",
    qualification: "B.Sc, D.Ed",
    languages: ["Kannada", "English", "Tamil"],
    bio: "Teaches English and Maths, with a special focus on fluency and number confidence.",
    teaching: [
      teach("English", ["Grade 1–2"], "Reading fluency and spelling"),
      teach("Maths", ["Grade 1–2"], "Number bonds and subtraction"),
    ],
  },
  {
    name: "Asha Rani",
    role: "Skills Educator",
    centreIds: ["rainbow"],
    joinedOn: "2025-04-07",
    qualification: "B.A. Kannada, B.Ed",
    languages: ["Kannada", "English", "Telugu"],
    bio: "Supports Kannada and Maths groups for younger children at Rainbow Home.",
    teaching: [
      teach("Kannada", ["Foundational", "Grade 1–2"], "Akshara, words and reading"),
      teach("Maths", ["Foundational"], "Counting and spatial reasoning"),
    ],
  },
  {
    name: "Priya D'Souza",
    role: "Centre Coordinator",
    centreIds: ["free-basics"],
    joinedOn: "2024-07-01",
    qualification: "M.A. English, B.Ed",
    languages: ["Kannada", "English", "Konkani"],
    bio: "Coordinates Free Basics Girls Home and teaches English and Maths groups.",
    teaching: [
      teach("English", ["Grade 1–2"], "Language fluency and early reading"),
      teach("Maths", ["Grade 1–2"], "Foundational numeracy and reasoning"),
    ],
    extras: [
      {
        date: "2024-07-01",
        type: "milestone",
        title: "Started at Free Basics Girls Home",
        detail: "Launched after-school maths and language fluency sessions with community educators.",
      },
    ],
  },
  {
    name: "Sunitha M",
    role: "Skills Educator",
    centreIds: ["free-basics"],
    joinedOn: "2024-08-19",
    qualification: "B.A. Kannada, D.Ed",
    languages: ["Kannada", "English"],
    bio: "Teaches Kannada and Maths foundational groups at Free Basics Girls Home.",
    teaching: [
      teach("Kannada", ["Foundational", "Grade 1–2"], "Akshara and oral reading"),
      teach("Maths", ["Grade 1–2"], "Number sense and concrete operations"),
    ],
  },
  {
    name: "Rukmini P",
    role: "Skills Educator",
    centreIds: ["free-basics"],
    joinedOn: "2025-06-02",
    status: "on-leave",
    qualification: "B.Sc, NTT",
    languages: ["Kannada", "English"],
    bio: "Supports English and Kannada groups for younger learners at the centre.",
    teaching: [
      teach("English", ["Foundational"], "Letter sounds, vocabulary and stories"),
      teach("Kannada", ["Grade 1–2"], "Reading and sentence writing"),
    ],
  },
];

function makeJourney(seed: EducatorSeed, now: Date): JourneyEvent[] {
  const events: JourneyEvent[] = [];
  const joined = new Date(`${seed.joinedOn}T09:00:00`);
  const centreNames = seed.centreIds
    .map((id) => CENTRE_BY_ID[id]?.shortName ?? id)
    .join(", ");

  events.push({
    id: `journey-${slugify(seed.name)}-joined`,
    date: seed.joinedOn,
    type: "joined",
    title: `Joined Project SparkL as ${seed.role}`,
    detail: `Started working with ${centreNames}.`,
  });

  for (let year = 2022; year <= CURRENT_YEAR; year += 1) {
    for (const [month, label] of [
      [4, "May"],
      [10, "November"],
    ] as const) {
      const date = new Date(year, month, 18);
      if (date.getTime() <= joined.getTime() || date.getTime() > now.getTime()) continue;
      events.push({
        id: `journey-${slugify(seed.name)}-training-${year}-${label.toLowerCase()}`,
        date: isoDate(date),
        type: "training",
        title: `Intensive training — ${label} ${year}`,
        detail:
          "FLN curriculum, multisensory maths, child safeguarding and classroom practice.",
      });
    }
  }

  for (const extra of seed.extras ?? []) {
    events.push({
      id: `journey-${slugify(seed.name)}-${slugify(extra.title)}`,
      date: extra.date,
      type: extra.type,
      title: extra.title,
      detail: extra.detail,
    });
  }

  return events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

function makeEducators(now: Date): Educator[] {
  const rng = seededRandom(hashString("sparkl-datahub-educators-v1"));
  return EDUCATOR_SEEDS.map((seed, index) => {
    const updatedDays = index < 2 ? Math.floor(rng() * 3) : Math.floor(rng() * 24);
    const updatedAt = daysAgo(now, updatedDays, Math.floor(rng() * 10));
    const emailName = slugify(seed.name).replace(/-/g, ".");
    return {
      id: `edu-${slugify(seed.name)}`,
      code: `EDU-${String(index + 1).padStart(3, "0")}`,
      name: seed.name,
      role: seed.role,
      centreIds: seed.centreIds,
      joinedOn: seed.joinedOn,
      status: seed.status ?? "active",
      qualification: seed.qualification,
      languages: seed.languages,
      phone: `+91 97••• ••${String(100 + index).slice(-3)}`,
      email: `${emailName}@sparkl.example`,
      bio: seed.bio,
      teaching: seed.teaching,
      journey: makeJourney(seed, now),
      updatedAt: isoDateTime(updatedAt),
      syncStatus: "local" as const,
      isDemo: true,
    };
  }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

function makeDeviceId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `device-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export const SEED_COUNTS = {
  children: Object.values(CHILD_COUNTS).reduce((sum, count) => sum + count, 0),
  educators: EDUCATOR_SEEDS.length,
  centres: CENTRES.length,
};

export function makeSeedDatabase(now = new Date()): Database {
  return {
    version: 1,
    seededAt: now.toISOString(),
    deviceId: makeDeviceId(),
    children: makeChildren(now),
    educators: makeEducators(now),
    settings: { syncUrl: "", syncKey: "" },
    sync: { lastSyncedAt: null, lastAttemptAt: null, lastError: null },
  };
}
