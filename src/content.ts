export const about={
  name:'Apoorva Puranik', role:'Full-stack developer',
  email:'papoorva25@email.com', resume:import.meta.env.BASE_URL+'Apoorva_Puranik_Resume.pdf',
  links:[{label:'GitHub',href:'https://github.com/Oriacgz'},
    {label:'LinkedIn',href:'https://www.linkedin.com/in/apoorva-puranik-62702b273/'}]
}

export const projects=[
  {slug:'reimburseflow',name:'ReimburseFlow',headline:'Killing the paper trail.',
   problem:'Receipts went missing and applicants could not see where claims were waiting.',
   built:'I built role-based portals that move each claim from submission through approval.',
   challenge:'Each reviewer needs different permissions. I used role-based access and queued email notifications so reviews could continue while messages were sent.',
   result:'150+ active users, 7 dashboards and audit logs for every stage.',
   tags:['React','Express','PostgreSQL','MongoDB','Redis','BullMQ'],
   steps:['Submit','HOD','Principal','Accounts'],source:'https://github.com/Aspira-2k25/ReimburseFlow'},
  {slug:'distill',name:'Distill',headline:'Never lose a great AI conversation.',
   problem:'Long AI chats are hard to save, search and reuse in a new conversation.',
   built:'I built a Chrome and Brave extension that exports chats from Claude, ChatGPT, Gemini and Copilot or compacts them into reusable context.',
   challenge:'The four platforms structure their chats differently. Distill gives users the same selection and export workflow across all four.',
   result:'182 unit tests and 22 end-to-end tests.',
   tags:['Chrome','Brave','Manifest V3'],steps:['Load','Select','Export or Compact'],source:'https://github.com/Oriacgz/Distill'},
  {slug:'histofacts',name:'HistoFacts',headline:'History you can play.',
   problem:'Students need a way to practice what they just read.',
   built:'I combined 3D monuments, AI study notes and live multiplayer quizzes in one history app.',
   challenge:'To keep players in sync during live quizzes, I used WebSockets and asynchronous database operations.',
   result:'32 backend and 11 frontend tests passed.',
   tags:['React','FastAPI','PostgreSQL','WebSockets','Docker'],steps:[],source:'https://github.com/Oriacgz/HistoFacts'},
  {slug:'aura',name:'AURA',headline:'Finding attacks in web traffic.',
   problem:'Analysts need to understand which unusual HTTP requests deserve attention.',
   built:'For SIH 2025, I built a layered detection pipeline covering 19+ attack categories and a dashboard that highlights severity.',
   challenge:'The dashboard needs to explain findings from PCAP, PCAPNG and CSV files in a consistent way.',
   result:'The dashboard flags 19+ attack categories and refreshes every five seconds.',
   tags:['Python','Django REST','BERT'],steps:[],source:'https://github.com/ez4cybersec/Project-Aura'}
] as const
export type Project=typeof projects[number]

export const inventory=[
  ['Languages',['Rust','Python','JavaScript','Java','SQL','HTML/CSS']],
  ['Frameworks',['React','Node.js','Express','FastAPI','Django REST']],
  ['Data',['PostgreSQL','MongoDB','Redis']],
  ['Delivery',['Docker','Git','GitHub Actions','Jenkins','GCP','Vercel','Postman']],
  ['Foundations',['DSA','OOP','DBMS']]
] as const
export type Skill=typeof inventory[number][1][number]
export const skills:Record<Skill,readonly [string,Project['slug']?]>={
 Rust:['I optimized REST APIs with Rust and Axum at IntelliConnectQ Analytics.'],
 Python:['I built the history study API and analyzed HTTP traffic in AURA.','histofacts'],
 JavaScript:['I built dashboards and approval workflows for expense claims.','reimburseflow'],
 Java:['Oracle Java Fundamentals, 2024.'],
 SQL:['I used PostgreSQL to store quizzes and reimbursement records.','histofacts'],
 'HTML/CSS':['Semantic page structure and responsive layouts for the web.'],
 React:['I built seven dashboards for different roles.','reimburseflow'],
 'Node.js':['The runtime behind the expense approval workflow.','reimburseflow'],
 Express:['I used role-based access to route claims between reviewers.','reimburseflow'],
 FastAPI:['I used WebSockets to keep players in sync during quizzes.','histofacts'],
 'Django REST':['I connected the traffic analysis pipeline to its dashboard.','aura'],
 PostgreSQL:['I stored study materials and quiz records.','histofacts'],
 MongoDB:['Document storage for the expense workflow.','reimburseflow'],
 Redis:['I queued email notifications with BullMQ.','reimburseflow'],
 Docker:['I packaged services behind an API gateway.','histofacts'],
 Git:['Version control for tracking changes and reviewing code.'],
 'GitHub Actions':['I added continuous integration to the history platform.','histofacts'],
 Jenkins:['Build pipelines for testing and delivering changes.'],
 GCP:['Cloud infrastructure for running applications and services.'],
 Vercel:['Web builds, previews and deployments.'],
 Postman:['Sending requests and inspecting API responses.'],
 DSA:['Data structures and algorithms for organizing and processing information.'],
 OOP:['Object-oriented programming for modeling behavior and state.'],
 DBMS:['Database management systems for storing and querying data. Oracle DBMS Fundamentals, 2024.']
}
