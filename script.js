const API_KEY='8634f0b7984845e2ae7185444260906';
const API_URL='https://api.weatherapi.com/v1/forecast.json';
const STORE_KEY='wc_recent';
const FAV_KEY='wc_favs';
const UNIT_KEY='wc_unit';
const THEME_KEY='wc_theme';
const MAX_R=7;

let curCity=null,refreshTimer=null,lastData=null,isMetric=true;

const $=id=>document.getElementById(id);

const popularCities=['New York','London','Tokyo','Dubai','Paris','Sydney'];

const newsItems=[
  {title:'Heat Safety Awareness',tag:'Advisory',time:'Updated today',text:'During hot conditions, stay hydrated, limit midday exposure, and wear lightweight clothing.'},
  {title:'Storm Preparedness Reminder',tag:'Preparedness',time:'This week',text:'Secure loose outdoor items, charge devices, and monitor local advisories before severe weather arrives.'},
  {title:'Air Quality Health Tips',tag:'Health',time:'Live guidance',text:'If air quality worsens, reduce outdoor exercise and consider masks for sensitive groups.'}
];

const tipsItems=[
  {icon:'fa-umbrella',title:'Carry rain protection',text:'If the chance of rain is elevated, keep a compact umbrella or rain jacket handy.'},
  {icon:'fa-bottle-water',title:'Stay hydrated',text:'Higher temperatures and UV exposure increase dehydration risk. Drink water regularly.'},
  {icon:'fa-person-walking',title:'Plan outdoor time',text:'Use hourly forecasts to schedule workouts, commutes, and errands around safer weather windows.'}
];

const faqItems=[
  {q:'How often does WeatherCast refresh data?',a:'Weather data refreshes automatically every 10 minutes for the currently selected city, and you can manually refresh anytime using the refresh button.'},
  {q:'Can I save my favorite cities?',a:'Yes. Use the save button on the current weather card to store cities in local favorites for one-tap access later.'},
  {q:'Does the app support my current location?',a:'Yes. Click the location button in the top navigation to use your browser geolocation and fetch local weather instantly.'},
  {q:'Can I switch between Celsius and Fahrenheit?',a:'Yes. Use the unit toggle in the header to switch the interface between `°C` and `°F` without affecting existing functionality.'}
];

function gE(h){return h>=5&&h<12?'Good Morning':h>=12&&h<17?'Good Afternoon':'Good Evening'}
function fmtDT(){
  const d=new Date();
  return d.toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'})+' · '+d.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'});
}
function clock(){
  $('greeting').textContent=gE(new Date().getHours());
  $('dtDisplay').textContent=fmtDT();
  $('liveTimeChip').textContent='Live · '+new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'});
}

