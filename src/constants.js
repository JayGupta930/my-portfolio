// Technology logos: Devicon (MIT), trimmed to the artwork and balanced to a shared 40px height.
import htmlLogo from './assets/tech_logo/html.svg';
import cssLogo from './assets/tech_logo/css.svg';
import javascriptLogo from './assets/tech_logo/javascript.svg';
import reactjsLogo from './assets/tech_logo/reactjs.svg';
import nextjsLogo from './assets/tech_logo/nextjs.svg';
import tailwindcssLogo from './assets/tech_logo/tailwindcss.svg';
import materialuiLogo from './assets/tech_logo/materialui.svg';
import bootstrapLogo from './assets/tech_logo/bootstrap.svg';
import nodejsLogo from './assets/tech_logo/nodejs.svg';
import expressjsLogo from './assets/tech_logo/express.svg';
import mysqlLogo from './assets/tech_logo/mysql.svg';
import mongodbLogo from './assets/tech_logo/mongodb.svg';
import firebaseLogo from './assets/tech_logo/firebase.svg';
import cLogo from './assets/tech_logo/c.svg';
import cppLogo from './assets/tech_logo/cpp.svg';
import javaLogo from './assets/tech_logo/java.svg';
import pythonLogo from './assets/tech_logo/python.svg';
import gitLogo from './assets/tech_logo/git.svg';
import githubLogo from './assets/tech_logo/github.svg';
import vscodeLogo from './assets/tech_logo/vscode.svg';
import postmanLogo from './assets/tech_logo/postman.svg';
import ilikaEarthLogo from './assets/exp_logo/ilika.png';
import figmaLogo from './assets/tech_logo/figma.svg';

//  Education Section Logo's
import SsipmtLogo from './assets/edu_logo/ssipmt.jpg';
import RamanUniversityLogo from './assets/edu_logo/cvraman.png';
import NationalPublicSchoolLogo from './assets/edu_logo/national.jpg';
import SaraswatiVidhyaMandirLogo from './assets/edu_logo/shishumandir.jpg';

