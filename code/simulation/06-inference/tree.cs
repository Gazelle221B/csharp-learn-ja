decimal red = 0.8m;
decimal blue = 0.5m;

decimal score = 2 * red - blue + 0.1m;
string byScore = score >= 1.0m ? "夕焼け" : "その他";
Console.WriteLine($"得点で判定 → {byScore}");

string byTree;
if (red < 0.6m)
    byTree = "その他";
else if (blue <= 0.4m)
    byTree = "夕焼け";
else
    byTree = "その他";
Console.WriteLine($"木で判定 → {byTree}");