function initPtc(){
  const c=$('ptc');
  for(let i=0;i<28;i++){
    const p=document.createElement('div');p.className='pt';
    const sz=Math.random()*4+2;
    p.style.cssText=`width:${sz}px;height:${sz}px;left:${Math.random()*100}%;animation-duration:${Math.random()*22+14}s;animation-delay:${Math.random()*22}s;`;
    c.appendChild(p);
  }
}
function clearFX(){$('bgfx').innerHTML='';document.body.classList.remove('t-sunny','t-cloudy','t-rainy','t-snowy','t-night');}
function setTheme(cond,isDay){
  clearFX();
  const c=cond.toLowerCase(),bg=$('bgfx');
  let icon='fa-sun';
  if(!isDay){document.body.classList.add('t-night');mkStars(bg);icon='fa-moon';}
  else if(c.includes('thunder')||c.includes('storm')){document.body.classList.add('t-rainy');mkRain(bg,80);icon='fa-bolt-lightning';}
  else if(c.includes('rain')||c.includes('drizzle')||c.includes('sleet')){document.body.classList.add('t-rainy');mkRain(bg,55);icon='fa-cloud-rain';}
  else if(c.includes('snow')||c.includes('blizzard')||c.includes('ice')){document.body.classList.add('t-snowy');mkSnow(bg);icon='fa-snowflake';}
  else if(c.includes('fog')||c.includes('mist')||c.includes('haze')){document.body.classList.add('t-cloudy');icon='fa-smog';}
  else if(c.includes('cloud')||c.includes('overcast')){document.body.classList.add('t-cloudy');icon='fa-cloud';}
  else{document.body.classList.add('t-sunny');mkSunGlow(bg);icon='fa-sun';}
  $('heroOrb').innerHTML=`<i class="fas ${icon}" style="font-size:3rem;color:#fff;animation:orbSpin 14s linear infinite"></i>`;
}
function mkRain(c,n){for(let i=0;i<n;i++){const d=document.createElement('div');d.className='rdrop';const h=Math.random()*45+18;d.style.cssText=`left:${Math.random()*100}%;height:${h}px;top:${Math.random()*100}%;animation-duration:${Math.random()*.7+.5}s;animation-delay:${Math.random()*2.5}s;opacity:${Math.random()*.45+.25};`;c.appendChild(d);}}
function mkSnow(c){for(let i=0;i<55;i++){const s=document.createElement('div');const sz=Math.random()*5+2;s.style.cssText=`left:${Math.random()*100}%;width:${sz}px;height:${sz}px;animation-duration:${Math.random()*6+5}s;animation-delay:${Math.random()*5}s;`;c.appendChild(s);}}
function mkStars(c){for(let i=0;i<90;i++){const s=document.createElement('div');const sz=Math.random()*2+.8;s.style.cssText=`position:absolute;width:${sz}px;height:${sz}px;border-radius:50%;background:rgba(255,255,255,${Math.random()*.6+.25});left:${Math.random()*100}%;top:${Math.random()*75}%;animation:starTw ${Math.random()*3+2}s ease-in-out infinite;animation-delay:${Math.random()*3}s;`;c.appendChild(s);}}
function mkSunGlow(c){const g=document.createElement('div');g.style.cssText=`position:absolute;top:-20%;right:-10%;width:65vw;height:65vw;background:radial-gradient(circle,rgba(255,209,102,.07) 0%,transparent 70%);border-radius:50%;pointer-events:none;animation:sunPulse 5s ease-in-out infinite;`;c.appendChild(g);}

function getRecent(){try{return JSON.parse(localStorage.getItem(STORE_KEY))||[];}catch{return[];}}
function saveRecent(city){
  let r=getRecent().filter(c=>c.toLowerCase()!==city.toLowerCase());
  r.unshift(city);if(r.length>MAX_R)r=r.slice(0,MAX_R);
  localStorage.setItem(STORE_KEY,JSON.stringify(r));
}
function getFavs(){try{return JSON.parse(localStorage.getItem(FAV_KEY))||[];}catch{return[];}}
function saveFavs(f){localStorage.setItem(FAV_KEY,JSON.stringify(f))}
function toggleFav(city){
  let f=getFavs();
  const exists=f.some(c=>c.toLowerCase()===city.toLowerCase());
  f=exists?f.filter(c=>c.toLowerCase()!==city.toLowerCase()):[city,...f].slice(0,8);
  saveFavs(f);
  renderFavorites();
  updateFavBtn();
  toast(exists?'Removed from favorites':'Added to favorites',city);
}
function isFav(city){return getFavs().some(c=>c.toLowerCase()===String(city).toLowerCase())}
function renderRecent(){
  const bar=$('recentBar');const r=getRecent();bar.innerHTML='';
  if(!r.length)return;
  const lbl=document.createElement('span');lbl.className='rlabel';lbl.textContent='Recent:';bar.appendChild(lbl);
  r.forEach(city=>{
    const chip=document.createElement('button');chip.className='rchip';
    chip.innerHTML=`<i class="fas fa-clock"></i>${city}`;
    chip.onclick=()=>{$('cityInput').value=city;fetchWeather(city);};
    bar.appendChild(chip);
  });
}
function renderFavorites(){
  const bar=$('favoritesBar');const f=getFavs();bar.innerHTML='';
  if(!f.length)return;
  const lbl=document.createElement('span');lbl.className='rlabel';lbl.textContent='Favorites:';bar.appendChild(lbl);
  f.forEach(city=>{
    const chip=document.createElement('button');chip.className='rchip';
    chip.innerHTML=`<i class="fas fa-heart" style="color:#f87171"></i>${city}`;
    chip.onclick=()=>{$('cityInput').value=city;fetchWeather(city);};
    bar.appendChild(chip);
  });
}
function updateFavBtn(){
  if(!curCity)return;
  const fav=isFav(curCity);
  $('favBtn').classList.toggle('active',fav);
  $('favBtn').innerHTML=`<i class="fas fa-heart"></i><span>${fav?'Saved':'Save'}</span>`;
}

