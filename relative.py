"""Relative velocities and idealized constant-current river crossings."""
import math
import re
import sys

RAD = math.pi / 180
NUMBER = re.compile(r'[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?')


def need(valid):
    if not valid:
        raise ValueError('INVALID_INPUT')


def normalize(n):
    r = math.fmod(n, 360)
    return r + 360 if r < 0 else r


def vector(speed, angle):
    direction = normalize(angle) * RAD
    return speed * math.cos(direction), speed * math.sin(direction)


def clean(value, scale):
    return 0 if abs(value) <= scale * 1e-14 else value


def calculate(mode, values):
    need(all(map(math.isfinite, values)))
    if mode in ('straight', 'shortest'):
        need(len(values) == 3)
        swim, current, width = values
        need(swim > 0 and current >= 0 and width > 0)
        if mode == 'straight':
            if current >= swim:
                raise ValueError('NO_STRAIGHT_CROSSING')
            ratio = current / swim
            across = swim * math.sqrt((1-ratio)*(1+ratio))
            if across == 0:
                raise ValueError('OUT_OF_RANGE')
            result = [math.asin(ratio)/RAD, across, width/across, 0]
        else:
            time = width / swim
            result = [time, current*time, math.hypot(swim,current), math.atan2(current,swim)/RAD]
    elif mode in ('relative', 'wind'):
        need(len(values) == 4)
        s1,a1,s2,a2 = values
        need(s1 >= 0 and s2 >= 0)
        scale = max(s1,s2)
        x1,y1 = vector(s1,a1)
        x2,y2 = vector(s2,a2)
        sign = -1 if mode == 'relative' else 1
        x,y = clean(x1+sign*x2,scale), clean(y1+sign*y2,scale)
        magnitude = math.hypot(x,y)
        result = [x,y,magnitude] if mode == 'relative' else [x1,y1,x2,y2,x,y,magnitude]
        if magnitude > 0:
            track = normalize(math.atan2(y,x)/RAD)
            track = 0 if track >= 360 else track
            result.append(track)
            if mode == 'wind':
                delta = normalize(track-normalize(a1))
                result.append(delta-360 if delta > 180 else delta)
    else:
        raise ValueError('UNKNOWN_MODE')
    if not all(map(math.isfinite,result)):
        raise ValueError('OUT_OF_RANGE')
    return result


def run_line(line):
    mode,*tokens = line.split()
    try:
        need(all(map(NUMBER.fullmatch,tokens)))
        print('OK',*(format(value,'.15g') for value in calculate(mode,list(map(float,tokens)))))
    except ValueError as error:
        print('ERROR',error)


if __name__ == '__main__':
    for row in ([' '.join(sys.argv[1:])] if len(sys.argv) > 1 else sys.stdin):
        if row.strip():
            run_line(row)
