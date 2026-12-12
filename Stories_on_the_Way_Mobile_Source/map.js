/* Offline hand-colored map from actual OpenStreetMap coordinates.
 * Geometry and attribution: assets/neighborhood-map-data.js, MAP-SOURCES.md.
 * Proposed NFC locations: questions[].location in content.js ([longitude, latitude]). */
function mapProjection() {
  const [west,south,east,north]=NEIGHBORHOOD_MAP.bounds;
  const mercator=lat=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))*6378137;
  const left=west*Math.PI/180*6378137,right=east*Math.PI/180*6378137;
  const top=mercator(north),bottom=mercator(south);
  const scale=Math.min(336/(right-left),386/(top-bottom));
  const ox=(360-(right-left)*scale)/2,oy=(410-(top-bottom)*scale)/2;
  return {point:([lon,lat])=>[ox+(lon*Math.PI/180*6378137-left)*scale,oy+(top-mercator(lat))*scale],scale};
}
function mapDrawing() {
  const {point,scale}=mapProjection();
  const path=coords=>coords.map((p,i)=>(i?'L':'M')+point(p).map(n=>n.toFixed(2)).join(',')).join(' ');
  const features=NEIGHBORHOOD_MAP.features;
  const isClosed=f=>f.coordinates.length>3&&f.coordinates[0].every((v,i)=>v===f.coordinates.at(-1)[i]);
  const specialBuildings=new Set(['250369742','250369718','250369751','250369765','250372685']);
  const polygon=(f,cls)=>`<path class="${cls}" d="${path(f.coordinates)} Z"/>`;
  const greens=features.filter(f=>!f.tags.building&&isClosed(f)&&(f.tags.leisure==='park'||f.tags.landuse==='grass'||f.tags.landuse==='recreation_ground')).map(f=>polygon(f,'geo-green')).join('');
  const plazas=features.filter(f=>f.tags.highway&&isClosed(f)&&f.tags.area==='yes').map(f=>polygon(f,'geo-plaza')).join('');
  const buildings=features.filter(f=>f.tags.building&&isClosed(f)).map(f=>polygon(f,specialBuildings.has(f.id)?'geo-building geo-campus':'geo-building')).join('');
  const streets=features.filter(f=>f.tags.highway&&!['footway','pedestrian','path','steps','cycleway','corridor','construction','platform'].includes(f.tags.highway)&&f.tags.area!=='yes');
  const roadPaths=streets.map(f=>`<path class="geo-street" d="${path(f.coordinates)}"/>`).join('');
  const walks=features.filter(f=>['footway','pedestrian','path','steps'].includes(f.tags.highway)&&f.tags.area!=='yes').map(f=>`<path class="geo-walk ${f.tags.highway==='pedestrian'?'geo-promenade':''}" d="${path(f.coordinates)}"/>`).join('');
  const label=(at,lines,cls='',angle=0)=>{
    const [x,y]=point(at);
    return `<text class="geo-label ${cls}" transform="translate(${x.toFixed(2)},${y.toFixed(2)}) rotate(${angle})" text-anchor="middle">${lines.map((s,i)=>`<tspan x="0" dy="${i?13:0}">${s}</tspan>`).join('')}</text>`;
  };
  const labels=[
    label([-73.98727,40.69460],['JAY ST'],'geo-road-label',-88),
    label([-73.98525,40.69255],['BRIDGE ST'],'geo-road-label',-88),
    label([-73.98429,40.69253],['DUFFIELD ST'],'geo-road-label',-88),
    label([-73.98555,40.69491],['TECH PLACE'],'geo-road-label',2),
    label([-73.98569,40.69370],['MYRTLE AVENUE'],'geo-road-label',2),
    label([-73.98570,40.69218],['WILLOUGHBY ST'],'geo-road-label',2),
    label([-73.98410,40.69450],['FLATBUSH AVE EXT.'],'geo-road-label',65),
    label([-73.98659,40.69451],['6 MetroTech','NYU Tandon'],'geo-campus-label'),
    label([-73.98561,40.69460],['5 MetroTech','Dibner Library'],'geo-campus-label'),
    label([-73.98589,40.69427],['BROOKLYN','COMMONS'],'geo-park-label'),
    label([-73.98662,40.69315],['1 MetroTech'],'geo-campus-label'),
    label([-73.98568,40.69309],['2 MetroTech'],'geo-campus-label'),
    label([-73.98760,40.69290],['370 Jay'],'geo-campus-label'),
    label([-73.98482,40.69424],['Wunsch Hall'],'geo-building-label'),
    label([-73.98480,40.69255],['St. Boniface'],'geo-building-label')
  ].join('');
  const markers=FITTING_STATIONS.filter(st=>st.location).map(st=>{
    const [x,y]=point(st.location),active=mapStation===st.id;
    return `<g class="geo-marker ${active?'selected':''}" role="button" tabindex="0" data-map-point="${st.id}" aria-label="${esc(txt(st.name))}" transform="translate(${x.toFixed(2)},${y.toFixed(2)})"><circle class="geo-hit" r="23"/><circle class="geo-marker-dot" r="18"/><text text-anchor="middle" dy="5.5">T</text></g>`;
  }).join('');
  // Web Mercator meters are enlarged at this latitude; compensate for a ground-distance scale.
  const bar=(50*scale/Math.cos(40.69345*Math.PI/180)).toFixed(2);
  return `<svg class="phone-map geographic-map" viewBox="0 0 360 410" role="group" aria-label="${tr('NYU Tandon 与 Brooklyn Commons 真实街区地图，Tandon 演示站区域','Real geographic map of NYU Tandon and Brooklyn Commons with the Tandon demo station area')}"><defs><clipPath id="map-boundary"><rect width="360" height="410" rx="2"/></clipPath></defs><g clip-path="url(#map-boundary)"><rect width="360" height="410" fill="#f5efdf"/>${greens}${plazas}<g>${buildings}</g><g>${roadPaths}</g><g>${walks}</g><g>${labels}</g>${markers}</g><g class="map-north" transform="translate(337 26)"><path d="M0 20V0m-4 6 4-6 4 6"/><text x="0" y="-6" text-anchor="middle">N</text></g><g class="map-scale" transform="translate(18 390)"><path d="M0-5v5h${bar}v-5"/><text x="${Number(bar)/2}" y="-8" text-anchor="middle">50 m</text></g></svg>`;
}