function setLoading(on){
  const btn=$('searchBtn');
  if(on){
    btn.innerHTML='<i class="fas fa-spinner fa-spin"></i> Loading';
  } else {
    btn.innerHTML='<i class="fas fa-magnifying-glass"></i> <span id="btnTxt">Search</span>';
  }
  btn.disabled=on;
}
function showSkel(){
  $('cwSkel').style.display='block';$('cwData').style.display='none';
  $('uvSkel').style.display='block';$('uvData').style.display='none';
  $('aqiSkel').style.display='block';$('aqiData').style.display='none';
  const g=$('hlgrid');g.innerHTML='';
  for(let i=0;i<6;i++){const d=document.createElement('div');d.className='hlcard skeleton';d.innerHTML='<div class="skl sk-sb"></div><div class="skl sk-ttl"></div>';g.appendChild(d);}
  $('hrscroll').innerHTML='';$('fcgrid').innerHTML='';$('metricsGrid').innerHTML='';
}
function uvLabel(v){return v<=2?'Low':v<=5?'Moderate':v<=7?'High':v<=10?'Very High':'Extreme';}
function aqiLabel(v){return v<=50?'Good':v<=100?'Moderate':v<=150?'Unhealthy for Sensitive Groups':v<=200?'Unhealthy':v<=300?'Very Unhealthy':'Hazardous';}
function windDir(deg){return['N','NE','E','SE','S','SW','W','NW'][Math.round(deg/45)%8];}
function dayName(s,i){if(i===0)return'Today';if(i===1)return'Tomorrow';return new Date(s).toLocaleDateString('en-US',{weekday:'short'});}
function fmtTime(s){return new Date(s).toLocaleTimeString('en-US',{hour:'numeric',hour12:true});}
function tempVal(c,f){return isMetric?`${Math.round(c)}°`:`${Math.round(f)}°`;}
function speedVal(kph,mph){return isMetric?`${Math.round(kph)} km/h`:`${Math.round(mph)} mph`;}
function visVal(km,miles){return isMetric?`${km} km`:`${miles} mi`;}
function pressureVal(mb,inHg){return isMetric?`${mb} hPa`:`${inHg} in`;}
function getStoredUnit(){return localStorage.getItem(UNIT_KEY)||'c'}
function setStoredUnit(v){localStorage.setItem(UNIT_KEY,v)}
function getStoredTheme(){return localStorage.getItem(THEME_KEY)||'dark'}
function toast(title,msg=''){
  const w=$('toastWrap');
  const t=document.createElement('div');
  t.className='toast';
  t.innerHTML=`<b>${title}</b><span>${msg}</span>`;
  w.appendChild(t);
  setTimeout(()=>t.remove(),3200);
}

function renderCurrent(data){
  const{location:loc,current:cur}=data;
  $('cwCity').textContent=loc.name;
  $('cwCountry').innerHTML=`<i class="fas fa-location-dot" style="color:var(--p);margin-right:5px;font-size:.8rem"></i>${loc.region?loc.region+', ':''}${loc.country}`;
  $('cwTemp').textContent=tempVal(cur.temp_c,cur.temp_f);
  $('cwCond').textContent=cur.condition.text;
  $('cwFeel').textContent=`Feels like ${tempVal(cur.feelslike_c,cur.feelslike_f)}`;
  $('cwIco').src='https:'+cur.condition.icon.replace('64x64','128x128');
  $('cwIco').alt=cur.condition.text;
  $('cwHum').textContent=cur.humidity+'%';
  $('cwWind').textContent=speedVal(cur.wind_kph,cur.wind_mph);
  $('cwPres').textContent=pressureVal(cur.pressure_mb,cur.pressure_in);
  $('cwVis').textContent=visVal(cur.vis_km,cur.vis_miles);
  $('cwUpd').textContent='Last updated: '+cur.last_updated;
  $('cwSkel').style.display='none';$('cwData').style.display='block';
  updateFavBtn();
}
function renderUV(cur){
  const uv=cur.uv;
  $('uvVal').textContent=uv;
  $('uvLbl').textContent=uvLabel(uv)+' · Protect at '+(uv<=2?'no action needed':uv<=5?'SPF 30+':'SPF 50+');
  $('uvFill').style.width=Math.min((uv/11)*100,100)+'%';
  $('uvSkel').style.display='none';$('uvData').style.display='block';
}
function renderAQI(cur){
  const aq=cur.air_quality;
  let aqi=null,pct=0;
  if(aq){
    const idx=aq['us-epa-index']||1;
    const pm25=aq['pm2_5']||0;
    aqi=Math.round(pm25*4.17);if(aqi<1)aqi=idx*25;
    pct=Math.min((aqi/300)*100,100);
  }
  if(aqi!==null){
    $('aqiVal').textContent=aqi;
    $('aqiLbl').textContent=aqiLabel(aqi);
    $('aqiFill').style.width=pct+'%';
  }else{
    $('aqiVal').textContent='N/A';
    $('aqiLbl').textContent='Data not available for this location';
    $('aqiFill').style.width='0%';
  }
  $('aqiSkel').style.display='none';$('aqiData').style.display='block';
}

