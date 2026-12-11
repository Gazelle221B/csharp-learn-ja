#!/bin/bash
# 使い方: bash press.sh 'キー' ファイル
# ファイルを Vim で開き、ノーマルモードで 1 行目の頭から「キー」を順に押します。
# <Esc> と書いた所は Esc キー、<CR> と書いた所は Enter キーとして押します。
# Vim がまだ開いていれば、その時の中身を出し、カーソルのある 1 文字を [ ] で囲みます。
# その後は保存せずに閉じます。保存したいときは、キーの最後に :wq<CR> を書きます。
keys=${1//<Esc>/$'\e'}
keys=${keys//<CR>/$'\r'}
vim -N -u NONE -i NONE -n -es \
  -c 'normal! gg0' \
  -c "normal! $keys" \
  -c 'let c = col(".") - 1 | let t = getline(".")' \
  -c 'call setline(".", strpart(t, 0, c) . "[" . strpart(t, c, 1) . "]" . strpart(t, c + 1))' \
  -c '%print' -c 'q!' "$2"
