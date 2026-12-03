// Queue<T>: 先入れ先出し(FIFO)。行列に並ぶイメージ。
var queue = new Queue<string>();
queue.Enqueue("Aさん");
queue.Enqueue("Bさん");
queue.Enqueue("Cさん");
Console.WriteLine($"先頭は {queue.Peek()}");            // 取り出さずに確認
Console.WriteLine($"呼び出し: {queue.Dequeue()}");      // 先頭を取り出す
Console.WriteLine($"呼び出し: {queue.Dequeue()}");
Console.WriteLine($"残り: {queue.Count} 人");

// Stack<T>: 後入れ先出し(LIFO)。積み重ねた皿のイメージ。
var stack = new Stack<int>();
stack.Push(1);
stack.Push(2);
stack.Push(3);
Console.WriteLine($"一番上は {stack.Peek()}");
Console.WriteLine($"取り出し: {stack.Pop()}");
Console.WriteLine($"取り出し: {stack.Pop()}");
Console.WriteLine($"残り: {stack.Count}");

// 空のものから取り出すと例外になる。TryDequeue / TryPop なら安全。
var empty = new Queue<int>();
if (!empty.TryDequeue(out int value))
{
    Console.WriteLine("空なので取り出せませんでした");
}