function renderHighlights(data){
  const{current:cur,forecast:fc}=data;
  const td=fc.forecastday[0];
  const astro=td.astro;
  const items=[
    {
      icon:'fa-compass',label:'Wind Direction',
      html:`<div class="wcomp">
        <div class="cring">
          <span class="cdirs cd-n">N</span><span class="cdirs cd-s">S</span>
          <span class="cdirs cd-e">E</span><span class="cdirs cd-w">W</span>
          <div class="cneedle" style="transform:translateX(-50%) rotate(${cur.wind_degree}deg)"></div>
        </div>
      </div>
      <div class="hlval">${windDir(cur.wind_degree)}</div>
      <div class="hlsub">${cur.wind_degree}° — ${cur.wind_dir}</div>`
    },
    {
      icon:'fa-cloud-showers-heavy',label:'Chance of Rain',
      html:`<div class="hlval">${td.day.daily_chance_of_rain}%</div>
      <div class="hlsub">Precipitation chance today</div>
      <div class="prbar" style="margin-top:12px"><div class="prfill" style="width:${td.day.daily_chance_of_rain}%"></div></div>`
    },
    {
      icon:'fa-sun',label:'Sunrise & Sunset',
      html:`<div class="hlval" style="font-size:1.4rem">${astro.sunrise}</div>
      <div class="hlsub" style="margin-top:6px"><i class="fas fa-moon" style="color:var(--s);margin-right:5px"></i>Sunset: ${astro.sunset}</div>
      <div class="hlsub" style="margin-top:4px"><i class="fas fa-circle" style="color:#94a3b8;margin-right:5px;font-size:.55rem"></i>Moonrise: ${astro.moonrise||'—'}</div>`
    },
    {
      icon:'fa-tint',label:'Humidity',
      html:`<div class="hlval">${cur.humidity}%</div>
      <div class="hlsub">${cur.humidity>70?'High — feels muggy':cur.humidity>40?'Moderate — comfortable':'Low — dry air'}</div>
      <div class="prbar" style="margin-top:12px"><div class="prfill" style="width:${cur.humidity}%"></div></div>`
    },
    {
      icon:'fa-gauge-high',label:'Pressure',
      html:`<div class="hlval">${isMetric?cur.pressure_mb:cur.pressure_in}</div>
      <div class="hlsub">${isMetric?'hPa':'in'} — ${cur.pressure_mb>=1013?'High pressure (stable)':'Low pressure (unsettled)'}</div>`
    },
    {
      icon:'fa-eye',label:'Visibility',
      html:`<div class="hlval">${isMetric?cur.vis_km+' km':cur.vis_miles+' mi'}</div>
      <div class="hlsub">${cur.vis_km>=10?'Excellent visibility':cur.vis_km>=5?'Good visibility':cur.vis_km>=2?'Moderate visibility':'Poor visibility'}</div>
      <div class="prbar" style="margin-top:12px"><div class="prfill" style="width:${Math.min(cur.vis_km/30*100,100)}%"></div></div>`
    }
  ];
  const g=$('hlgrid');g.innerHTML='';
  items.forEach((item,i)=>{
    const card=document.createElement('div');
    card.className='hlcard';
    card.style.animationDelay=i*.07+'s';
    card.innerHTML=`<div class="hlhdr"><i class="fas ${item.icon}"></i>${item.label}</div>${item.html}`;
    g.appendChild(card);
  });
}

