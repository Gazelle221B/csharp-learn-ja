var tags = new List<Tag> { new("朝"), new("昼"), new("夜") };

RequestDestroy("昼");
Console.WriteLine($"頼んだ直後: {tags.Count} 枚");
EndOfUpdate();
Console.WriteLine($"Update の後: {tags.Count} 枚");

// 頼んだ時点では、札に印を付けるだけ
void RequestDestroy(string name)
{
    foreach (Tag tag in tags)
        if (tag.Name == name) tag.Leaving = true;
}

void EndOfUpdate() => tags.RemoveAll(tag => tag.Leaving);

class Tag(string name)
{
    public string Name => name;
    public bool Leaving;
}
