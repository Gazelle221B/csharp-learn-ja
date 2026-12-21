var forest = new Picture("森");
var weak = new WeakReference<Picture>(forest);

// forest が指しているあいだは、GC は片付けない
if (weak.TryGetTarget(out Picture? picture))
{
    Console.WriteLine($"手元にある: {picture.Name}");
}
else
{
    Console.WriteLine("片付けられていた");
}

record Picture(string Name);
