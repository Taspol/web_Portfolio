import type { SiteContent } from "./types";

// Seed content, used until the first save from the admin page creates data/content.json.
export const DEFAULT_CONTENT: SiteContent = {
  version: 0,
  updatedAt: "1970-01-01T00:00:00.000Z",
  about: {
    headline: "Computer Engineering Student",
    paragraphs: [
      "I'm a Computer Engineering student at Chulalongkorn University with expertise spanning data science, robotics, embedded systems, and AI development. My passion lies in creating intelligent systems that bridge hardware and software innovation.",
      "Through roles as a Data Scientist at Infinitas by Krungthai, Roboticist at HiveGround, and Teaching Assistant for Embedded Systems, I've developed practical expertise in implementing AI solutions, robotic control systems, and embedded hardware design.",
    ],
  },
  education: {
    degree: "B.Eng. in Computer Engineering and Digital Technology",
    school: "Chulalongkorn University",
    note: "Expected Graduate at 2026",
    gpaLabel: "CGPA",
    gpa: "3.67",
  },
  languages: [
    { name: "Thai", level: "Native", testScore: "" },
    { name: "English", level: "Working Proficiency", testScore: "TOEIC: 725" },
    { name: "Chinese", level: "HSK3", testScore: "" },
  ],
  experiences: [
    {
      role: "Teaching Assistant - Embedded Systems",
      company: "Chulalongkorn University",
      period: "Sept – Dec 2025",
      description:
        "Guided students through hands-on lab sessions and provided technical mentorship for embedded systems final projects, helping them understand microcontroller programming and hardware design.",
      skills: ["Embedded Systems", "STM32", "Teaching", "Technical Support"],
    },
    {
      role: "Data Scientist Intern",
      company: "Infinitas by Krungthai",
      period: "May – Aug 2025",
      description:
        "Applied multi-arm bandit algorithms to automate marketing campaigns, built end-to-end proof-of-concept workflows, and developed data-driven solutions using Python and Docker.",
      skills: ["Python", "Multi-arm Bandit", "Docker", "Machine Learning"],
    },
    {
      role: "Roboticist",
      company: "HiveGround",
      period: "May – July 2024",
      description:
        "Implemented analytical inverse kinematics for a 6-DOF robotic arm and conducted comprehensive singularity and workspace analysis using RViz and Gazebo simulation environments.",
      skills: ["ROS", "Inverse Kinematics", "Python", "RViz", "Gazebo"],
    },
  ],
  projects: [
    {
      title: "CURSR-IV High Altitude Sounding Rocket",
      description:
        "3rd Place IREC 2025. Designed flight computer PCB with STM32 microcontroller and implemented airbrake control logic for precise altitude control in competition rocket.",
      tech: ["STM32", "KiCad", "Embedded C", "Control Systems"],
      github: "",
      demo: "",
      achievement: "3rd Place - IREC 2025",
    },
    {
      title: "Wild Guild - AI Travel Planner",
      description:
        "Finalist Pan-SEA AI Challenge 2025. AI-powered travel planner integrating SEA-LION LLM with RAG system using Qdrant vector database for personalized itineraries.",
      tech: ["Python", "LLM", "RAG", "Qdrant", "FastAPI"],
      github: "",
      demo: "",
      achievement: "Finalist - Pan-SEA AI Developer Challenge",
    },
    {
      title: "OFFIX - Posture Monitoring System",
      description:
        "100,000 THB TED Youth Startup. Pose estimation pipeline using BlazePose to monitor sitting posture and prevent office syndrome with real-time alerts.",
      tech: ["Python", "BlazePose", "OpenCV", "Computer Vision"],
      github: "",
      demo: "",
      achievement: "100K Baht Funding - TED Youth Startup",
    },
    {
      title: "FloodNav - Rescue Navigation System",
      description:
        "Web application analyzing satellite and drone imagery to calculate safest routes for flood rescue teams using advanced pathfinding algorithms.",
      tech: ["Python", "Computer Vision", "GIS", "React"],
      github: "",
      demo: "",
      achievement: "Finalist",
    },
    {
      title: "6-DOF Robotic Arm Control",
      description:
        "Implemented analytical inverse kinematics for robotic arm manipulation with singularity and workspace analysis visualized in RViz and Gazebo simulators.",
      tech: ["ROS", "Python", "Inverse Kinematics", "RViz", "Gazebo"],
      github: "",
      demo: "",
      achievement: "Internship Project - HiveGround Robotics",
    },
    {
      title: "School Satellite Program",
      description:
        "1st Place GISTDA 2024. Developed satellite systems and ground station software for educational satellite competition, winning national championship.",
      tech: ["Embedded Systems", "RF Communication", "Python"],
      github: "",
      demo: "",
      achievement: "1st Place - GISTDA School Satellite 2024",
    },
  ],
  awards: [
    {
      title: "1st Place",
      event: "GISTDA School Satellite Competition 2024",
      description: "National championship in satellite systems development",
      image: "/certificates/school-satellite.png",
    },
    {
      title: "1st Place",
      event: "Digital Youth Network Thailand - HackThailand 2023",
      description: "First place winner receiving 100,000 Baht grant for innovative digital solution",
      image: "/certificates/hackathailand2023.png",
    },
    {
      title: "3rd Place",
      event: "International Rocket Engineering Competition (IREC) 2025",
      description: "International competition with CURSR-IV rocket team",
      image: "/experience/irec-competition.JPG",
    },
    {
      title: "Finalist",
      event: "Pan-SEA AI Singapore Developer Challenge 2025",
      description: "Regional AI development competition with Wild Guild project",
      image: "/certificates/pan-sea.png",
    },
    {
      title: "100,000 THB Funding",
      event: "TED Youth Startup Grant",
      description: "Seed funding for OFFIX posture monitoring system",
      image: "/certificates/tedfund.png",
    },
    {
      title: "Chulalongkorn University Academic Honor",
      event: "Academic Excellence Award",
      description: "Recognition for outstanding academic performance",
      image: "/certificates/chula-academic-honor.png",
    },
    {
      title: "Amateur Radio License",
      event: "Licensed Radio Operator Certification",
      description: "Professional amateur radio communication certification",
      image: "/certificates/amateur-radio.png",
    },
    {
      title: "AWS Academy Cloud Foundations",
      event: "Cloud Computing Certification",
      description: "AWS cloud platform and services certification",
      image: "/certificates/aws-academy-cloud.png",
    },
  ],
  skills: [
    { title: "Programming Languages", description: "Python, SQL, C/C++, Java, TypeScript, JavaScript", icon: "code" },
    { title: "AI & Machine Learning", description: "PyTorch, TensorFlow, scikit-learn, OpenCV, MediaPipe, Hugging Face", icon: "brain" },
    { title: "Data Science", description: "NumPy, Pandas, PySpark, Plotly, Matplotlib, Streamlit, Jupyter Notebooks, Google Sheet", icon: "chart" },
    { title: "Developer Tools", description: "VS Code, Git/GitHub, Docker, Next.js, Express.js, Generative AI, MiniConda, uv, pnpm", icon: "settings" },
    { title: "Cloud & Databases", description: "Amazon Cloud, Google Cloud, Alibaba Cloud, MongoDB, PostgreSQL, Qdrant", icon: "cloud" },
    { title: "Embedded Systems", description: "STM32CubeIDE, PlatformIO, KiCad, ArduinoIDE, MQTT Broker, STM32, ESP32, Jetson Nano", icon: "robot" },
    { title: "Soft Skills", description: "Eager to learn new things, Persistent and resilient, Responsible and reliable", icon: "star" },
    { title: "Coursework", description: "Computer Programming, Computer Engineering Mathematics, Intro to Data Science, Embedded System, Software Engineering, AI/ML, Networks", icon: "school" },
    { title: "Areas of Interest", description: "Data Science, Data Engineer, Networks, IoT System, DevOps, Robotics", icon: "bulb" },
  ],
  cv: {
    url: "/certificates/Taspol_CV.pdf",
    downloadName: "Taspol_Sawasdee_CV.pdf",
  },
};
