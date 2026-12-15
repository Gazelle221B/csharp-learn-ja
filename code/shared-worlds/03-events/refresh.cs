string panel = "閉";
int sounds = 0;

void Draw(string state)
{
    panel = state;
    Console.WriteLine($"解説{panel} 音{sounds}回");
}

sounds++;
Draw("開");
Draw("開");
Draw("閉");
