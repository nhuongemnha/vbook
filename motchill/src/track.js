load('config.js');
function execute(url) {
    if (!url || !/^https?:\/\//i.test(url)) return Response.error('Không có nguồn phát');
    if (/\/(?:embed|player)\//i.test(url)) {
        return Response.success({
            type: 'iframe',
            data: url,
            host: 'https://a.motchill.win',
            headers: { 'Referer': BASE_URL + '/' },
            timeSkip: []
        });
    }
    var mime = /\.mp4(?:\?|$)/i.test(url) ? 'video/mp4' : 'application/x-mpegURL';
    return Response.success({ type: 'native', data: url, host: BASE_URL, mimeType: mime,
        headers: { 'Referer': 'https://a.motchill.win/' }, timeSkip: [] });
}
