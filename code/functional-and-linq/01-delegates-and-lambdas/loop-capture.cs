// for の変数は 1 つだけ作られ、ラムダ式はそれを共有してしまう
var actions = new List<Action>();
for (int i = 0; i < 3; i++)
{
    actions.Add(() => Console.Write($"{i} "));
}
foreach (var action in actions) action();
Console.WriteLine();

// 対策: ループの中で、その回だけのコピーを作る
var fixedActions = new List<Action>();
for (int i = 0; i < 3; i++)
{
    int copy = i;
    fixedActions.Add(() => Console.Write($"{copy} "));
}
foreach (var action in fixedActions) action();
Console.WriteLine();

// foreach の変数は 1 回ごとに作り直されるので、そのままで安全
var fromForeach = new List<Action>();
foreach (var word in new[] { "a", "b", "c" })
{
    fromForeach.Add(() => Console.Write($"{word} "));
}
foreach (var action in fromForeach) action();
Console.WriteLine();
