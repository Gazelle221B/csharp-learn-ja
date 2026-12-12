// 牧羊犬のクラスが、キーを読む・歩く・描く・鳴く の全部を持っています。
// ヒツジは、犬のクラスを写して作りました。写した後で、犬にだけ柵の判定を足しました。
string keys = "aaa"; // 1 フレームに 1 文字。a は左へ、d は右へ、. は何もしない
Dog dog = new Dog(2);
Sheep sheep = new Sheep(4);

for (int frame = 1; frame <= keys.Length; frame++)
{
    char[] field = NewField();
    dog.Update(keys[frame - 1], field);
    sheep.Update(field);
    Console.WriteLine($"{frame}: {string.Join("", field)}{dog.Voice}");
}

// 左端と右端(位置 0 と 7)が柵 # の、8 マスの牧場です。
char[] NewField()
{
    char[] field = new char[8];
    for (int i = 0; i < field.Length; i++)
    {
        field[i] = i == 0 || i == field.Length - 1 ? '#' : '.';
    }
    return field;
}

class Dog
{
    public Dog(int position) => Position = position;
    public int Position { get; private set; }
    public string Voice { get; private set; } = "";

    public void Update(char key, char[] field)
    {
        // キーを読む
        int step = key == 'a' ? -1 : key == 'd' ? 1 : 0;
        // 歩く(後から足した柵の判定: 位置 1〜6 のマスだけ)
        int next = Position + step;
        Voice = "";
        if (next >= 1 && next <= 6) Position = next;
        else if (step != 0) Voice = "  犬「ワン」";
        // 描く
        field[Position] = 'D';
    }
}

class Sheep
{
    int step = 1;
    public Sheep(int position) => Position = position;
    public int Position { get; private set; }

    public void Update(char[] field)
    {
        // 歩く(柵の判定を足す前の犬を写したので、柵で止まらない)
        Position += step;
        // 描く
        field[Position] = 'S';
    }
}
