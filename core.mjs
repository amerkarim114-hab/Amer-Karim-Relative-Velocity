const rad = Math.PI / 180;
const normalize = n => {const r = n % 360; return r < 0 ? r + 360 : r;};
const vector = (speed,angle) => [speed*Math.cos(normalize(angle)*rad), speed*Math.sin(normalize(angle)*rad)];
const heading = (x,y) => {const a = normalize(Math.atan2(y,x)/rad); return a >= 360 ? 0 : a;};
const clean = (x,scale) => Math.abs(x) <= scale * 1e-14 ? 0 : x;
const need = valid => {if (!valid) throw new RangeError('INVALID_INPUT');};

export function calculate(mode, values) {
  need(values.every(Number.isFinite));
  let result;
  if (mode === 'straight' || mode === 'shortest') {
    const [swim,current,width] = values;
    need(values.length === 3 && swim > 0 && current >= 0 && width > 0);
    if (mode === 'straight') {
      if (current >= swim) throw new RangeError('NO_STRAIGHT_CROSSING');
      const ratio = current / swim;
      const across = swim*Math.sqrt((1-ratio)*(1+ratio));
      result = [Math.asin(ratio)/rad,across,width/across,0];
    } else {
      const time = width/swim;
      result = [time,current*time,Math.hypot(swim,current),Math.atan2(current,swim)/rad];
    }
  } else if (mode === 'relative' || mode === 'wind') {
    const [s1,a1,s2,a2] = values;
    need(values.length === 4 && s1 >= 0 && s2 >= 0);
    const scale = Math.max(s1,s2);
    const [x1,y1] = vector(s1,a1), [x2,y2] = vector(s2,a2);
    const sign = mode === 'relative' ? -1 : 1;
    const x = clean(x1+sign*x2,scale), y = clean(y1+sign*y2,scale);
    const magnitude = Math.hypot(x,y);
    result = mode === 'relative' ? [x,y,magnitude] : [x1,y1,x2,y2,x,y,magnitude];
    if (magnitude > 0) {
      const track = heading(x,y);
      result.push(track);
      if (mode === 'wind') {
        const delta = normalize(track-normalize(a1));
        result.push(delta > 180 ? delta-360 : delta);
      }
    }
  } else throw new RangeError('UNKNOWN_MODE');
  if (!result.every(Number.isFinite)) throw new RangeError('OUT_OF_RANGE');
  return result;
}
