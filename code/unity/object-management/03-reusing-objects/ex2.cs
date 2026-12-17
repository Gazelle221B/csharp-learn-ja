ShapeFactory factory = new ShapeFactory(true);
ShapeFactory other = new ShapeFactory(true);
ShapeFactory noPool = new ShapeFactory(false);

Console.WriteLine("新しく作る");
Shape first = Take(factory, 0);
Shape second = Take(factory, 0);
Shape sphere = Take(factory, 1);

Console.WriteLine("工場へ返す");
Return(factory, first);
Return(factory, second);
Return(factory, sphere);

Console.WriteLine("同じ形をもう一度返す");
Return(factory, first);

Console.WriteLine("プールから借りる");
Take(factory, 0);
Take(factory, 0);
Take(factory, 0);
Shape borrowed = Take(factory, 1);

Console.WriteLine("別の工場へ返す");
Return(other, borrowed);
Take(other, 1);

Console.WriteLine("使い回さない工場");
Shape single = Take(noPool, 0);
Return(noPool, single);
Take(noPool, 0);

static Shape Take(ShapeFactory factory, int shapeId)
{
    Shape shape = factory.Get(shapeId);
    Show(shape, factory);
    return shape;
}

static void Return(ShapeFactory factory, Shape shape)
{
    factory.Reclaim(shape);
    Show(shape, factory);
}

static void Show(Shape shape, ShapeFactory factory)
{
    string state = shape.activeSelf ? "使用中" : "待機中";
    if (shape.destroyed) state = "破棄";
    Console.WriteLine(
        $"{shape.number} 号: {state}、プール {factory.PoolCounts}");
}

class ShapeFactory
{
    static int createdCount;
    readonly bool recycle;

    // 0 番は立方体、1 番は球のプール
    readonly List<Shape>[] pools = { new List<Shape>(), new List<Shape>() };

    public string PoolCounts => $"{pools[0].Count}・{pools[1].Count}";

    public ShapeFactory(bool recycle) => this.recycle = recycle;

    public Shape Get(int shapeId)
    {
        Shape shape = TakeShape(shapeId);
        shape.SetActive(true);
        return shape;
    }

    Shape TakeShape(int shapeId)
    {
        if (recycle)
        {
            List<Shape> pool = pools[shapeId];
            if (pool.Count > 0)
            {
                // 末尾から取れば、残りの形を前へ詰めずに済む
                int last = pool.Count - 1;
                Shape shape = pool[last];
                pool.RemoveAt(last);
                return shape;
            }
        }
        return Instantiate(shapeId);
    }

    public void Reclaim(Shape shape)
    {
        // 別の工場の形と、もう返した形は受け取らない
        if (shape.OriginFactory != this || !shape.activeSelf) return;
        if (!recycle)
        {
            Destroy(shape);
            return;
        }

        pools[shape.ShapeId].Add(shape);
        shape.SetActive(false);
    }

    Shape Instantiate(int shapeId) => new Shape(this, shapeId, ++createdCount);

    static void Destroy(Shape shape) => shape.destroyed = true;
}

// Unity の形の代わりに、ここだけの小さな型を用意しています。
class Shape
{
    public readonly ShapeFactory OriginFactory;
    public readonly int ShapeId, number;
    public bool activeSelf, destroyed;

    public Shape(ShapeFactory originFactory, int shapeId, int number)
    {
        OriginFactory = originFactory;
        ShapeId = shapeId;
        this.number = number;
    }

    public void SetActive(bool value) => activeSelf = value;
}
