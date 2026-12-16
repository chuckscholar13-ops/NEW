const form=document.getElementById('athleteForm');
const ids=['height','weight','forty','vertical','broad','bench','squat','shuttle','experience'];
const value=id=>{const el=document.getElementById(id);return el.value.trim()===''?null:Number(el.value)};
function clamp(n,min=0,max=100){return Math.max(min,Math.min(max,n))}
function athleticMetricScores(d){
 const p=d.position; const speedBase=['OL','DL'].includes(p)?5.8:['TE','LB'].includes(p)?5.2:4.9;
 const speed=d.forty===null?null:clamp((speedBase-d.forty)*38+55);
 const jump=d.vertical===null?null:clamp((d.vertical-12)*2.2+35);
 const broad=d.broad===null?null:clamp((d.broad-72)*.75+40);
 const strength=d.bench===null&&d.squat===null?null:clamp((d.bench??0)*2.3+(d.squat===null?0:Math.min(50,d.squat/12)));
 const agility=d.shuttle===null?null:clamp((5.5-d.shuttle)*28+45);
 const metrics=[speed,jump,broad,strength,agility].filter(x=>x!==null);
 return {score:metrics.length?Math.round(metrics.reduce((a,b)=>a+b,0)/metrics.length):null,count:metrics.length,parts:{speed,jump,broad,strength,agility}};
}
function tierFromScore(score,age){
 if(score===null)return 'Not enough measurements';
 // The scale is an illustrative prototype scale, not a recruiting or validated scouting model.
 const adjustment=age<14?-12:age<17?-6:age>23?2:0; const s=score+adjustment;
 if(s>=96)return 'NFL Hall of Fame range';if(s>=91)return 'NFL superstar range';if(s>=86)return 'NFL starter range';if(s>=81)return 'NFL backup range';if(s>=75)return 'College superstar range';if(s>=68)return 'Division I range';if(s>=60)return 'Division II range';if(s>=52)return 'Division III range';return 'High School Varsity range';
}
form.addEventListener('submit',e=>{e.preventDefault();const d={age:value('age'),position:document.getElementById('position').value,level:document.getElementById('level').value};ids.forEach(id=>d[id]=value(id));d.skills=document.getElementById('skills').value.trim();
 const athletic=athleticMetricScores(d);const result=document.getElementById('results');result.hidden=false;
 document.getElementById('resultTitle').textContent=`${d.position} · ${tierFromScore(athletic.score,d.age)}`;
 document.getElementById('resultIntro').textContent=`Based on ${athletic.count} optional physical measurement${athletic.count===1?'':'s'} for a ${d.age}-year-old athlete currently playing at the ${d.level.toLowerCase()} level.`;
 document.getElementById('athleticScore').textContent=athletic.score===null?'Not rated':`${athletic.score}/100`;
 document.getElementById('athleticDetail').textContent=athletic.count?`Your score averages the available speed, jumping, strength, and agility indicators. Missing tests are excluded.`:'Add at least one physical measurement to receive an athletic score.';
 const experience=d.experience===null?null:clamp(d.experience*5);const skillText=d.skills?d.skills.split(',').map(s=>s.trim()).filter(Boolean):[];
 const footballScore=experience===null&&skillText.length===0?null:Math.round(((experience??50)+(skillText.length?Math.min(100,55+skillText.length*8):50))/2);
 document.getElementById('footballScore').textContent=footballScore===null?'Not rated':`${footballScore}/100`;
 document.getElementById('footballDetail').textContent=footballScore===null?'Add years of organized football and/or list football skills to create a basic development snapshot.':'This is a self-reported development indicator, not a film-based evaluation of football ability.';
 const focus=[];if(d.forty===null)focus.push('Record a timed 40-yard dash to add a speed indicator.');if(d.vertical===null||d.broad===null)focus.push('Measure a vertical jump and broad jump to add explosiveness indicators.');if(d.bench===null&&d.squat===null)focus.push('Add a strength measure, such as bench reps or squat max.');if(d.shuttle===null)focus.push('Add a shuttle time to include change-of-direction ability.');if(!d.skills)focus.push('List a few position-specific football strengths for a more useful development snapshot.');if(!focus.length)focus.push('Retest consistently under similar conditions and compare your results over time.');
 const list=document.getElementById('focusList');list.innerHTML='';focus.forEach(t=>{const li=document.createElement('li');li.textContent=t;list.appendChild(li)});
 document.getElementById('confidence').textContent=`Data coverage: ${athletic.count} of 5 physical test categories entered. This prototype does not use verified age- and position-specific scouting norms; tier labels are illustrative only. It cannot predict recruiting, a college roster spot, or an NFL career.`;
 result.scrollIntoView({behavior:'smooth',block:'start'});
});
document.getElementById('reset').addEventListener('click',()=>{document.getElementById('results').hidden=true});
