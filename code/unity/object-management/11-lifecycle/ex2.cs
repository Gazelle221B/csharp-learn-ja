Game game = new Game();
Shape a = game.AddShape("A");
Shape b = game.AddShape("B");
Shape c = game.AddShape("C");
Shape d = game.AddShape("D");
Shape e = game.AddShape("E");
game.Show("はじめ");

game.MarkAsDying(c);
game.Show("C が縮み始める");
game.MarkAsDying(a);
game.Show("A が縮み始める");
game.MarkAsDying(c);
game.Show("C をもう一度");
game.MarkAsDying(a);
game.Show("A をもう一度");
game.MarkAsDying(b);
game.Show("B が縮み始める");

game.Kill(c);
game.Show("C を回収");
game.Kill(a);
game.Show("A を回収");
game.Kill(e);
game.Show("元気な E を回収");
game.Kill(e);
game.Show("E をもう一度");
game.Kill(b);
game.Show("B を回収");
game.Kill(d);
game.Show("元気な D を回収");

Shape f = game.AddShape("F");
Shape g = game.AddShape("G");
game.AddShape("H");
game.Show("F・G・H を足す");
game.MarkAsDying(g);
game.Show("G が縮み始める");
game.Kill(f);
game.Show("元気な F を回収");
// 一覧に入れていない形は、番号を -1 にしておく
game.Kill(new Shape("I", -1));
game.Show("一覧にない I を回収");

// 縮む側の途中から回収すると、先頭を回収した時とは違う穴があく
Game other = new Game();
Shape a2 = other.AddShape("A");
Shape b2 = other.AddShape("B");
Shape c2 = other.AddShape("C");
other.AddShape("D");
other.AddShape("E");
other.MarkAsDying(c2);
other.MarkAsDying(a2);
other.MarkAsDying(b2);
other.Show("別の一覧で三つが縮む");
other.Kill(a2);
other.Show("途中の A を回収");

class Game
{
    readonly List<Shape> shapes = new List<Shape>();
    int dyingShapeCount;

    public Shape AddShape(string name)
    {
        Shape shape = new Shape(name, shapes.Count);
        shapes.Add(shape);
        return shape;
    }

    public void MarkAsDying(Shape shape)
    {
        if (ContainsShape(shape)) MarkAsDyingImmediately(shape);
    }

    public void Kill(Shape shape)
    {
        if (ContainsShape(shape)) KillImmediately(shape);
    }

    // 覚えている番号の場所に、その形が本当にいるかを確かめる
    bool ContainsShape(Shape shape) =>
        shape.SaveIndex >= 0 && shape.SaveIndex < shapes.Count
        && shapes[shape.SaveIndex] == shape;

    void MarkAsDyingImmediately(Shape shape)
    {
        int index = shape.SaveIndex;
        if (index < dyingShapeCount) return;
        shapes[dyingShapeCount].SaveIndex = index;
        shapes[index] = shapes[dyingShapeCount];
        shape.SaveIndex = dyingShapeCount;
        shapes[dyingShapeCount++] = shape;
    }

    void KillImmediately(Shape shape)
    {
        int index = shape.SaveIndex;
        if (index < dyingShapeCount)
        {
            dyingShapeCount--;
            if (index < dyingShapeCount)
            {
                // 縮む側の最後を移すと、穴は境目へ動く
                shapes[dyingShapeCount].SaveIndex = index;
                shapes[index] = shapes[dyingShapeCount];
                index = dyingShapeCount;
            }
        }

        // 最後に、一覧の末尾の形で穴を埋める
        int last = shapes.Count - 1;
        if (index < last)
        {
            shapes[last].SaveIndex = index;
            shapes[index] = shapes[last];
        }
        shapes.RemoveAt(last);
    }

    // 縦線の左が縮んでいる形、右が元気な形
    public void Show(string title)
    {
        string line = "";
        for (int i = 0; i <= shapes.Count; i++)
        {
            if (i == dyingShapeCount) line += " |";
            if (i < shapes.Count)
                line += $" {shapes[i].name}{shapes[i].SaveIndex}";
        }
        Console.WriteLine(title);
        Console.WriteLine($" {line}");
    }
}

// Unity の形の代わりに、ここだけの小さな型を用意しています。
class Shape
{
    public readonly string name;
    public int SaveIndex { get; set; }

    public Shape(string name, int saveIndex)
    {
        this.name = name;
        SaveIndex = saveIndex;
    }
}
