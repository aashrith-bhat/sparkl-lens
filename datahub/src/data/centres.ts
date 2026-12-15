import type { Centre, CentreId } from "../types";

export const CENTRES: Centre[] = [
  {
    id: "snehghar",
    name: "Snehghar Home",
    shortName: "Snehghar",
    code: "SN",
    partner: "Need Base India",
    collaborationSince: 2020,
    address:
      "Akkithimmanahalli Govt School, Nanjappa Circle, near Hockey Stadium, Bengaluru 560027",
    school: "Akkithimmanahalli Government Higher Primary School",
    area: "Shanthinagar",
    description:
      "A boys' shelter home and Project SparkL's first collaboration. Children attend the nearby government higher primary school and receive after-school foundation learning support.",
    focus: "Foundational literacy and numeracy · boys' shelter home",
    milestones: [
      {
        year: 2020,
        label: "Collaboration begins",
        detail: "Project SparkL starts working with Snehghar, a boys' shelter home.",
      },
      {
        year: 2021,
        label: "Online sessions",
        detail: "Sessions begin online before returning to in-person support.",
      },
      {
        year: 2022,
        label: "First Skills Educator",
        detail: "One Skills Educator is deployed and a pilot runs with 27 children.",
      },
      {
        year: 2026,
        label: "Ongoing support",
        detail: "After-school foundational learning continues with the centre team.",
      },
    ],
    sourceUrl: "https://www.projectsparkl.org/centres/snehghar",
    order: 1,
    accent: "#A86209",
  },
  {
    id: "shankara",
    name: "Shankara Build Pro Boys Home",
    shortName: "Shankara",
    code: "SK",
    partner: "Need Base India",
    collaborationSince: 2022,
    address: "KSRTC Quarters, Vinayak Nagar, Shanthinagar, Bengaluru 560027",
    school: "Government Higher Primary School, Shanthinagar",
    area: "Shanthinagar",
    description:
      "A boys' shelter home supported by Shankara Build Pro. Children attend the nearby government higher primary school and join SparkL's after-school programme.",
    focus: "After-school foundation learning · boys' shelter home",
    milestones: [
      {
        year: 2022,
        label: "Collaboration begins",
        detail: "The after-school programme starts for children at Shankara Build Pro Boys Home.",
      },
      {
        year: 2022,
        label: "School partnership",
        detail: "Children are enrolled at Government Higher Primary School, Shanthinagar.",
      },
      {
        year: 2026,
        label: "Ongoing classes",
        detail: "Regular after-school sessions continue with small foundational groups.",
      },
    ],
    sourceUrl: "https://www.projectsparkl.org/centres/shankara",
    order: 2,
    accent: "#2F6B54",
  },
  {
    id: "lakshya",
    name: "Lakshya Udaan Home",
    shortName: "Lakshya Udaan",
    code: "LU",
    partner: "Need Base India",
    collaborationSince: 2023,
    address:
      "9159, 1st Block, Jaya Nagar East, Mavalli B, Siddhapura Main Road, Bengaluru 560011",
    school: "Government Higher Primary School, Siddhapura",
    area: "Siddhapura",
    description:
      "A boys' shelter home that joined the programme in 2023. After-school classes began with 40 children and two Skills Educators.",
    focus: "Foundational learning at scale · boys' shelter home",
    milestones: [
      {
        year: 2023,
        label: "Collaboration begins",
        detail: "After-school classes start with 40 children and two Skills Educators.",
      },
      {
        year: 2023,
        label: "Founding educator team",
        detail: "Two educators establish Kannada, English and Maths groups.",
      },
      {
        year: 2026,
        label: "Growing cohort",
        detail: "The centre continues to run full after-school foundational groups.",
      },
    ],
    sourceUrl: "https://www.projectsparkl.org/centres/lakshya",
    order: 3,
    accent: "#5B6C9A",
  },
  {
    id: "champion",
    name: "Champion Boys Home",
    shortName: "Champion",
    code: "CH",
    partner: "Need Base India",
    collaborationSince: 2024,
    address: "Govt. Primary School, KSRP Police Ground, Koramangala, Bengaluru",
    school: "Government Primary School, KSRP Police Ground",
    area: "Koramangala",
    description:
      "A boys' shelter home under the Need Base India umbrella. Project SparkL delivers specialised, skill-based tutoring for foundational learning.",
    focus: "Skill-based tutoring · boys' shelter home",
    milestones: [
      {
        year: 2024,
        label: "Collaboration begins",
        detail: "Champion Boys Home joins the Project SparkL programme.",
      },
      {
        year: 2024,
        label: "Tutoring begins",
        detail: "Specialised skill-based tutoring starts at the Koramangala school.",
      },
      {
        year: 2026,
        label: "Ongoing support",
        detail: "The centre team continues differentiated foundational teaching.",
      },
    ],
    sourceUrl: "https://www.projectsparkl.org/centres/champion",
    order: 4,
    accent: "#8B5E3C",
  },
  {
    id: "rainbow",
    name: "Rainbow Home for Girls",
    shortName: "Rainbow",
    code: "RB",
    partner: "Need Base India",
    collaborationSince: 2024,
    address: "Govt. Higher Primary School, Jalahalli village, Bengaluru 560013",
    school: "Government Higher Primary School, Jalahalli village",
    area: "Jalahalli",
    description:
      "A girls' shelter home focused on bridging three-to-four-year gaps in functional grade levels, preparing children for secondary education.",
    focus: "Bridging functional grade gaps · girls' shelter home",
    milestones: [
      {
        year: 2024,
        label: "Collaboration begins",
        detail: "Project SparkL starts academic intervention for children at Rainbow Home.",
      },
      {
        year: 2024,
        label: "Bridging the gap",
        detail: "Educators work on three-to-four-year functional grade gaps and secondary readiness.",
      },
      {
        year: 2026,
        label: "Continuing intervention",
        detail: "Targeted foundation groups continue at the Jalahalli school.",
      },
    ],
    sourceUrl: "https://www.projectsparkl.org/centres/rainbow",
    order: 5,
    accent: "#A64D6A",
  },
  {
    id: "free-basics",
    name: "Free Basics Girls Home",
    shortName: "Free Basics",
    code: "FB",
    partner: "Need Base India",
    collaborationSince: 2024,
    address:
      "Govt. Primary Girls School, 9th Main Rd, S.R. Puram, Dayananda Nagar, Srirampura, Bengaluru 560021",
    school: "Government Primary Girls School, S.R. Puram",
    area: "S.R. Puram",
    description:
      "The newest addition to the Project SparkL umbrella. Community Skills Educators deliver after-school mathematics and language fluency sessions.",
    focus: "Community-led maths and language fluency · girls' shelter home",
    milestones: [
      {
        year: 2024,
        label: "Newest centre",
        detail: "Free Basics Girls Home is added to the Project SparkL programme.",
      },
      {
        year: 2024,
        label: "Community educators",
        detail: "Community Skills Educators begin after-school maths and language fluency.",
      },
      {
        year: 2026,
        label: "Growing programme",
        detail: "The centre continues to build foundational skills with local educators.",
      },
    ],
    sourceUrl: "https://www.projectsparkl.org/centres/free-basics-girls",
    order: 6,
    accent: "#3C7A72",
  },
];

export const CENTRE_BY_ID: Record<CentreId, Centre> = Object.fromEntries(
  CENTRES.map((centre) => [centre.id, centre]),
) as Record<CentreId, Centre>;

export const CENTRE_ORDER = CENTRES.map((centre) => centre.id);

export const CENTRE_FACTS_SOURCE = {
  label: "Project SparkL — Where We Work",
  url: "https://www.projectsparkl.org/centres",
  accessed: "December 2026",
};

export const PROGRAMME_NOTES = [
  {
    label: "Diagnosis",
    detail: "GLAD / NIMHANS battery identifies each child's actual learning level.",
  },
  {
    label: "Educator training",
    detail: "Weekly educator interactions and intensive training twice a year.",
  },
  {
    label: "Curriculum",
    detail: "Foundational Literacy and Numeracy in Kannada, English and Maths.",
  },
];
