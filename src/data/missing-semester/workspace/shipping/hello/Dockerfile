# hello を動かすコンテナの作り方の例です(このページでは動かしていません)。
# 1 段目: SDK の入ったイメージで publish する
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY . .
RUN dotnet publish -o /app

# 2 段目: 動かすための部品(ランタイム)だけのイメージに、結果を写す
FROM mcr.microsoft.com/dotnet/runtime:10.0
WORKDIR /app
COPY --from=build /app .
ENTRYPOINT ["dotnet", "Hello.dll"]
