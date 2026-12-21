var forest = new Picture("森");
var weak = new WeakReference<Picture>(forest);

// forest が絵を強く指しているあいだは、GC は片付けない
if (weak.TryGetTarget(out Picture? picture))
{
    Console.WriteLine($"手元にある: {picture.Name}");
}
else
{
    Console.WriteLine("片付けられていた");
}

// ここまで forest が絵を強く指し続けると GC に伝える
GC.KeepAlive(forest);

record Picture(string Name);
