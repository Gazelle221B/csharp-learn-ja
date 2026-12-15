// 届いた順の文字列。行の区切りは \n で、どこで分かれるかは決まっていない
string[] chunks = ["ab", "c\nd", "e\n\nf"];
string pending = "";
foreach (string chunk in chunks)
{
    pending += chunk;
    // TODO: \n があるあいだ、手前を 1 行として「行: [...]」と表示し、
    //       \n まで(\n も含めて)を pending から取り除く
}
Console.WriteLine($"残り: [{pending}]");