function renderMetrics(data){
  const{current:cur,forecast:fc}=data;
  const day=fc.forecastday[0].day;
  const metrics=[
    {icon:'fa-temperature-half',label:'UV Exposure',value:cur.uv,desc:`Current UV is ${uvLabel(cur.uv).toLowerCase()}.`},
    {icon:'fa-wind',label:'Gusts',value:speedVal(cur.gust_kph,cur.gust_mph),desc:'Peak gusts may affect comfort and travel.'},
    {icon:'fa-droplet',label:'Chance of Rain',value:day.daily_chance_of_rain+'%',desc:'Daily precipitation probability based on forecast models.'},
    {icon:'fa-cloud-rain',label:'Precipitation',value:isMetric?`${cur.precip_mm} mm`:`${cur.precip_in} in`,desc:'Observed recent precipitation for this location.'},
    {icon:'fa-water',label:'Dew Point Feel',value:cur.humidity>70?'Humid':'Comfortable',desc:'Relative humidity helps estimate how sticky the air feels.'},
    {icon:'fa-smog',label:'Air Status',value:$('aqiLbl').textContent||'Unknown',desc:'AQI health guidance in simple language.'},
    {icon:'fa-sun-plant-wilt',label:'Max / Min',value:`${tempVal(day.maxtemp_c,day.maxtemp_f)} / ${tempVal(day.mintemp_c,day.mintemp_f)}`,desc:'Expected daytime high and nighttime low.'},
    {icon:'fa-mountain-sun',label:'Sun Hours',value:day.uv?`${Math.max(3,Math.round(day.uv))} hrs est.`:'—',desc:'Approximate bright-sun window based on UV and daily conditions.'}
  ];
  $('metricsGrid').innerHTML=metrics.map(m=>`
    <div class="metric-card">
      <div class="metric-top"><div class="metric-label">${m.label}</div><i class="fas ${m.icon}"></i></div>
      <div class="metric-value">${m.value}</div>
      <div class="metric-desc">${m.desc}</div>
    </div>`).join('');
}

function renderHourly(fdays){
  const c=$('hrscroll');c.innerHTML='';
  const now=Date.now();
  const hours=[];
  fdays.slice(0,2).forEach(d=>d.hour.forEach(h=>hours.push(h)));
  const upcoming=hours.filter(h=>new Date(h.time_epoch*1000)>=now-1800000).slice(0,24);
  if(upcoming.length===0)upcoming.push(...fdays[0].hour.slice(0,24));
  upcoming.forEach((h,i)=>{
    const card=document.createElement('div');
    card.className='hrcard'+(i===0?' now':'');
    card.style.animationDelay=i*.035+'s';
    const lbl=i===0?'Now':fmtTime(h.time_epoch*1000);
    card.innerHTML=`<div class="hrt">${lbl}</div>
      <img class="hrimg" src="https:${h.condition.icon}" alt="${h.condition.text}"/>
      <div class="hrtemp">${tempVal(h.temp_c,h.temp_f)}</div>
      <div class="hrcond">${h.condition.text}</div>
      <div class="hrrain"><i class="fas fa-droplet"></i> ${h.chance_of_rain}%</div>`;
    c.appendChild(card);
  });
  renderCharts(upcoming.slice(0,12));
}
function renderForecast(fdays){
  const g=$('fcgrid');g.innerHTML='';
  fdays.forEach((day,i)=>{
    const card=document.createElement('div');
    card.className='fccard'+(i===0?' today':'');
    card.style.animationDelay=i*.06+'s';
    card.innerHTML=`<div class="fcdayname">${dayName(day.date,i)}</div>
      <img class="fcimg" src="https:${day.day.condition.icon}" alt="${day.day.condition.text}"/>
      <div class="fcmax">${tempVal(day.day.maxtemp_c,day.day.maxtemp_f)}</div>
      <div class="fcmin">${tempVal(day.day.mintemp_c,day.day.mintemp_f)}</div>
      <div class="fccond">${day.day.condition.text}</div>
      <div class="fcrain"><i class="fas fa-droplet"></i>${day.day.daily_chance_of_rain}%</div>`;
    g.appendChild(card);
  });
}

