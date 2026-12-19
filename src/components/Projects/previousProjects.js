import JsonCodeEditorLogo from '../../assets/work_logo/json.png';
import StoreRatingLogo from '../../assets/work_logo/storerating.png';
import AdminPortalLogo from '../../assets/work_logo/adminportal.png';
import OchiLogo from '../../assets/work_logo/Ochi.png';
import HungryLogo from '../../assets/work_logo/hungryfood.png';
import MusicLogo from '../../assets/work_logo/music.png';
import FreshJuiceLogo from '../../assets/work_logo/freshjuice.png';
import SanskarDhaniGarbaLogo from '../../assets/work_logo/sanskardhani-garba.png';
import IlikaLogo from '../../assets/work_logo/ilika.png';
import IndustrialMachineryLogo from '../../assets/work_logo/mm.png';
import BizCoreLogo from '../../assets/work_logo/bizcore.png';

// Original portfolio projects, retained alongside the latest work.
const originalProjects = [
      {
        id: 9,
        title: "Industrial Machinery Management & Maintenance System",
        description:
        "Developed a SaaS-based machinery management system to handle machines of all scales, featuring AMC tracking, maintenance scheduling, and real-time monitoring through a centralized dashboard.",
        image: IndustrialMachineryLogo,
        tags: ["JavaScript", "Next.js", "Node.js", "Firebase", "Render", "MongoDB", "Tailwind CSS", "JWT"],
        github: "",
        webapp: "https://machinarymanagement.web.app/",
      },
      {
        id: 10,
        title: "Multi-Industry Business Management Platform (SaaS)",
        description:
        "Developed a scalable SaaS platform enabling businesses across multiple industries (Gym, Salon, Retail, Restaurant, Manufacturing, and Medical) to manage operations, including customer handling, appointments, inventory, billing, and analytics through a unified dashboard.",
        image: BizCoreLogo,
        tags: ["JavaScript", "Next.js", "Node.js", "Firebase", "Render", "REST APIs", "MongoDB", "JWT"],
        github: "",
        webapp: "https://mibmsaas.web.app/",
      },
    {
      id: 0,
      title: "SanskarDhani Garba",
      description:
      "A full-stack event management platform for Garba Utsav 2025 featuring ticket booking, QR-based ticket verification, secure payment integration, user authentication, and an admin dashboard for managing events, attendees, and real-time analytics.",
      image: SanskarDhaniGarbaLogo,
      tags: ["React JS", "Node.js", "MongoDB", "Express", "Payment Gateway", "QR Code"],
      github: "https://github.com/JayGupta930",
      webapp: "https://sanskardhanigarba.in/",
    },
    {
      id: 1,
      title: "Ilika.Earth",
      description: "A modern, responsive frontend platform promoting cloud sustainability and environmental awareness. Built with Next.js and Tailwind CSS, it delivers a seamless user experience while showcasing eco-friendly cloud computing practices, carbon footprint reduction strategies, and sustainable technology solutions.",
      image: IlikaLogo,
      tags: ["Next JS", "Tailwind CSS", "JavaScript", "HTML", "CSS"],
      github: "https://github.com/JayGupta930/ilika_earth",
      webapp: "https://ilika.earth/",
    },
    {
      id: 2,
      title: "Store Rating",
      description:
      "A full-stack web application built with React.js and Supabase that allows users to register, log in, and rate stores. The platform supports three roles.......",
       image: StoreRatingLogo,
      tags: ["React JS", "Supabase", "Postgres", "HTML", "CSS", "JavaScript"],
      github: "https://github.com/JayGupta930/store_rating",
      webapp: "https://store-rating930.web.app/home",
    },
    {
      id: 3,
      title: "Admin Portal",
      description:
      "A dedicated admin portal developed using React for managing a single medical device. The portal provides a clean and user-friendly interface to monitor device data, manage settings, and ensure smooth operation, tailored specifically for streamlined control and maintenance.",
       image: AdminPortalLogo,
      tags: ["React JS", "API", "Supabase", "HTML", "CSS", "JavaScript"],
      github: "https://github.com/JayGupta930/uropine_admin_portal",
      webapp: "https://console.uropine.ruralsurgery.in/",
    },
    {
      id: 4,
      title: "Ochi",
      description:
      "A visually-rich, high-fidelity clone of the Ochi.Design website, crafted using modern frontend tools React, Tailwind CSS, Framer Motion, and Locomotive Scroll. This clone replicates smooth transitions, scroll-based animations, and an elegant layout inspired by the original site.",
       image: OchiLogo,
      tags: ["React JS", "Framer Motion", "Locomotive", "HTML", "CSS", "JavaScript"],
      github: "https://github.com/JayGupta930/ochi",
      webapp: "https://designochi.web.app/",
    },
    {
      id: 5,
      title: "json_code_editor",
      description:
      "A powerful, modern web-based JSON editor built using React. With intuitive features and real-time feedback, the JSON Code Editor allows users to seamlessly write, upload, validate, format, visualize, and share JSON data — all in one place.",
      image: JsonCodeEditorLogo,
      tags: ["HTML", "CSS", "JavaScript", "React JS", "API"],
      github: "https://github.com/JayGupta930/json_code_editor",
      webapp: "https://json-code-editor.web.app/",
    },
    {
      id: 6,
      title: "UI of Music Web App",
      description:
      "Stream top albums, discover artists, enjoy podcasts, and vibe to playlists made just for you.",
       image: MusicLogo,
      tags: ["Figma"],
      github: "https://www.figma.com/@Jay930",
      webapp: "https://www.figma.com/@Jay930",
    },
    {
      id: 7,
      title: "UI of Food Delivery App",
      description:
      "Search nearby restaurants, pick your favorite dishes, and enjoy fast delivery right to your door. Deliciousness made easy!",
       image: HungryLogo,
      tags: ["Figma"],
      github: "https://www.figma.com/@Jay930",
      webapp: "https://www.figma.com/@Jay930",
    },
    {
      id: 8,
      title: "UI of Fresh Juice Web App",
      description:
      "From orchard to glass — discover refreshing, natural juices packed with flavor and goodness. Taste the zest of life with every sip!",
       image: FreshJuiceLogo,
      tags: [ "Figma"],
      github: "https://www.figma.com/@Jay930",
      webapp: "https://www.figma.com/@Jay930",
    },
    ];

export const previousProjects = originalProjects.map(({ tags, webapp, ...project }) => ({
  ...project,
  id: `previous-${project.id}`,
  technologies: tags,
  liveUrl: webapp,
  category: tags.includes("Figma") ? "UI/UX Design" : tags.includes("SaaS") || [9, 10].includes(project.id) ? "SaaS / Management System" : "Web Development",
  featured: false,
}));
