load('config.js');
function execute(key,page){page=parseInt(page||"1",10);if(!page||page<1)page=1;var r=fetch(BASE_URL+"/tim-kiem",{queries:{q:key}});if(!r.ok)return null;var list=parseMovieCards(r.text());return Response.success(list,list.length>=12?String(page+1):null);}
