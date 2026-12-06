# Map data and placement notes

The in-app map is drawn from real geographic coordinates, with north up and a 50 m scale bar. It uses a local extract of OpenStreetMap roads, pedestrian paths, parks and building footprints. It does not use or trace Google Maps tiles, the user's screenshot, personal markers or location history.

- Data: © OpenStreetMap contributors, downloaded December 6, 2026.
- OSM API extract: https://api.openstreetmap.org/api/0.6/map?bbox=-73.9882,40.6905,-73.9829,40.6963
- Visible extent: west −73.9878, south 40.69175, east −73.98355, north 40.69515.
- Data file: `assets/neighborhood-map-data.js`. This extract remains available under the Open Database License (ODbL) 1.0: https://opendatacommons.org/licenses/odbl/1-0/
- Attribution: https://www.openstreetmap.org/copyright
- NYU building identities cross-checked against NYU's downloadable Brooklyn campus map: https://engineering.nyu.edu/sites/default/files/2023-03/nyu-Brooklyn-downloadable-campus-map.pdf (map marked Fall 2022).

The extract was projected into a single local, north-up Web Mercator viewport. Geographic road and building coordinates are retained; only rendering colors and labels are customized. Some map labels are shortened for a phone screen.

**NFC markers are proposed placements, not installed devices or verified photo GPS coordinates.** They are placed beside the relevant known landmark to explain the prototype: Jay Street subway entrance; the south side of 6 MetroTech; the Commons / 2 MetroTech frontage; the historic houses on Duffield Street; the Commons; and the Jay Street side of the campus. The markers should be checked in person before physical installation. Temporary objects, vehicles and holiday decorations may move.

`questions[].location` in `content.js` stores each proposed point as `[longitude, latitude]`. The same coordinate drives the dot and the “View this location in Google Maps” link, so they stay consistent. The link is an external map search, not a claim of a measured walking route. No GPS permission is requested.