function renderAlerts(alerts){
  const sec=$('alertSec');
  if(!alerts||!alerts.alert||alerts.alert.length===0){sec.style.display='none';return;}
  sec.style.display='block';
  const list=$('alertList');list.innerHTML='';
  alerts.alert.forEach(a=>{
    const box=document.createElement('div');box.className='alertbox';
    box.innerHTML=`<div class="alerthdr"><i class="fas fa-triangle-exclamation"></i>${a.headline||a.event}</div>
      <div class="alertbody">${a.desc?a.desc.substring(0,300)+'…':''}</div>`;
    list.appendChild(box);
  });
}

function buildLineChart(svgId,labelsId,vals,type='temp'){
  const svg=$(svgId),labels=$(labelsId);
  const w=320,h=180,p=18;
  if(!vals.length){svg.innerHTML='';labels.innerHTML='';return;}
  const min=Math.min(...vals),max=Math.max(...vals),range=(max-min)||1;
  const pts=vals.map((v,i)=>{
    const x=p+(i*(w-p*2)/(vals.length-1||1));
    const y=h-p-((v-min)/range)*(h-p*2);
    return{x,y,v};
  });
  const line=pts.map((pt,i)=>(i?'L':'M')+pt.x.toFixed(2)+' '+pt.y.toFixed(2)).join(' ');
  const area=`M ${pts[0].x} ${h-p} L `+pts.map(pt=>`${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`).join(' L ') + ` L ${pts[pts.length-1].x} ${h-p} Z`;
  const cls=type==='hum'?'hum':type==='wind'?'wind':'';
  const gid='g'+svgId;
  svg.innerHTML=`
    <defs>
      <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgba(79,156,249,.42)"/>
        <stop offset="100%" stop-color="rgba(79,156,249,0)"/>
      </linearGradient>
    </defs>
    <line class="chart-axis" x1="${p}" y1="${h-p}" x2="${w-p}" y2="${h-p}"></line>
    <line class="chart-axis" x1="${p}" y1="${p}" x2="${p}" y2="${h-p}"></line>
    <path d="${area}" fill="url(#${gid})"></path>
    <path class="chart-line ${cls}" d="${line}"></path>
    ${pts.map(pt=>`<circle class="chart-dot" cx="${pt.x}" cy="${pt.y}" r="3"></circle>`).join('')}
  `;
  labels.innerHTML=[0,Math.floor(vals.length/2),vals.length-1].map(i=>`<span>${fmtTime(Date.now()+i*3600000)}</span>`).join('');
}
function renderCharts(hours){
  buildLineChart('tempChart','tempLabels',hours.map(h=>isMetric?h.temp_c:h.temp_f),'temp');
  buildLineChart('humChart','humLabels',hours.map(h=>h.humidity),'hum');
  buildLineChart('windChart','windLabels',hours.map(h=>isMetric?h.wind_kph:h.wind_mph),'wind');
}


async function loadPopularCities(){
  const grid=$('popularCitiesGrid');
  grid.innerHTML=popularCities.map(()=>`<div class="city-card skeleton"><div class="skl sk-sb"></div><div class="skl sk-ttl"></div><div class="skl sk-sb"></div></div>`).join('');
  try{
    const cards=await Promise.all(popularCities.map(async city=>{
      const res=await fetch(`${API_URL}?key=${API_KEY}&q=${encodeURIComponent(city)}&days=1&aqi=no&alerts=no`);
      const data=await res.json();
      if(!data.location)return null;
      return `
        <div class="city-card">
          <div class="city-head">
            <div>
              <div class="city-name">${data.location.name}</div>
              <div class="city-meta">${data.location.country}</div>
            </div>
            <img src="https:${data.current.condition.icon}" alt="${data.current.condition.text}" width="44" height="44"/>
          </div>
          <div class="city-temp">${tempVal(data.current.temp_c,data.current.temp_f)}</div>
          <div class="city-meta">${data.current.condition.text} · Wind ${speedVal(data.current.wind_kph,data.current.wind_mph)}</div>
          <div class="city-foot">
            <span class="badge">${data.forecast.forecastday[0].day.daily_chance_of_rain}% rain</span>
            <button class="link-btn" onclick="quickCity('${data.location.name.replace(/'/g,"\\'")}')">View</button>
          </div>
        </div>`;
    }));
    grid.innerHTML=cards.filter(Boolean).join('');
  }catch{
    grid.innerHTML='<div class="city-card"><div class="city-name">Unable to load popular cities right now.</div></div>';
  }
}
function quickCity(city){$('cityInput').value=city;fetchWeather(city);window.scrollTo({top:0,behavior:'smooth'});}

