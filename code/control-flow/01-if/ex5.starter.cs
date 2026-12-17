bool hasTicket = false;
bool isMember = true;
bool hallFull = false; // 広間が満員なら true

// TODO 1: 「満員ではない」かつ「チケットか会員証がある」を条件式で書く
bool canEnterHall = hasTicket;
Console.WriteLine($"会員証だけ: {canEnterHall}");

hasTicket = true;
isMember = false;
canEnterHall = hasTicket; // TODO 2: 同じ条件式を写す
Console.WriteLine($"チケットだけ: {canEnterHall}");

hasTicket = false;
isMember = false;
canEnterHall = hasTicket; // TODO 3: 同じ条件式を写す
Console.WriteLine($"どちらもない: {canEnterHall}");

hasTicket = true;
isMember = true;
hallFull = true;
canEnterHall = hasTicket; // TODO 4: 同じ条件式を写す
Console.WriteLine($"両方あるが満員: {canEnterHall}");

hasTicket = true;
isMember = true;
hallFull = false;
canEnterHall = hasTicket; // TODO 5: 同じ条件式を写す
Console.WriteLine($"両方あって空いている: {canEnterHall}");

hasTicket = true;
isMember = false;
hallFull = true;
canEnterHall = hasTicket; // TODO 6: 同じ条件式を写す
Console.WriteLine($"チケットがあるが満員: {canEnterHall}");
