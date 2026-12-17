Person?[] people =
[
    new Person(new Address("Osaka")),
    null,
    new Person(null),
    new Person(new Address(null)),
    new Person(new Address("")),
    new Person(new Address("Kyoto")),
];

for (int i = 0; i < people.Length; i++)
{
    Console.WriteLine($"{i + 1} 人目: [{CityOf(people[i])}]");
}

// TODO: 都市までたどれればその名前、途中が null なら "不明" を返す
string CityOf(Person? person)
{
    return "";
}

class Address(string? city)
{
    public string? City { get; } = city;
}

class Person(Address? address)
{
    public Address? Address { get; } = address;
}
