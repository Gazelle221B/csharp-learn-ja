// プロパティは、フィールドのように読み書きでき、中ではメソッドのように動く
Thermostat t = new Thermostat();
t.Target = 22;
Console.WriteLine(t.Target);

t.Target = 80;              // 範囲外。set の中で弾く
Console.WriteLine(t.Target);

class Thermostat
{
    private int target = 20;    // 裏で値を持つフィールド(バッキングフィールド)

    public int Target
    {
        get { return target; }
        set
        {
            // value は代入された値。範囲を超えたら無視する
            if (value < 10 || value > 30)
            {
                Console.WriteLine($"{value} は範囲外です");
                return;
            }
            target = value;
        }
    }
}
