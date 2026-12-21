#define TRIAL

// TRIAL という記号があるので、#if から #else までが残る
#if TRIAL
var (edition, limit) = ("お試し版", 3);
#else
var (edition, limit) = ("製品版", 100);
#endif

Console.WriteLine($"{edition}です");
Console.WriteLine($"注文は {limit} 個まで");
