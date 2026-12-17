bool hasTicket = false;
bool isMember = true;
bool hallFull = true;  // 広間は満員
bool roomFull = false; // 小部屋には空きがある

bool canEnterHall = !hallFull && (hasTicket || isMember);
bool canEnterRoom = !roomFull && (hasTicket || isMember);

Console.WriteLine($"広間: {canEnterHall}");
Console.WriteLine($"小部屋: {canEnterRoom}");