function renderTips(){
  $('tipsGrid').innerHTML=tipsItems.map(t=>`
    <div class="tip-card">
      <div class="tip-icon"><i class="fas ${t.icon}"></i></div>
      <h4>${t.title}</h4>
      <p>${t.text}</p>
    </div>`).join('');
}
function renderNews(){
  $('newsGrid').innerHTML=newsItems.map(n=>`
    <div class="news-card">
      <div class="news-meta"><span class="badge">${n.tag}</span><span class="badge">${n.time}</span></div>
      <h4>${n.title}</h4>
      <p>${n.text}</p>
    </div>`).join('');
}
function renderFaq(){
  $('faqList').innerHTML=faqItems.map((f,i)=>`
    <div class="faq-item">
      <button class="faq-btn">
        <span class="faq-q">${f.q}</span>
        <i class="fas fa-chevron-down"></i>
      </button>
      <div class="faq-answer">${f.a}</div>
    </div>`).join('');
  document.querySelectorAll('.faq-item').forEach(item=>{
    item.querySelector('.faq-btn').onclick=()=>item.classList.toggle('open');
  });
}

async function fetchWeather(city){
  if(!city||!city.trim())return;
  $('emptyState').style.display='none';
  $('errState').style.display='none';
  $('csec').style.display='block';
  $('sdrop').style.display='none';
  setLoading(true);showSkel();
  try{
    const url=`${API_URL}?key=${API_KEY}&q=${encodeURIComponent(city.trim())}&days=7&aqi=yes&alerts=yes`;
    const res=await fetch(url);
    if(!res.ok){
      let errMsg='City not found. Please check the spelling and try again.';
      if(res.status===403)errMsg='API key error. Please check the API key.';
      else if(res.status===400)errMsg=`"${city}" was not found. Try a different city name.`;
      throw{type:'api',msg:errMsg};
    }
    const data=await res.json();
    if(!data.location)throw{type:'api',msg:'No weather data returned.'};
    lastData=data;curCity=data.location.name;
    saveRecent(data.location.name);renderRecent();
    setTheme(data.current.condition.text,data.current.is_day);
    renderCurrent(data);renderUV(data.current);renderAQI(data.current);
    renderHighlights(data);renderMetrics(data);renderHourly(data.forecast.forecastday);
    renderForecast(data.forecast.forecastday);renderAlerts(data.alerts);
    clearInterval(refreshTimer);refreshTimer=setInterval(()=>fetchWeather(curCity),600000);
    setTimeout(()=>{$('csec').scrollIntoView({behavior:'smooth',block:'start'});revealAll();},300);
  }catch(e){
    $('csec').style.display='none';
    $('errState').style.display='block';
    $('errTitle').textContent=e.type==='api'?'City Not Found':'Connection Error';
    $('errMsg').textContent=e.type==='api'?e.msg:'Unable to reach weather service. Please check your internet connection and try again.';
  }finally{setLoading(false);}
}

function initNav(){
  const nav=document.querySelector('.navbar');
  const hmbg=$('hmbg');
  const nl=$('nlinks');
  window.addEventListener('scroll',()=>{
    nav.classList.toggle('scrolled',scrollY>20);
    $('stbtn').classList.toggle('show',scrollY>400);
    setActiveLink();
  });
  hmbg.onclick=()=>{hmbg.classList.toggle('open');nl.classList.toggle('open');};
  nl.querySelectorAll('.nlink').forEach(l=>l.onclick=()=>{hmbg.classList.remove('open');nl.classList.remove('open');});
}
function setActiveLink(){
  const ids=['home','forecast-sec','highlights-sec','cities-sec','faq-sec','about-sec'];
  let active='home';
  ids.forEach(id=>{
    const el=$(id);
    if(el&&window.scrollY>=el.offsetTop-120)active=id;
  });
  document.querySelectorAll('.nlink').forEach(link=>{
    link.classList.toggle('active',link.getAttribute('href')==='#'+active);
  });
}

