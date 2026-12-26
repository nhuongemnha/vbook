load('config.js');
function execute(url,page){page=parseInt(page||"1",10);if(!page||page<1)page=1;var target=url||BASE_URL+"/";if(page>1)target+=(target.indexOf("?")>=0?"&":"?")+"page="+page;var r=fetch(target);if(!r.ok)return null;var list=parseMovieCards(r.text());return Response.success(list,list.length>=12?String(page+1):null);}
