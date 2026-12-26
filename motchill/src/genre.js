load('config.js');
function execute() {
    var groups = [
        { title: "Thể loại", path: "the-loai", items: [
            ["Hành Động", "hanh-dong"], ["Tình Cảm", "tinh-cam"], ["Hài Hước", "hai-huoc"],
            ["Kinh Dị", "kinh-di"], ["Viễn Tưởng", "vien-tuong"], ["Hoạt Hình", "hoat-hinh"],
            ["Phiêu Lưu", "phieu-luu"], ["Tâm Lý", "tam-ly"], ["Võ Thuật", "vo-thuat"],
            ["Hình Sự", "hinh-su"], ["Cổ Trang", "co-trang"], ["Gia Đình", "gia-dinh"]
        ]},
        { title: "Quốc gia", path: "quoc-gia", items: [
            ["Trung Quốc", "trung-quoc"], ["Hàn Quốc", "han-quoc"], ["Nhật Bản", "nhat-ban"],
            ["Thái Lan", "thai-lan"], ["Âu Mỹ", "au-my"], ["Việt Nam", "viet-nam"],
            ["Đài Loan", "dai-loan"], ["Ấn Độ", "an-do"]
        ]}
    ];
    var out = [];
    for (var i = 0; i < groups.length; i++) {
        for (var j = 0; j < groups[i].items.length; j++) {
            out.push({ title: groups[i].title + ": " + groups[i].items[j][0], input: BASE_URL + "/" + groups[i].path + "/" + groups[i].items[j][1], script: "gen.js" });
        }
    }
    return Response.success(out);
}
