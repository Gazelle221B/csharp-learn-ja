using System.Collections.Frozen;

var draft = new Dictionary<string, string>
{
    ["M31"] = "アンドロメダ銀河",
    ["M42"] = "オリオン大星雲",
};
FrozenDictionary<string, string> catalog = draft.ToFrozenDictionary();

// 元の辞書を直しても、作り終えた早見表は変わらない
draft["M42"] = "書きかけ";

string[] questions = ["M42", "M200"];
foreach (string id in questions)
{
    string answer = catalog.TryGetValue(id, out string? name) ? name : "表にない";
    Console.WriteLine($"{id}: {answer}");
}
