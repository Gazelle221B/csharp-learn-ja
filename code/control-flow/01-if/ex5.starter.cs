bool hasTicket = false;
bool isMember = true;
bool hallFull = true;  // 広間は満員
bool roomFull = false; // 小部屋には空きがある

// TODO: 「満員ではない」かつ「チケットか会員証がある」を条件式で書く
//   広間は hallFull、小部屋は roomFull を使う
bool canEnterHall = hasTicket;
bool canEnterRoom = hasTicket;

Console.WriteLine($"広間: {canEnterHall}");
Console.WriteLine($"小部屋: {canEnterRoom}");
