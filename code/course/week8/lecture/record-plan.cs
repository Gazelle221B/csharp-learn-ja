MeetingPlan original = new MeetingPlan("公民館", 45);
MeetingPlan same = new MeetingPlan("公民館", 45);
MeetingPlan longer = original with { Minutes = 60 };
Console.WriteLine($"元の予定 {original.Place} {original.Minutes}分");
Console.WriteLine($"変更後 {longer.Place} {longer.Minutes}分");
Console.WriteLine(original == same);
Console.WriteLine(original == longer);

record MeetingPlan(string Place, int Minutes);
