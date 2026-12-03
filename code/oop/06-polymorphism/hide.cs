Base viaBase = new Derived();
Derived viaDerived = new Derived();

// virtual / override: 変数の型に関係なく、実体(Derived)のメソッドが呼ばれる
Console.WriteLine(viaBase.Virt());
Console.WriteLine(viaDerived.Virt());

// new による隠蔽: 変数の型で呼ばれるメソッドが変わる
Console.WriteLine(viaBase.Hide());
Console.WriteLine(viaDerived.Hide());

class Base
{
    public virtual string Virt() => "Base.Virt";
    public string Hide() => "Base.Hide";
}

class Derived : Base
{
    public override string Virt() => "Derived.Virt";

    // 同名のメソッドを「隠す」。上書きではない
    public new string Hide() => "Derived.Hide";
}
