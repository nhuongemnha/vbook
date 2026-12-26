load('config.js');
function execute(url){return Response.success({data:url,type:"embed",headers:{"Referer":BASE_URL+"/"},host:BASE_URL,timeSkip:[]});}
