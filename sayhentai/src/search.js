function execute(key, page) {
  var target = "https://sayhentai.cx/?s=" + encodeURIComponent(key);
  if (page) target += "&paged=" + page;
  var res = fetch(target, { headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36" } });
  if (!res || !res.ok) return Response.error("Tìm kiếm thất bại. HTTP " + (res ? res.status : "unknown") + ". Website có thể đang yêu cầu xác minh trình duyệt.");
  var doc = res.html();
  var cards = doc.select("#slide-top .item, .listupd .bs, .listupd .utao, .bs, .item");
  var data = [];
  for (var i = 0; i < cards.size(); i++) {
    var el = cards.get(i), a = el.select("a[href]").first();
    if (!a) continue;
    var img = el.select("img").first();
    var title = a.attr("title") || a.text() || (img ? img.attr("alt") : "");
    var cover = img ? (img.attr("data-src") || img.attr("data-lazy-src") || img.attr("src")) : "";
    var link = a.attr("abs:href");
    if (title && link && link.indexOf("sayhentai.cx") >= 0)
      data.push({ name: title.trim(), link: link, cover: cover });
  }
  var next = doc.select("a.next, a[rel=next]").first();
  return Response.success(data, next ? next.attr("abs:href") : null);
}
