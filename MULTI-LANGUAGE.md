# Amer Karim | Relative Velocity and River Crossings

Models a constant river current and ideal velocity vectors in a plane. Speeds are in m/s, distance in metres, and time in seconds. Vector directions are counterclockwise from positive x; river heading is measured from straight across. Signed wind drift is positive to the left and negative to the right. Zero velocity has no direction, so its angle is omitted. This is for classroom physics, not navigation or swimming advice.

## Run

- Web: `python3 -m http.server 8000 --bind 127.0.0.1`, then visit `http://127.0.0.1:8000/`.
- JavaScript: `node cli.mjs straight 2 1 100` (Node 18+).
- Python: `python3 relative.py straight 2 1 100`.
- C++: `g++ -std=c++17 -Wall -Wextra -Wpedantic -O2 relative.cpp -o relative`, then `./relative straight 2 1 100`.
- Java: `java Relative.java straight 2 1 100` (JDK 11+).

Use decimal or scientific notation; each output is `OK` plus the following values, or `ERROR` and a stable code. You can also pass one command per line on standard input.

| Command | Input order | Output order |
|---|---|---|
| `straight` | Swim speed, current speed, width | Aim upstream (degrees), across speed, time, drift |
| `shortest` | Swim speed, current speed, width | Time, drift, speed, angle downstream from straight across |
| `relative` | Speed 1, direction 1, speed 2, direction 2 | Relative x, relative y, speed, direction (if defined) |
| `wind` | Airspeed, heading, wind speed, direction wind blows toward | Air x/y, wind x/y, ground x/y, ground speed, track and signed drift (if defined) |

`python3 verify.py` runs the same fixtures in all four languages.
