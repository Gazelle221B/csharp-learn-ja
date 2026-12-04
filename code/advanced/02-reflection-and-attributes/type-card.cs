object card = new LoanCard();
Console.WriteLine(typeof(LoanCard).Name);
Console.WriteLine(card.GetType().Name);
Console.WriteLine(typeof(LoanCard) == card.GetType());

class LoanCard
{
    public string Title { get; set; } = "星の図鑑";
}
