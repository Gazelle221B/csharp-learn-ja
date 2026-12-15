(string Name, string Axis, int Zero, int Sign, int Scale)[] joints =
[
    ("台", "左右", 40, 1, 1),
    ("羽", "上下", 100, -1, 2)
];
int[] raw = [60, 90];
for (int i = 0; i < joints.Length; i++)
{
    var j = joints[i];
    int angle = (raw[i] - j.Zero) * j.Sign * j.Scale;
    Console.WriteLine($"{j.Name} {j.Axis} {angle} 度");
}
