load('config.js');

function execute(url) {
    if (!url || !/^https?:\/\//i.test(url)) return Response.error("Không có link video trực tiếp");
    var lower = url.toLowerCase();
    var mime = "application/x-mpegURL";
    if (lower.indexOf(".mp4") >= 0) mime = "video/mp4";
    else if (lower.indexOf(".mpd") >= 0) mime = "application/dash+xml";

    var host = "";
    var m = url.match(/^(https?:\/\/[^\/]+)/i);
    if (m) host = m[1];
    return Response.success({
        type: "native",
        data: url,
        host: host,
        mimeType: mime,
        headers: { "Referer": BASE_URL + "/" },
        timeSkip: []
    });
}
