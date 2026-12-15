(int Raw, int Expected)[] marks = [(95, 10), (100, 0), (105, -10)];
foreach (var mark in marks)
{
    int shown = (mark.Raw - 100) * 2;
    // TODO: 表示と見本を比べ、ずれた行だけを出す。
}
