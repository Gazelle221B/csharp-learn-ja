Floor slide = new Floor(new Vector3(0f, 0f, 0f), 0f);
Floor turn = new Floor(new Vector3(10f, 0f, 0f), 30f);
Floor other = new Floor(new Vector3(20f, 0f, 0f), 60f);
Floor sameCenter = new Floor(new Vector3(20f, 0f, 0f), 0f);
PlatformSphere sphere = new PlatformSphere();

sphere.Step("横に動く床に乗る", slide, new Vector3(1f, 0f, 1f));
slide.position = new Vector3(0.5f, 0f, 0f);
sphere.Step("床が右へ 0.5 動く", slide, new Vector3(1.25f, 0f, 1f));
slide.position = new Vector3(0.75f, 0f, 0f);
sphere.Step("床が右へ 0.25 動く", slide, new Vector3(1.5f, 0f, 1f));
sphere.Step("回る床へ移る", turn, new Vector3(12f, 0f, 0f));
turn.angle = 60f;
sphere.Step("床が 30 度回る", turn, new Vector3(12f, 0f, 0f));
sphere.Step("同じ角度の別の床へ移る", other, new Vector3(21f, 0f, 0f));
sphere.Step("中心が同じ別の床へ移る",
    sameCenter, new Vector3(21f, 0f, 0f));

class PlatformSphere
{
    // 見やすいように、物理の 1 回分を 0.25 秒とする
    const float fixedDeltaTime = 0.25f;
    Vector3 position, connectionVelocity;
    Vector3 connectionWorldPosition, connectionLocalPosition;
    Floor? connectedBody, previousConnectedBody;

    void UpdateConnectionState(Floor floor)
    {
        // 別の床へ移った最初の回は、位置の差を移動量と数えない
        if (connectedBody == previousConnectedBody)
        {
            Vector3 connectionMovement =
                floor.TransformPoint(connectionLocalPosition) -
                connectionWorldPosition;
            connectionVelocity = connectionMovement / fixedDeltaTime;
        }

        // 差を求めてから、次の回のために今の場所を残す
        connectionWorldPosition = position;
        connectionLocalPosition = floor.InverseTransformPoint(position);
    }

    public void Step(string name, Floor floor, Vector3 spherePosition)
    {
        position = spherePosition;
        connectedBody = floor;
        connectionVelocity = new Vector3(0f, 0f, 0f);
        UpdateConnectionState(floor);
        previousConnectedBody = connectedBody;

        Vector3 v = connectionVelocity;
        Console.WriteLine(name);
        Console.WriteLine(FormattableString.Invariant(
            $"({v.x:F2}, {v.y:F2}, {v.z:F2})"));
    }
}

// 床の Transform の代わり。Y を軸に angle 度だけ回っている
class Floor
{
    public Vector3 position;
    public float angle;

    public Floor(Vector3 position, float angle)
    {
        this.position = position;
        this.angle = angle;
    }

    // 床から見た点を、シーン全体での点へ直す
    public Vector3 TransformPoint(Vector3 point) =>
        Turn(point, angle) + position;

    // シーン全体での点を、床から見た点へ直す
    public Vector3 InverseTransformPoint(Vector3 point) =>
        Turn(point - position, -angle);

    static Vector3 Turn(Vector3 v, float degrees)
    {
        float sin = MathF.Sin(degrees * MathF.PI / 180f);
        float cos = MathF.Cos(degrees * MathF.PI / 180f);
        return new Vector3(
            v.x * cos + v.z * sin, v.y, v.z * cos - v.x * sin);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct Vector3
{
    public float x, y, z;

    public Vector3(float x, float y, float z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.x + b.x, a.y + b.y, a.z + b.z);

    public static Vector3 operator -(Vector3 a, Vector3 b) =>
        new Vector3(a.x - b.x, a.y - b.y, a.z - b.z);

    public static Vector3 operator /(Vector3 v, float s) =>
        new Vector3(v.x / s, v.y / s, v.z / s);
}
