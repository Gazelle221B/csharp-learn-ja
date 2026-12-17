Box shelf = new Box();
shelf.Count = 10;
Box bag = new Box();
bag.Count = 1;

Move(shelf, bag, 4);
Console.WriteLine($"棚 {shelf.Count} 個、かばん {bag.Count} 個");

Box same = shelf;   // 同じ棚を、もう 1 つの変数からも指す
Move(bag, same, 2);
Console.WriteLine($"棚 {shelf.Count} 個、かばん {bag.Count} 個");

Move(shelf, bag, 8);
Console.WriteLine($"棚 {shelf.Count} 個、かばん {bag.Count} 個");

// giver から receiver へ、count 個を移す
void Move(Box giver, Box receiver, int count)
{
    giver.Count -= count;
    receiver.Count += count;
}

class Box
{
    public int Count;
}
