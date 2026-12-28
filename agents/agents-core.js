/* Agents+bots core: spec generator + universal maker. Browser+Node. */
(function(g){'use strict';
function byId(D,id){for(var i=0;i<D.agents.length;i++)if(D.agents[i].id===id)return D.agents[i];return null;}
function spec(D,a,goal){return [a.title+' — agent/bot build specification','Family: '+a.family,
 'Does: '+a.does,'Goal: '+(goal||'Do the work, verify it, deliver the artifact.'),
 'Inputs: '+a.inputs,'Outputs: '+a.outputs,'Tools: '+a.tools.join(' · '),
 'Guardrails:',a.guardrails.map(function(x){return '- '+x;}).join('\n'),
 'Runtime: STATIC spec + in-page maker runs now, free. NON-STATIC hosted runtime (always-on agent, cloud model, connectors) is spec-ready in the capability registry, NOT deployed — no fake deployed agent claim.',
 'Networked into Singularity: registry entry agents-bots, solver route "agents", works-with Jobs services + capability registry + black-hole collapse/checksum.',
 'Original + 2.0: agent-original.html?id='+a.id+' (plain) · agent.html?id='+a.id+' (2.0), same data, separate app identity.',
 'Free to use. By Anonymous of Peace.'].join('\n');}
function makeAgent(D,title,need){title=(title||'New Agent').trim()||'New Agent';
 var id=title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'new-agent';
 var a={id:id,title:title,family:'new type — generated on the spot',does:(need||'Handle the stated need end to end, verified.'),
  inputs:'goal + context',outputs:'plan, artifact, verified result',tools:['Solver chat','Capability registry','Speck maker'],
  guardrails:['Approval before consequential actions','Never auto-send','Honest static/non-static labels']};
 return {agent:a,text:spec(D,a,need)+'\n\nGenerated on the spot by the universal agent maker; hourly coverage files it permanently.'};}
var api={byId:byId,spec:spec,makeAgent:makeAgent};g.AgentsCore=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;})(typeof window!=='undefined'?window:globalThis);
