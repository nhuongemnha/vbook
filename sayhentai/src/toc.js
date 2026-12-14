function execute(url) {
  var res = fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36" } });
  if (!res || !res.ok) return Response.error("Không lấy được danh sách chương. HTTP " + (res ? res.status : "unknown") + ".");
  var doc = res.html();
  var links = doc.select(".bxcl a[href], .cl ul li a[href], .eplister a[href], .chapter-list a[href], a[href*='chapter']");
  var out = [], seen = {};
  for (var i = 0; i < links.size(); i++) {
    var a = links.get(i), href = a.attr("abs:href"), name = a.text().trim();
    if (!href || !name || seen[href]) continue;
    if (href.indexOf("sayhentai.cx") < 0) continue;
    seen[href] = true;
    out.push({ name: name, url: href });
  }
  if (out.length === 0) return Response.error("Không tìm thấy chương. Có thể website đã đổi giao diện hoặc Cloudflare chặn truy cập.");
  return Response.success(out);
}
