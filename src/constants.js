import htmlLogo from './assets/tech_logo/html.png';
import cssLogo from './assets/tech_logo/css.png';
import javascriptLogo from './assets/tech_logo/javascript.png';
import reactjsLogo from './assets/tech_logo/reactjs.png';
import nextjsLogo from './assets/tech_logo/nextjs.png';
import tailwindcssLogo from './assets/tech_logo/tailwindcss.png';
import materialuiLogo from './assets/tech_logo/materialui.png';
import bootstrapLogo from './assets/tech_logo/bootstrap.png';
import nodejsLogo from './assets/tech_logo/nodejs.png';
import expressjsLogo from './assets/tech_logo/express.png';
import mysqlLogo from './assets/tech_logo/mysql.png';
import mongodbLogo from './assets/tech_logo/mongodb.png';
import firebaseLogo from './assets/tech_logo/firebase.png';
import cLogo from './assets/tech_logo/c.png';
import cppLogo from './assets/tech_logo/cpp.png';
import javaLogo from './assets/tech_logo/java.png';
import pythonLogo from './assets/tech_logo/python.png';
import gitLogo from './assets/tech_logo/git.png';
import githubLogo from './assets/tech_logo/github.png';
import vscodeLogo from './assets/tech_logo/vscode.png';
import postmanLogo from './assets/tech_logo/postman.png';
import ilikaEarthLogo from './assets/exp_logo/ilika.png';
import figmaLogo from './assets/tech_logo/figma.png';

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
      { name: 'React JS', logo: reactjsLogo },
      { name: 'Next JS', logo: nextjsLogo },
      { name: 'Tailwind CSS', logo: tailwindcssLogo },
      { name: 'Material UI', logo: materialuiLogo },
      { name: 'Bootstrap', logo: bootstrapLogo },
    ],
  },
  {
    title: 'Backend',
    skills: [
      { name: 'Node JS', logo: nodejsLogo },
      { name: 'Express JS', logo: expressjsLogo },
      { name: 'MySQL', logo: mysqlLogo },
      { name: 'MongoDB', logo: mongodbLogo },
      { name: 'Firebase', logo: firebaseLogo },
    ],
  },
  {
    title: 'Languages',
    skills: [
      { name: 'C', logo: cLogo },
      { name: 'C++', logo: cppLogo },
      { name: 'Java', logo: javaLogo },
      { name: 'Python', logo: pythonLogo },
      { name: 'JavaScript', logo: javascriptLogo },
    ],
  },
  {
    title: 'Tools',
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

// GitHub Years for contribution graph
export const GithubYears = [2025, 2024];

// Site Configuration
export const SiteConfig = {
  user: {
    socials: {
      githubUserId: "JayGupta930"
    }
  }
};
  