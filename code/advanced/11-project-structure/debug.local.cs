// dotnet run は、何も指定しなければ Debug の構成でビルドする
#if DEBUG
Console.WriteLine("Debug: 途中の値も表示する");
#else
Console.WriteLine("Release: 結果だけ表示する");
#endif
