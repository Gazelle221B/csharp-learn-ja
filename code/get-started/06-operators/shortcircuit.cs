int divisor = 0;

// 先に 0 か確かめると、0 での割り算を避けられる
bool quotientAboveOne = divisor != 0 && 10 / divisor > 1;
bool needsReview = divisor == 0 || 10 / divisor <= 1;
Console.WriteLine($"商が 1 より大きい: {quotientAboveOne}");
Console.WriteLine($"見直しが必要: {needsReview}");
