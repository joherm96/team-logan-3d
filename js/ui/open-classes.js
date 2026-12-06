export function syncOpenClasses(doc){
if(!(doc&&doc.body&&doc.body.classList&&doc.querySelector))return;
const q=(s)=>!!doc.querySelector(s);
doc.body.classList.toggle("card-open",q("#lm-card:not([hidden]), #dialogue:not([hidden]), #help-card:not([hidden])"));
doc.body.classList.toggle("talk-open",q("#dialogue:not([hidden])"));
doc.body.classList.toggle("help-open",q("#help-card:not([hidden])"));
}
