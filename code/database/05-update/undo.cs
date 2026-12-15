var scores = new Dictionary<int, int?>
{
    [11] = 4, [12] = null, [13] = 5, [14] = 0
};
var draft = new Dictionary<int, int?>(scores);
draft[12] = 3;
bool added = draft.TryAdd(13, null);
if (added) scores = draft;
Console.WriteLine(added ? "確定" : "取消");
Console.WriteLine(scores[12]?.ToString() ?? "未採点");
