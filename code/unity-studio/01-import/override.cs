// プレハブに保存した値と、置いた台ごとの上書き
var prefab = new Dictionary<string, int>
{
    ["高さ"] = 80,
    ["明るさ"] = 5,
};
var a = new Dictionary<string, int>();
var b = new Dictionary<string, int> { ["高さ"] = 120 };

Show("はじめ");
prefab["高さ"] = 90;
prefab["明るさ"] = 7;
Show("プレハブを 90 と 7 にした");
b.Remove("高さ");                 // Revert にあたる
Show("B の上書きを外した");

int Read(Dictionary<string, int> own, string key) =>
    own.TryGetValue(key, out int value) ? value : prefab[key];

void Show(string title)
{
    Console.WriteLine(title);
    Console.WriteLine($"  A {Read(a, "高さ")} cm 明るさ {Read(a, "明るさ")}");
    Console.WriteLine($"  B {Read(b, "高さ")} cm 明るさ {Read(b, "明るさ")}");
}
