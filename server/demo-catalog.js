export function addDemoCatalog(state) {
  const examples=[
    {id:'demo-data',title:'Les bases de la Data Science',domain:'Informatique',specialty:'Data Science',trainerId:'demo-t2',trainer:'Sara Benali',minutes:150,price:320,topics:['Explorer les données','Visualiser les résultats']},
    {id:'demo-project',title:'Gestion de projet agile',domain:'Management',specialty:'Gestion de projets',trainerId:'demo-t3',trainer:'Youssef Karim',minutes:180,price:280,topics:['Principes de l’agilité','Organiser un sprint']},
    {id:'demo-ai',title:'Introduction à l’intelligence artificielle',domain:'Informatique',specialty:'Intelligence artificielle',trainerId:'demo-t4',trainer:'Nadia Amrani',minutes:120,price:350,topics:['Comprendre les modèles','Cas pratiques']}
  ];
  for (const e of examples) {
    if (state.modules.some(m => m.id===e.id)) continue;
    if (!state.trainers.some(t => t.id===e.trainerId)) state.trainers.push({id:e.trainerId,name:e.trainer,email:e.trainer.toLowerCase().replaceAll(' ','.')+'@example.test',phone:'0600000000',qualifications:'Formatrice / formateur',specialty:e.specialty,status:'approved'});
    state.modules.push({id:e.id,title:e.title,description:'Découvrez les notions essentielles et mettez-les en pratique à travers '+e.topics.map(t => t.toLowerCase()).join(' et ')+'.',domain:e.domain,specialty:e.specialty,trainerId:e.trainerId,status:'approved',
      chapters:[{title:'Programme',items:e.topics.map(title => ({title,minutes:e.minutes/2}))}]});
    const start=new Date(Date.now()+(examples.indexOf(e)+3)*86400000);
    state.sessions.push({id:e.id+'-session',moduleId:e.id,start:start.toISOString(),end:new Date(start.getTime()+e.minutes*60000).toISOString(),minutes:e.minutes,price:e.price,mode:'both',capacity:20,chapters:[0]});
  }
  return state;
}
