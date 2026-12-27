export const about={
  name:'Apoorva Puranik', role:'Full-stack developer',
  headline:'I build software that clears up slow, messy work.',
  introduction:"Hi, I'm Apoorva, a final-year IT student at A.P. Shah Institute of Technology, Thane. I'm especially interested in backend engineering and AI. When I'm not coding, I edit videos in Adobe After Effects for fun. I'm looking for software engineering internships and graduate roles.",
  email:'papoorva25@email.com', resume:import.meta.env.BASE_URL+'Apoorva_Puranik_Resume.pdf',
  links:[{label:'GitHub',href:'https://github.com/Oriacgz'},
    {label:'LinkedIn',href:'https://www.linkedin.com/in/apoorva-puranik-62702b273/'}]
}

export const projects=[
  {slug:'reimburseflow',name:'ReimburseFlow',headline:'Killing the paper trail.',
   problem:'Students lost receipts and had to queue at the accounts desk to check on a claim.',
   summary:'Students submit receipts online and track each approval through to Accounts.',
   built:'I built separate dashboards for applicants and reviewers. A student can upload a receipt, the department head and principal can review it, and Accounts receives the approved claim automatically.',
   challenge:'Only the right reviewer can approve a claim at each stage. I used role-based permissions for approvals and queued emails separately so reviewers could continue while notifications were sent.',
   result:'150+ active users, 7 dashboards and audit logs for every stage.',
   tags:['React','Express','PostgreSQL','MongoDB','Redis','BullMQ'],
   steps:['Submit','HOD','Principal','Accounts'],source:'https://github.com/Aspira-2k25/ReimburseFlow'},
  {slug:'distill',name:'Distill',headline:'Never lose a great AI conversation.',
   problem:'Starting a new chat often means digging through an old one to find the decisions that matter.',
   summary:'This Chrome and Brave extension saves selected messages or turns them into context for a new chat.',
   built:'I built a side panel for Claude, ChatGPT, Gemini and Copilot. Users can select messages, save them as Markdown or PDF, or condense a long conversation into a brief they can reuse.',
   challenge:'Each site stores messages differently on the page. Distill uses a separate reader for each site and keeps the selection and export steps the same. If a page changes and a reader fails, the extension reports the problem.',
   result:'182 unit tests and 22 end-to-end tests.',
   tags:['Chrome','Brave','Manifest V3'],steps:['Load','Select','Export or Compact'],source:'https://github.com/Oriacgz/Distill'},
  {slug:'histofacts',name:'HistoFacts',headline:'History you can play.',
   problem:'Reading history is easy to forget.',
   summary:'Explore a 3D monument, make AI study notes and challenge friends to a live quiz.',
   built:'I built a history app where students can explore landmarks like the Taj Mahal from different angles, create study notes with local AI and test themselves alone or with friends.',
   challenge:'Everyone in a live quiz needs to see the same game state. I used WebSockets to send updates to connected players and asynchronous database operations to keep the server responsive.',
   result:'Study notes, 3D monuments and live quizzes in one app.',
   tags:['React','FastAPI','PostgreSQL','WebSockets','Docker'],steps:[],source:'https://github.com/Oriacgz/HistoFacts'},
  {slug:'aura',name:'AURA',headline:'Finding attacks in web traffic.',
   problem:'An unusual web request can be harmless. Analysts need to see why it was flagged before deciding how to respond.',
   summary:'AURA checks web traffic for 19+ attack categories and shows analysts why a request looks suspicious.',
   built:'I built a pipeline that checks traffic against rules and machine learning models. The dashboard shows the severity of each finding and suggests how to respond.',
   challenge:'Analysts can upload network captures or CSV files. To explain a warning across different file formats, the dashboard highlights the parts of the request that triggered it.',
   result:'Built for SIH 2025, where our team was a National Finalist.',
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
 Jenkins:[''],
 GCP:[''],
 Vercel:['Web builds, previews and deployments.'],
 Postman:[''],
 DSA:[''],
 OOP:[''],
 DBMS:['Database management systems for storing and querying data. Oracle DBMS Fundamentals, 2024.']
}
