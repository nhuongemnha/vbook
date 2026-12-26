load('config.js');
function execute(url){var r=fetch(url);if(!r.ok)return null;var html=r.text(),m=html.match(/<iframe\b[^>]*src=["']([^"']+)["']/i);if(!m)m=html.match(/(?:src|url)\s*[:=]\s*["'](https?:\/\/[^"']+\/embed\/[^"']+)["']/i);if(!m)return null;return Response.success([{title:"MotChill Player",data:absUrl(m[1])}]);}
