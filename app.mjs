import {calculate} from './core.mjs';

const element = id => document.getElementById(id);
const read = ids => ids.map(id => element(id).valueAsNumber);
const standard = new Intl.NumberFormat('en',{maximumSignificantDigits:6});
const scientific = new Intl.NumberFormat('en',{notation:'scientific',maximumSignificantDigits:6});
const fmt = value => (Math.abs(value) >= 1e6 || (value !== 0 && Math.abs(value) < .001) ? scientific : standard).format(value);
const units = (value,unit) => `${fmt(value)} ${unit}`;
const degrees = value => value === undefined ? 'Undefined at zero speed' : units(value,'°');
const vector = (x,y) => {
  const zero = Math.max(Math.abs(x),Math.abs(y)) * 1e-14;
  return `(${fmt(Math.abs(x) <= zero ? 0 : x)}, ${fmt(Math.abs(y) <= zero ? 0 : y)}) m/s`;
};
const messages = {
  INVALID_INPUT:'Check all inputs. Speed magnitudes cannot be negative, and swim speed and river width must be positive.',
  OUT_OF_RANGE:'These values are outside numerical range. Try typical values.',
  NO_STRAIGHT_CROSSING:'The modeled current is at least as fast as the swimmer. It cannot be canceled while making headway across.',
};

function show(id, rows) {
  const list = document.createElement('dl');
  for (const [name, result] of rows) {
    const term = document.createElement('dt'), value = document.createElement('dd');
    term.textContent=name; value.textContent=result; list.append(term,value);
  }
  element(id).replaceChildren(list);
}

function attempt(id, getRows) {
  try { show(id,getRows()); }
  catch (error) {
    if (!Object.hasOwn(messages,error.message)) throw error;
    const node=document.createElement('p'); node.className='err'; node.textContent=messages[error.message];
    element(id).replaceChildren(node);
  }
}

function svg(tag,attrs,text) {
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
  if (text) node.textContent=text;
  return node;
}

function riverDiagram(swim,current,width,drift) {
  const graph=element('plot');
  const maxWidth=Math.max(width,drift);
  const x0=130, x1=x0+310*(drift/maxWidth);
  graph.setAttribute('aria-label',`Near and far banks; shortest-time drift is ${units(drift,'m')}.`);
  graph.replaceChildren(
    svg('rect',{x:40,y:42,width:560,height:146,rx:8,fill:'#122840'}),
    svg('path',{d:'M 40 42 H 600 M 40 188 H 600',stroke:'#91abc9','stroke-width':2}),
    svg('text',{x:45,y:31,fill:'#dcecff','font-size':15},`Far bank · width ${units(width,'m')}`),
    svg('text',{x:45,y:210,fill:'#dcecff','font-size':15},'Near bank · diagram not to scale'),
    svg('text',{x:595,y:108,fill:'#efc56e','text-anchor':'end','font-size':15},`Current ${units(current,'m/s')} →`),
    svg('line',{x1:x0,y1:188,x2:x0,y2:42,stroke:'#7494b5','stroke-dasharray':'6 5'}),
    svg('line',{x1:x0,y1:188,x2:x1,y2:42,stroke:'#71ddaa','stroke-width':3}),
    svg('circle',{cx:x1,cy:42,r:5,fill:'#71ddaa'}),
    svg('text',{x:595,y:152,fill:'#8ee6b9','text-anchor':'end','font-size':15},`Swim ${units(swim,'m/s')} · drift ${units(drift,'m')}`),
  );
}

function river() {
  const input=read(['rs','rc','rw']);
  attempt('outStraight',() => {
    const [upstream,speed,time,drift]=calculate('straight',input);
    return [['Aim upstream',degrees(upstream)],['Across-bank speed',units(speed,'m/s')],['Time',units(time,'s')],['Downstream drift',units(drift,'m')]];
  });
  const graph=element('plot'); graph.replaceChildren(); graph.setAttribute('aria-label','No graph; check river inputs.');
  attempt('outShort',() => {
    const [time,drift,speed,direction]=calculate('shortest',input);
    riverDiagram(...input,drift);
    return [['Time',units(time,'s')],['Downstream drift',units(drift,'m')],['Resultant speed',units(speed,'m/s')],['Downstream angle from straight across',degrees(direction)]];
  });
}

function relative() {
  attempt('outRel',() => {
    const [x,y,speed,heading]=calculate('relative',read(['q1','d1','q2','d2']));
    return [['First relative to second',vector(x,y)],['Speed',units(speed,'m/s')],['Direction from positive x',degrees(heading)],['Second relative to first',vector(-x,-y)]];
  });
}

function wind() {
  attempt('outWind',() => {
    const [ax,ay,wx,wy,gx,gy,speed,track,drift]=calculate('wind',read(['wa','wh','ww','wt']));
    return [['Aircraft velocity',vector(ax,ay)],['Wind velocity',vector(wx,wy)],['Ground velocity',vector(gx,gy)],['Ground speed',units(speed,'m/s')],['Track from positive x',degrees(track)],['Signed drift',degrees(drift)]];
  });
}

for (const [name,update] of [['outStraight',river],['outShort',river],['outRel',relative],['outWind',wind]]) {
  element(name).closest('form').addEventListener('submit',event=>{event.preventDefault(); update();});
}
river(); relative(); wind();
