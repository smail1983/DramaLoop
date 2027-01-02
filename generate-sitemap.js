const fs=require('node:fs');
const data=JSON.parse(fs.readFileSync('series-data.json','utf8'));
const base='https://dramaloop.site';
const repo='https://raw.githubusercontent.com/smail1983/DramaLoop/main/';
const esc=value=>String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
const validDate=value=>/^\d{4}-\d{2}-\d{2}$/.test(value||'')?value:null;
const staticUrls=['/','/series.html','/about.html','/privacy.html','/disclaimer.html','/rajli-machi-rajli/'];
const entries=staticUrls.map(path=>({url:base+path}));
const videos=[];
for(const [slug,series] of Object.entries(data.series||{})){
  for(const [episode,item] of Object.entries(series.episodes||{})){
    const url=base+'/'+slug+'/ep-'+episode+'/';
    const date=validDate(item.datePublished);
    entries.push({url,lastmod:date});
    const file=String(item.file||'');
    if(!file) continue;
    const contentUrl=/^https?:\/\//i.test(file)?file:repo+file.split('/').map(encodeURIComponent).join('/');
    const thumbnailUrl=base+'/assets/generated/'+slug+'-ep-'+episode+'.webp';
    const description=item.summary||('شاهد '+(item.title||('الحلقة '+episode))+' من مسلسل '+series.title+'.');
    videos.push({url,title:item.title||('الحلقة '+episode),description,thumbnailUrl,contentUrl,date});
  }
}
const urlset='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+entries.map(({url,lastmod})=>'  <url><loc>'+esc(url)+'</loc>'+(lastmod?'<lastmod>'+esc(lastmod)+'</lastmod>':'')+'</url>').join('\n')+'\n</urlset>\n';
fs.writeFileSync('sitemap.xml',urlset);
const videoXml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n'+videos.map(v=>'  <url><loc>'+esc(v.url)+'</loc><video:video><video:thumbnail_loc>'+esc(v.thumbnailUrl)+'</video:thumbnail_loc><video:title>'+esc(v.title)+'</video:title><video:description>'+esc(v.description)+'</video:description><video:content_loc>'+esc(v.contentUrl)+'</video:content_loc><video:player_loc allow_embed="yes">'+esc(v.url)+'</video:player_loc>'+(v.date?'<video:publication_date>'+esc(v.date)+'</video:publication_date>':'')+'</video:video></url>').join('\n')+'\n</urlset>\n';
fs.writeFileSync('video-sitemap.xml',videoXml);
console.log('Generated '+entries.length+' canonical URLs and '+videos.length+' video entries from series-data.json.');
