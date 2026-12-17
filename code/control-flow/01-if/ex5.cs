bool hasTicket = false;
bool isMember = true;
bool hallFull = false; // 広間が満員なら true
bool canEnterHall = !hallFull && (hasTicket || isMember);
Console.WriteLine($"会員証だけ: {canEnterHall}");

hasTicket = true;
isMember = false;
canEnterHall = !hallFull && (hasTicket || isMember);
Console.WriteLine($"チケットだけ: {canEnterHall}");

hasTicket = false;
isMember = false;
canEnterHall = !hallFull && (hasTicket || isMember);
Console.WriteLine($"どちらもない: {canEnterHall}");

hasTicket = true;
isMember = true;
hallFull = true;
canEnterHall = !hallFull && (hasTicket || isMember);
Console.WriteLine($"両方あるが満員: {canEnterHall}");

hasTicket = true;
isMember = true;
hallFull = false;
canEnterHall = !hallFull && (hasTicket || isMember);
Console.WriteLine($"両方あって空いている: {canEnterHall}");

hasTicket = true;
isMember = false;
hallFull = true;
canEnterHall = !hallFull && (hasTicket || isMember);
Console.WriteLine($"チケットがあるが満員: {canEnterHall}");
