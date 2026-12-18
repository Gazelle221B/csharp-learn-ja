List<Student> students =
[
    new Student("花子", 82),
    new Student("太郎", 95),
    new Student("次郎", 70),
];

// Sort は、要素が IComparable<T> を実装していれば並べ替えられる
students.Sort();

foreach (Student s in students)
{
    Console.WriteLine($"{s.Name}: {s.Score}");
}

class Student(string name, int score) : IComparable<Student>
{
    public string Name { get; } = name;
    public int Score { get; } = score;

    // 負:自分が先 / 0:同じ / 正:自分が後
    // ここでは点数の高い順にする
    public int CompareTo(Student? other) => other is null ? 1 : other.Score.CompareTo(Score);
}