export const SkillsInfo = [
  {
    title: 'Frontend',
    skills: [
      { name: 'HTML', logo: htmlLogo },
      { name: 'CSS', logo: cssLogo },
      { name: 'JavaScript', logo: javascriptLogo },
      { name: 'React.js', logo: reactjsLogo },
      { name: 'Next.js', logo: nextjsLogo },
      { name: 'Tailwind CSS', logo: tailwindcssLogo },
      { name: 'Material UI', logo: materialuiLogo },
      { name: 'Bootstrap', logo: bootstrapLogo },
    ],
  },
  {
    title: 'Backend',
    skills: [
      { name: 'Node.js', logo: nodejsLogo },
      { name: 'Express.js', logo: expressjsLogo },
      { name: 'MySQL', logo: mysqlLogo },
      { name: 'MongoDB', logo: mongodbLogo },
      { name: 'Firebase', logo: firebaseLogo },
    ],
  },
  {
    title: 'Programming Languages',
    skills: [
      { name: 'C', logo: cLogo },
      { name: 'C++', logo: cppLogo },
      { name: 'Java', logo: javaLogo },
      { name: 'Python', logo: pythonLogo },
      { name: 'JavaScript', logo: javascriptLogo },
    ],
  },
  {
    title: 'Development Tools',
    skills: [
      { name: 'Git', logo: gitLogo },
      { name: 'GitHub', logo: githubLogo },
      { name: 'VS Code', logo: vscodeLogo },
      { name: 'Postman', logo: postmanLogo },
      // { name: 'Compass', logo: mcLogo },
      // { name: 'Vercel', logo: vercelLogo },
      // { name: 'Netlify', logo: netlifyLogo },
      { name: 'Figma', logo: figmaLogo },
    ],
  },
];

  export const experiences = [
    {
      id: 1,
      img: ilikaEarthLogo,
      role: "Full Stack Developer",
      company: "Ilika Greentech Pvt. Ltd.",
      date: "June 2026 - Present",
      desc: "Developed and maintained full-stack sustainability management applications using React.js, Next.js, Node.js, and MongoDB. Implemented data collection, unit conversion, analytics, dashboards, and reporting modules, integrating frontend interfaces with backend APIs. Built scalable features and improved existing application workflows based on business requirements.",
      skills: [
        "React.js",
        "Next.js",
        "Node.js",
        "MongoDB",
        "API Integration",
        "Data Analytics",
        "Dashboard Development",
      ],
    },
    {
      id: 0,
       img: ilikaEarthLogo,
      role: "Full Stack Web Developer Intern",
      company: "Ilika.Earth",
      date: "August 2025 - May 2026",
      desc: "Developed and maintained responsive, user-friendly web applications to support the company's environmental and sustainability initiatives. Collaborated with cross-functional teams to design and implement scalable features using modern web technologies like React.js, Next.js, Node.js, Tailwind CSS.",
      skills: [
        "React.js",
        "Next.js",
        "Node.js",
        "Tailwind CSS",
        "JavaScript",
        "HTML",
        "CSS",
        "Web Development",
        "Responsive Design",
        "Team Collaboration",
      ],
    },
  ];
  
  export const education = [
    {
      id: 0,
      img: SsipmtLogo,
      school: "SSIPMT, Raipur",
      date: "Oct 2022 - July 2026",
      grade: "7.81 CGPA",
      desc: "Bachelor of Technology in Computer Science and Engineering (B.Tech CSE) at SSIPMT, Raipur is a professional engineering program focused on the study of computer systems, programming, software development, data structures, algorithms, and emerging technologies like AI and machine learning. The program aims to build strong technical and analytical skills essential for a career in the software and IT industry.",
      degree: "Bachelor of Technology in (CSE) - B.tech(CSE)",
    },
    {
      id: 1,
       img: RamanUniversityLogo,
      school: "SSCE Computer Center, Wadrafnagar",
      date: "Sept 2018 - Aug 2021",
      grade: "73.2%",
      desc: "Diploma in Computer Applications (DCA) is a short-term program that provides foundational knowledge in computer and IT applications. It covers essential topics such as Microsoft Office tools, internet basics, computer fundamentals, database management, programming languages, and software development. This course is ideal for individuals looking to enhance their computer skills for professional or academic growth.",
      degree: "Diploma in Computer Applications - DCA",
    },
    // {
    //   id: 2,
    //    img: NationalPublicSchoolLogo,
    //   school: "Vatsalya Public School Govardhan, Mathura",
    //   date: "Apr 2017 - March 2018",
    //   grade: "78%",
    //   desc: "I completed my class 12 education from Vatsalya Public School, Govardhan, under the CBSE board, where I studied Physics, Chemistry, and Mathematics (PCM) with Computer Science.",
    //   degree: "CBSE(XII) - PCM ",
    // },
    // {
    //   id: 3,
    //   img: SaraswatiVidhyaMandirLogo,
    //   school: "Vatsalya Public School Govardhan, Mathura",
    //   date: "Apr 2015 - March 2016",
    //   grade: "87.5%",
    //   desc: "I completed my class 10 education from Vatsalya Public School, Govardhan, under the CBSE board, where I studied Science with Computer.",
    //   degree: "CBSE(X), Science with Computer Application",
    // },
  ];
  
export { projects } from "./components/Projects/projectData";

// Keep the contribution graph current as new years begin.
const firstGithubYear = 2024;
export const GithubYears = Array.from(
  { length: Math.max(1, new Date().getFullYear() - firstGithubYear + 1) },
  (_, index) => new Date().getFullYear() - index,
);

// Site Configuration
export const SiteConfig = {
  user: {
    socials: {
      githubUserId: "JayGupta930"
    }
  }
};
  
