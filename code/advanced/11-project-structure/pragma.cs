#region 値段の表
int bread = 150;
int milk = 120;
#endregion

// 値を入れただけで使っていない変数。警告 CS0219 が出る
int unused = 0;

#pragma warning disable CS0219
// ここから restore までは、CS0219 を知らせない
int later = 0;
#pragma warning restore CS0219

Console.WriteLine(bread + milk);
