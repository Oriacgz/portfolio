export const about={
  name:'Apoorva Puranik', role:'Full-stack developer',
  email:'papoorva25@email.com', resume:import.meta.env.BASE_URL+'Apoorva_Puranik_Resume.pdf',
  links:[{label:'GitHub',href:'https://github.com/Oriacgz'},
    {label:'LinkedIn',href:'https://www.linkedin.com/in/apoorva-puranik-62702b273/'}],
  intro:['I build web applications and backend services in Rust, Python and JavaScript.',
    'At IntelliConnectQ Analytics, I optimized five Rust API endpoints and reduced average latency under peak load by 18%.'],
  journal:[
    {title:'2025 / Smart India Hackathon',text:'National finalist for IP-based attack detection.'},
    {title:'2025 / IntelliConnectQ Analytics',text:'I worked with frontend developers to integrate and troubleshoot Rust services.'},
    {title:'2023-2027 / A.P. Shah Institute of Technology',text:'BE in Information Technology, Thane.'}
  ]
}
export const skills=[
  ['Languages','Rust','{}','I used Axum to build and optimize REST endpoints.'],
  ['Languages','Python','>>','I analyzed HTTP traffic in AURA and built the HistoFacts API.'],
  ['Languages','JavaScript','JS','I built dashboards and approval workflows for ReimburseFlow.'],
  ['Languages','Java','()','Oracle Java Fundamentals, 2024.'],
  ['Languages','SQL','<>','I used PostgreSQL to store quiz and reimbursement records.'],
  ['Web','React','*','I built seven role-specific dashboards for ReimburseFlow.'],
  ['Web','Node.js / Express','=>','I built a multi-stage approval workflow with role-based access.'],
  ['Web','FastAPI','/','HistoFacts uses WebSockets for live quizzes.'],
  ['Web','Django REST','[]','I connected the AURA traffic analysis pipeline to its dashboard.'],
  ['Data and delivery','PostgreSQL / MongoDB','::','I managed application data and documents for ReimburseFlow.'],
  ['Data and delivery','Redis / BullMQ','~','I queued reimbursement email notifications.'],
  ['Data and delivery','Docker / Nginx','#','I packaged HistoFacts services behind an API gateway.'],
  ['Data and delivery','GitHub Actions','+','I added continuous integration to HistoFacts.']
].map(([group,name,icon,example])=>({group,name,icon,example}))
export const projects=[
  {slug:'histofacts',name:'HistoFacts',icon:'[?]',summary:'History lessons, study notes and live multiplayer quizzes.',
   steps:['Choose a topic','Generate study notes','Join a live quiz'],problem:'Students need a way to practice what they just read.',
   contribution:'I built a React and FastAPI platform that generates study materials and quizzes.',
   challenge:'Keeping players in sync during a live quiz required WebSockets and asynchronous database operations.',
   outcome:'32 backend and 11 frontend tests passed.',tools:'React / FastAPI / PostgreSQL / Docker',source:'https://github.com/Oriacgz/HistoFacts'},
  {slug:'reimburseflow',name:'ReimburseFlow',icon:'[$]',summary:'Expense approvals and budget tracking for 150+ users.',
   steps:['Submit a claim','Review documentation','Notify the applicant'],problem:'Claims move through several approval stages.',
   contribution:'I built seven dashboards with live status, budgets and audit logs.',
   challenge:'Each role needs different permissions. I used role-based access and moved notifications into background jobs.',
   outcome:'Automated approvals and notifications for over 150 active users.',tools:'React / Express / Redis / BullMQ',source:'https://github.com/Aspira-2k25/ReimburseFlow'},
  {slug:'aura',name:'AURA',icon:'[!]',summary:'A network traffic analysis dashboard for Smart India Hackathon.',
   steps:['Import traffic','Classify patterns','Review findings'],problem:'Analysts need context to prioritize unusual HTTP traffic.',
   contribution:'I built a four-layer analysis pipeline and a dashboard with severity indicators.',
   challenge:'The dashboard needs to explain individual findings across different capture formats.',
   outcome:'The system flags 19+ categories and refreshes every five seconds.',tools:'Python / Django REST / React / BERT',source:'https://github.com/ez4cybersec/Project-Aura'},
  {slug:'portfolio',name:'Seasonal portfolio',icon:'[*]',summary:'The interactive ASCII landscape you are exploring.',
   steps:['Read local time','Draw the landscape','Explore the lake'],problem:'Keep the portfolio readable while the scenery changes.',
   contribution:'I paired an ASCII character grid with accessible HTML navigation.',
   challenge:'Zooming made characters lose definition. The camera now pans vertically at a fixed scale.',
   outcome:'Twelve landscapes share one scroll journey and a seasonal radio.',tools:'TypeScript / React / Canvas',source:''}
]
