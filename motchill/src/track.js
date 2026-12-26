load('config.js');
function execute(url) {
    if (!url || !/^https?:\/\//i.test(url)) return Response.error('Không có nguồn phát MotChill');

    // MotChill serves a browser player at a.motchill.win/embed/<id>/<id>.
    // Its internal <video> uses a blob: URL, so keep the signed embed URL
    // and render it as an iframe instead of trying to play/download the blob.
    if (/\/embed\//i.test(url) || /\/player\//i.test(url) || /a\.motchill\./i.test(url)) {
        return Response.success({
            type: 'iframe',
            data: url,
            host: 'https://a.motchill.win',
            headers: { 'Referer': 'https://motchill.win/', 'Origin': 'https://motchill.win' },
            timeSkip: []
        });
    }

    var mime = /\.mp4(?:\?|$)/i.test(url) ? 'video/mp4' : 'application/x-mpegURL';
    return Response.success({
        type: 'native', data: url, host: 'https://motchill.win', mimeType: mime,
        headers: { 'Referer': 'https://a.motchill.win/' }, timeSkip: []
    });
}
