string? countText = Console.ReadLine();
List<OutingPlan> plans = new List<OutingPlan>();
// TODO: 候補数と各行を確認し、同じ候補を除いてから表示しましょう。

record OutingPlan(string Place, int Minutes);