function getAutocompletePool(){
  const rec=getRecent(),fav=getFavs();
  return [...new Set([...rec,...fav,...popularCities])];
}
function initSearch(){
  const inp=$('cityInput');
  const drop=$('sdrop');
  $('searchBtn').onclick=()=>{const v=inp.value.trim();if(v)fetchWeather(v);};
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'){const v=inp.value.trim();if(v)fetchWeather(v);}});
  inp.addEventListener('input',()=>{
    const v=inp.value.trim().toLowerCase();
    const matches=getAutocompletePool().filter(c=>c.toLowerCase().includes(v)&&v.length>0).slice(0,7);
    if(matches.length){
      drop.innerHTML=matches.map(m=>`<div class="sitem"><span><i class="fas fa-location-dot" style="margin-right:8px"></i>${m}</span><small style="color:var(--t3)">${isFav(m)?'Favorite':'Suggestion'}</small></div>`).join('');
      drop.style.display='block';
    }else drop.style.display='none';
  });
  drop.onclick=e=>{
    const item=e.target.closest('.sitem');
    if(item){
      const text=item.querySelector('span').textContent.trim();
      inp.value=text;
      drop.style.display='none';
      fetchWeather(inp.value);
    }
  };
  document.addEventListener('click',e=>{if(!e.target.closest('.swrap'))drop.style.display='none';});
}

function initTheme(){
  const theme=getStoredTheme();
  document.body.classList.toggle('light',theme==='light');
  updateThemeIcon();
  $('themeBtn').onclick=()=>{
    document.body.classList.toggle('light');
    localStorage.setItem(THEME_KEY,document.body.classList.contains('light')?'light':'dark');
    updateThemeIcon();
  };
}
function updateThemeIcon(){
  $('themeBtn').innerHTML=document.body.classList.contains('light')?'<i class="fas fa-sun"></i>':'<i class="fas fa-moon"></i>';
}
function initUnit(){
  isMetric=getStoredUnit()==='c';
  $('unitLabel').textContent=isMetric?'°C':'°F';
  $('unitBtn').onclick=()=>{
    isMetric=!isMetric;
    setStoredUnit(isMetric?'c':'f');
    $('unitLabel').textContent=isMetric?'°C':'°F';
    if(lastData){
      renderCurrent(lastData);renderHighlights(lastData);renderMetrics(lastData);
      renderHourly(lastData.forecast.forecastday);renderForecast(lastData.forecast.forecastday);
    }
    loadPopularCities();
  };
}
function initGeo(){
  $('geoBtn').onclick=()=>{
    if(!navigator.geolocation){toast('Geolocation unavailable','Your browser does not support location access.');return;}
    navigator.geolocation.getCurrentPosition(async pos=>{
      const q=`${pos.coords.latitude},${pos.coords.longitude}`;
      toast('Location detected','Fetching weather for your current position.');
      fetchWeather(q);
    },()=>toast('Location access denied','Please allow location permission or search manually.'));
  };
}
function initShare(){
  $('shareBtn').onclick=async()=>{
    if(!curCity)return;
    const text=`Weather in ${curCity}${lastData?`: ${lastData.current.condition.text}, ${tempVal(lastData.current.temp_c,lastData.current.temp_f)}`:''}`;
    if(navigator.share){
      try{await navigator.share({title:'WeatherCast',text,url:location.href});}catch{}
    }else{
      navigator.clipboard?.writeText(text);
      toast('Copied weather summary',text);
    }
  };
}
function revealAll(){document.querySelectorAll('.reveal').forEach(el=>el.classList.add('show'))}
function initRevealObserver(){
  const obs=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{if(entry.isIntersecting)entry.target.classList.add('show');});
  },{threshold:.12});
  document.querySelectorAll('.reveal').forEach(el=>obs.observe(el));
}

document.addEventListener('DOMContentLoaded',()=>{
  clock();setInterval(clock,60000);
  initPtc();initNav();initSearch();initTheme();initUnit();initGeo();initRevealObserver();
  renderTips();renderNews();renderFaq();renderRecent();renderFavorites();loadPopularCities();
  $('stbtn').onclick=()=>scrollTo({top:0,behavior:'smooth'});
  $('rbtn').onclick=()=>{if(curCity)fetchWeather(curCity);};
  $('retryBtn').onclick=()=>{$('errState').style.display='none';$('emptyState').style.display='block';$('cityInput').focus();};
  $('favBtn').onclick=()=>{if(curCity)toggleFav(curCity);};
  initShare();
  const recent=getRecent();
  if(recent.length>0)fetchWeather(recent[0]);
});
