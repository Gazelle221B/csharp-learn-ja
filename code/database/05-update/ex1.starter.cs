var scores = new Dictionary<int, int?>
{
    [11] = 4, [12] = null, [13] = 5, [14] = 0
};
foreach (int id in new[] { 14, 12, 99, 12 })
{
    // TODO: 存在する未採点の記録に 3 点を入れ、変更したときだけ表示
}
