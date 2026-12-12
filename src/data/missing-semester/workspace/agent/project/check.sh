#!/bin/bash
# 品質の確認を、早く終わる順に動かします。commit の前(フック)と CI で、同じこのファイルを使います。
# && でつないだので、前の確認が失敗すると、後ろの確認は動きません。
echo "1/2 書き方を確かめます(直さずに、確かめるだけ)" &&
dotnet format whitespace --folder --verify-no-changes &&
echo "2/2 テストを動かします" &&
dotnet test Shop.Tests
