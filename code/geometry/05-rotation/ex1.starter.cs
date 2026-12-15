foreach (int angle in new[] { -725, -10, 360, 725 })
{
    // TODO: 0以上360未満に直す
    int wrapped = angle;
    Console.WriteLine($"{wrapped}度");
}
