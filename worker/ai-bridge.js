// Apply this helper before handlePrescribe, then append its errors to validateRx(rx,bundle).
// For weekly reports, match returned names to the actual candidate rows from D1.
// Legacy callers retain their original behavior.
function annotateWeeklyOils(rx, bundle, candidates) {
  if (bundle.version !== "2.0") return [];
  const alias={citrus:"citrus",floral:"floral",herbal:"herbal",green:"herbal",minty:"herbal",camphor:"herbal",woody:"woody",spicy:"spicy",resin:"resin",earthy:"resin"};
  const avoid=new Set(Array.isArray(bundle.scent_dislike)?bundle.scent_dislike:[]);
  const catalog=new Map(candidates.map(o=>[o.name,o.scents]));
  const errors=[];
  for(const p of rx.prescriptions||[]) {
    for(const o of p.oils||[]) {
      let scents;
      try { scents=JSON.parse(catalog.get(o.name)); } catch {}
      if(!Array.isArray(scents)||!scents.length||scents.some(x=>!Object.hasOwn(alias,x))) {
        errors.push("候选油库香调无法确认："+String(o.name||""));
        continue;
      }
      const categories=[...new Set(scents.map(x=>alias[x]))];
      if(categories.some(x=>avoid.has(x))) {
        errors.push("包含用户选择避开的香调："+o.name);
        continue;
      }
      o.scent_categories=categories;
    }
  }
  return errors;
}
// Integration: after const errs = validateRx(rx, bundle);
// errs.push(...annotateWeeklyOils(rx, bundle, cand.oils));
// A weekly manual_review=true is triaged T1 after T0 keyword check, before T1 keywords.
