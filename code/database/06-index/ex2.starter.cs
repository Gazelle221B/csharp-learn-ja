var teas = new Dictionary<int, string>
{
    [1] = "煎茶", [2] = "紅茶", [3] = "ほうじ茶"
};
var cache = new Dictionary<int, string>(teas);
teas[1] = "朝の煎茶";
// TODO: 変更した茶葉の写しを消す
foreach (int key in new[] { 1, 2, 1 })
{
    // TODO: 写しがないときだけ再読込を知らせて補い、名前を表示
}
