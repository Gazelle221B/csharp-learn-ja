int ax = 2, ay = 0, az = 0;
int bx = 0, by = 2, bz = 1;
int nx = ay * bz - az * by;
int ny = az * bx - ax * bz;
int nz = ax * by - ay * bx;
Console.WriteLine($"法線 ({nx}, {ny}, {nz})");
Console.WriteLine($"Aとの内積 {ax * nx + ay * ny + az * nz}");
Console.WriteLine($"Bとの内積 {bx * nx + by * ny + bz * nz}");
