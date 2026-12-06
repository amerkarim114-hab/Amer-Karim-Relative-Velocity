(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.RelLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function fin(x) { return typeof x === 'number' && isFinite(x); }
  function deg(r) { return r * 180 / Math.PI; }
  function rad(d) { return d * Math.PI / 180; }
  function norm(a) { var x = a % 360; if (x < 0) x += 360; return x; }

  // Row straight across a river: the swimmer must head upstream.
  function crossStraight(swim, current, width) {
    if (!fin(swim) || !(swim > 0)) return { ok: false, reason: 'The swimming speed must be a positive number.' };
    if (!fin(current) || current < 0) return { ok: false, reason: 'The current must be zero or more.' };
    if (!fin(width) || !(width > 0)) return { ok: false, reason: 'The width must be a positive number.' };
    if (current >= swim) return { ok: false, reason: 'The current is as fast as the swimmer, so the far bank straight across can never be reached. Aim upstream is impossible.' };
    var sinT = current / swim, t = Math.asin(sinT);
    return { ok: true, heading: deg(t), acrossSpeed: swim * Math.cos(t), time: width / (swim * Math.cos(t)), drift: 0 };
  }

  // Shortest crossing: head straight across and accept the drift.
  function crossShortest(swim, current, width) {
    if (!fin(swim) || !(swim > 0)) return { ok: false, reason: 'The swimming speed must be a positive number.' };
    if (!fin(current) || current < 0) return { ok: false, reason: 'The current must be zero or more.' };
    if (!fin(width) || !(width > 0)) return { ok: false, reason: 'The width must be a positive number.' };
    var time = width / swim, drift = current * time;
    return { ok: true, time: time, drift: drift, resultant: Math.sqrt(swim * swim + current * current), angle: deg(Math.atan2(current, swim)) };
  }

  // Velocity of 1 relative to 2, from speeds and directions measured from the same axis.
  function relative(s1, a1, s2, a2) {
    if (!fin(s1) || !fin(a1) || !fin(s2) || !fin(a2)) return { ok: false, reason: 'Both speeds and both directions must be numbers.' };
    var x = s1 * Math.cos(rad(a1)) - s2 * Math.cos(rad(a2));
    var y = s1 * Math.sin(rad(a1)) - s2 * Math.sin(rad(a2));
    return { ok: true, x: x, y: y, mag: Math.sqrt(x * x + y * y), angle: norm(deg(Math.atan2(y, x))) };
  }

  // Aeroplane heading into a wind: heading is where the nose points, windTo is where the wind blows towards.
  function wind(airspeed, heading, windSpeed, windTo) {
    if (!fin(airspeed) || airspeed < 0) return { ok: false, reason: 'The airspeed must be zero or more.' };
    if (!fin(heading) || !fin(windSpeed) || !fin(windTo)) return { ok: false, reason: 'Heading, wind speed and wind direction must be numbers.' };
    if (windSpeed < 0) return { ok: false, reason: 'The wind speed must be zero or more.' };
    var ax = airspeed * Math.cos(rad(heading)), ay = airspeed * Math.sin(rad(heading));
    var wx = windSpeed * Math.cos(rad(windTo)), wy = windSpeed * Math.sin(rad(windTo));
    var gx = ax + wx, gy = ay + wy;
    return { ok: true, airX: ax, airY: ay, windX: wx, windY: wy, groundX: gx, groundY: gy, groundSpeed: Math.sqrt(gx * gx + gy * gy), track: norm(deg(Math.atan2(gy, gx))), drift: norm(deg(Math.atan2(gy, gx)) - heading) };
  }

  return { crossStraight: crossStraight, crossShortest: crossShortest, relative: relative, wind: wind, norm: norm };
});
