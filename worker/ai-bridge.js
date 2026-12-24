// Requires catalog.js; integrate after validateRx.
function annotateWeeklyOils(rx,bundle,candidates){
  if(bundle.version!=="2.0")return [];
  const avoid=new Set(Array.isArray(bundle.scent_dislike)?bundle.scent_dislike:[]);
  const catalog=new Map(candidates.map(o=>[o.name,o]));
  const errors=[];
  for(const p of rx.prescriptions||[]){
    for(const o of p.oils||[]){
      const row=catalog.get(o.name),categories=row?catalogCategories(row):[];
      if(!categories.length){errors.push("候选油库香调无法确认："+String(o.name||""));continue;}
      if(categories.some(k=>avoid.has(k))){errors.push("包含用户选择避开的香调："+o.name);continue;}
      if(!row.no){errors.push("候选油库编号无法确认："+o.name);continue;}
      o.scent_categories=categories;
      o.catalog_no=String(row.no);
    }
  }
  return errors;
}
