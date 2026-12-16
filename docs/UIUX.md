# UI・使いやすさの指針

学習内容を主役にし、次にできる操作を分かりやすく示します。  
画面の大きさや入力方法が違っても、読み、操作し、間違いから戻れるようにします。  
色や動きだけに頼らず、状態と結果を短い言葉でも伝えます。  
入力した情報の使い道を説明し、学習者が安心して選べるようにします。

この方針は Apple と Google の資料に共通する考え方を中心にまとめたものです。Meta の公開資料については末尾の調査結果を参照してください。以下は現行実装の保証ではなく、今後の設計への提案です。Apple の pt、Android の dp は端末向けの単位で、CSS px と厳密に同じではありません。CSS px の数値は、このサイト向けの目標です。

[検査手順と実測結果](READABILITY.md)には、画面幅、配色、文字の拡大率、合格とする数値、測れない箇所をまとめています。操作の流れは、初めて開いたとき、続きを開くとき、復習するときに分けて確かめます。

## 見本から自分で試すまで

- 実行例の「自分で書く」で、目標の出力と「1 か所だけ」「半分」「全部」が現れます。目印を文に替えて「実行」を押します。出力が違えば差分を読み、合格したら次の段を選べます。文が1つの例では最初の2段の目印は同じです。
- 「見本を見る」と「見本に戻る」はコード全体を表示するため、全段で見本を見た扱いになります。ページを開いている間は各段の続きを書けます。「解き直す」で選んだ段だけを初めから試せます。
- 演習で「解答を見る」を開いてから正解すると「見本を見て書けた」と表示します。「リセット」で初期コードに戻し、解答を開かずに正解すると「自分で書けた」に変わります。以前の合格記録にこの区別がなければ「採点済み」とだけ表示します。
- 「自分で書く」と演習はどちらも「自分で書けた」の記録を優先します。「進捗をリセット」で両方の記録が消えます。モジュールの完了条件は変わりません。
- ターミナルの「自分で打つ」で記録を隠し、目的を1つ表示します。Enter または「実行」で入力を照合します。合えばその手順の記録を表示し、合わなければ最初に命令の名前、次に記録の答えを示します。長い操作は「次へ」で読みます。入力は実行も保存もしません。
- `npm run verify:rewrite-ui` でキーボード操作、保存できない場合、段の切り替え、画面幅と文字の拡大を確かめます。

## 決まりと当てはめ方

### タッチ・クリック領域

| 決まり(具体的な数値や動作) | このサイトでの当てはめ方 | 出典 |
| --- | --- | --- |
| iOS・iPadOS の操作部品は標準 44×44 pt。Android では触れる領域を 48×48 dp 以上にすることを推奨。隣の操作との間隔も取る。 | タップできる範囲は原則 48×48 CSS px 以上を目標にする。見えるアイコンが小さくても周囲を押せるようにし、隣の操作と重ねない。 | [Apple: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)、[Google: アクセシビリティ](https://developer.android.com/guide/topics/ui/accessibility/views/apps-views) |
| 身振り操作だけに頼らず、別の操作方法を用意する。 | スワイプで閉じられる画面にも「閉じる」を置く。すべての操作をキーボードでも行えるようにする。 | [Apple: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) |

### 文字と行間

| 決まり(具体的な数値や動作) | このサイトでの当てはめ方 | 出典 |
| --- | --- | --- |
| 文字を拡大しても読めるようにし、必要なら横並びを縦に並べ替える。 | 本文の行間 1.8 前後、スマホの入力欄 16px 以上、本文幅約 40 字という現行仕様を維持する。ブラウザで文字を 200% に拡大しても、文字の重なりや切れがないか確認する。200% はサイトの確認目標。 | [Apple: Typography](https://developer.apple.com/design/human-interface-guidelines/typography) |

### 色とコントラスト・ダークモード

| 決まり(具体的な数値や動作) | このサイトでの当てはめ方 | 出典 |
| --- | --- | --- |
| 文字と背景の明るさの差を確保する。通常の文字は 4.5:1 以上、大きな文字は 3:1 以上を目安にする。色だけで情報を伝えない。 | 紫色のリンクやボタンも背景との比率を測る。正誤は色に加え「正解」「不正解」の文字で示す。明るい画面と暗い画面の両方で確認する。 | [Apple: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)、[Apple: Color](https://developer.apple.com/design/human-interface-guidelines/color) |
| 明暗に合わせて色を調整し、両方の見え方を確かめる。 | 明暗切り替えを維持し、初回は端末の設定を参考にする。利用者が選んだ設定は尊重する。コード、枠線、入力欄、エラーも両方で確認する。 | [Apple: Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode)、[Google: Color](https://m3.material.io/styles/color/the-color-system) |

### レイアウトと画面幅の区切り

| 決まり(具体的な数値や動作) | このサイトでの当てはめ方 | 出典 |
| --- | --- | --- |
| Google の画面幅の分類は 600 dp 未満、600 dp 以上、840 dp 以上。Apple は画面やウィンドウの大きさに応じた配置を勧める。 | Web の初期目安は 600 CSS px 未満をスマホ向け、600〜839px を中間、840px 以上を広い画面とする。端末名ではなく実際の表示幅で判定し、狭いときは本文を 1 列にする。切り替え位置は実画面で調整する。 | [Google: 画面構成](https://developer.android.com/develop/ui/views/layout/canonical-layouts)、[Apple: Layout](https://developer.apple.com/design/human-interface-guidelines/layout) |
| 内容と補助情報を、使える幅に合わせて配置する。 | 840px 以上でも本文は約 40 字幅を保ち、余裕がある場合のみ目次や補助画面を横に置く。コードだけ横にスクロールでき、ページ全体は横にはみ出さない。 | [Google: 共通レイアウト](https://developer.android.com/design/ui/mobile/guides/layout-and-content/common-layouts)、[Apple: Layout](https://developer.apple.com/design/human-interface-guidelines/layout) |

### シート・ダイアログ・パネル

シートは画面の下や横から出る補助画面です。ダイアログは操作の確認などを求める小さな画面です。パネルは本文に添える領域です。

| 決まり(具体的な数値や動作) | このサイトでの当てはめ方 | 出典 |
| --- | --- | --- |
| 補助情報は小さい画面では下から出すシート、大きい画面では横のパネルにもできる。 | 「AI に質問」を開いたときに、本文と入力欄を行き来できるようにする。閉じたら呼び出した場所に戻す。 | [Google: 共通レイアウト](https://developer.android.com/design/ui/mobile/guides/layout-and-content/common-layouts)、[Google: Side sheets](https://m3.material.io/components/side-sheets/guidelines) |
| 確認画面は重要な選択に使い、閉じる方法を明確にする。 | 進捗リセットと解答を見る確認は維持する。「閉じる」「キャンセル」を設け、表示中はキーボードの操作先が背後へ移らないようにする。閉じたら開く前の操作位置に戻す。 | [Apple: Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets)、[Google: Dialogs](https://m3.material.io/components/dialogs/guidelines) |

### ボタン・浮かぶボタン

| 決まり(具体的な数値や動作) | このサイトでの当てはめ方 | 出典 |
| --- | --- | --- |
| 主な操作と補助操作を区別する。浮かぶボタンは主な操作に使う。 | 「実行」「採点」を見つけやすくし、コピーやリセットと区別する。浮かぶボタンを使う場合は主操作を 1 つに絞り、教材や入力欄を隠さない。 | [Apple: Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)、[Google: Material の部品](https://developer.android.com/design/ui/mobile/guides/components/material-overview) |
| 操作の結果が分かる名前にする。 | アイコンだけで意味が伝わりにくい操作には「コピー」などの文字を添える。押せない理由も分かるようにする。 | [Apple: Writing](https://developer.apple.com/design/human-interface-guidelines/writing) |

### 入力欄

| 決まり(具体的な数値や動作) | このサイトでの当てはめ方 | 出典 |
| --- | --- | --- |
| 何を入力する欄か分かる名前と、必要な入力形式を示す。間違いは欄の近くで説明する。 | 標準入力欄や、将来のキー入力欄に常に見える名前を付ける。薄い入力例だけに名前を任せない。 | [Apple: Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields)、[Apple: Writing](https://developer.apple.com/design/human-interface-guidelines/writing) |
| 秘密の入力を保護し、入力の手間を減らす。 | 将来パスワードや API キーを求めるなら、初期状態で文字を隠し、表示・非表示を切り替えられるようにする。保存や送信について入力前に説明する。 | [Apple: Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields)、[Apple: Privacy](https://developer.apple.com/design/human-interface-guidelines/privacy) |

### 読み込み中・進行中の表示

| 決まり(具体的な数値や動作) | このサイトでの当てはめ方 | 出典 |
| --- | --- | --- |
| 待っている間も状態を伝え、可能なら先に内容を見せる。進行の割合が分かる場合と分からない場合を区別する。 | 初回は「C# 実行環境を読み込み中」、実行中は「実行中」と表示する。割合が分かる場合だけ数値を表示し、不明な場合は架空の割合を出さない。 | [Apple: Loading](https://developer.apple.com/design/human-interface-guidelines/loading)、[Google: Material の部品](https://developer.android.com/develop/ui/compose/components) |

### エラーと通知

| 決まり(具体的な数値や動作) | このサイトでの当てはめ方 | 出典 |
| --- | --- | --- |
| 状態は対象の近くに表示し、操作を中断する警告は重要な場合に絞る。短い通知は操作を妨げずに表示できる。 | コピー成功は短い通知でもよい。コンパイルエラー、採点結果、保存失敗は消えずに読める場所へ表示し、問題の位置と次の操作を示す。 | [Apple: Feedback](https://developer.apple.com/design/human-interface-guidelines/feedback)、[Google: Snackbar](https://m3.material.io/components/snackbar/overview) |

### 動き

| 決まり(具体的な数値や動作) | このサイトでの当てはめ方 | 出典 |
| --- | --- | --- |
| 動きは目的を持たせ、短くし、動き以外でも状態を伝える。 | 画面を開閉するときの移動は控えめにする。端末の「動きを減らす」設定が有効なら、移動や拡大の演出を省略または大幅に減らす。 | [Apple: Motion](https://developer.apple.com/design/human-interface-guidelines/motion)、[Apple: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) |

### 文章の書き方

| 決まり(具体的な数値や動作) | このサイトでの当てはめ方 | 出典 |
| --- | --- | --- |
| ボタンは行動が分かる言葉にし、エラーは責めずに直し方を示す。 | 「OK」だけでなく「進捗をリセット」「キャンセル」と書く。エラーは「実行できませんでした。コードの 3 行目を確認してください」のように、分かる範囲で原因と次の行動を示す。 | [Apple: Writing](https://developer.apple.com/design/human-interface-guidelines/writing) |

### プライバシーと信頼

| 決まり(具体的な数値や動作) | このサイトでの当てはめ方 | 出典 |
| --- | --- | --- |
| 必要な情報だけを求め、収集や利用の目的を明確にする。 | 「AI に質問」は任意で使う。送信前に、接続先、送る情報、目的、キーの保存先と保存期間を[実際の仕様](AI.md)に合わせて説明する。未確認事項は断定しない。 | [Apple: Privacy](https://developer.apple.com/design/human-interface-guidelines/privacy) |
| 情報の利用を透明にする。 | 進捗は同じブラウザ内に保存される現行仕様を説明する。保存できない場合は学習を続けられるようにし、保存されなかったことを伝える。 | [Apple: Privacy](https://developer.apple.com/design/human-interface-guidelines/privacy)、[Apple: Feedback](https://developer.apple.com/design/human-interface-guidelines/feedback) |

## 資料の違いと採用案

- **操作領域**: Apple の iOS・iPadOS 標準は 44×44 pt、Google の推奨は 48×48 dp 以上です。単位と対象が違い、直接の矛盾ではありません。Web では押しやすさを優先し、48×48 CSS px を目標にします。
- **画面幅**: Google は 600・840 dp を分類の目安に示します。Apple の確認した資料には Web の固定値はありません。600・840 CSS px を暫定の検討地点とし、実際の表示で決めます。端末の種類を断定する境界ではありません。
- **閉じる操作**: Google の比較資料は iOS では文字、Android ではアイコンが多いと説明しています。このサイトは端末を問わず「閉じる」などの文字を優先します。初心者にも操作の意味が分かりやすいためです。[Google: iOS から Android への設計](https://developer.android.com/design/ui/mobile/guides/foundations/translate-designs)
- **通知**: 短い通知は自動で消せますが、読み直しが必要な情報を消すと困ります。コピー成功は短い通知、エラーや採点結果は残る表示を採ります。

## 初期仕様からの改善方針

現行仕様は、明暗両対応、色以外による正誤表示、本文の行間、スマホの入力欄、コード領域の横スクロール、キーボード操作を既に定めています。次は仕様への追加・見直しの提案です。

1. タップ領域の 44px 以上を、原則 48×48 CSS px 以上へ引き上げる。隣接する領域が重ならないことも明記する。
2. タブレットの 768〜1024px だけでは、その前後の配置が不明です。600・840 CSS px を暫定目安として全幅を扱い、実画面で検証する。既存の 768〜1024px は検証対象として残す。
3. 明暗両方の文字・リンク・操作部品の明るさの差、文字の 200% 拡大、動きを減らす設定への対応を追加する。
4. ボタンすべてに一律 `aria-label` を付けるのではなく、画面読み上げで操作名が分かるようにする。表示文字のあるボタンはその文字を名前として使い、アイコンのみの場合などに補う。`aria-label` は読み上げ用の名前を指定する属性です。
5. 確認画面の開閉、キーボード操作、閉じた後の操作位置への復帰を明記する。進捗リセットと解答を見る確認は維持する。
6. 実行環境の読み込み、実行、失敗、保存できない場合の表示と、読み直せるエラー表示を明記する。現行の読み込み状態と代替案は維持する。
7. 外部 AI を使うときは、端末内で完結する操作と、読者が設定した接続先へ送る操作を分けて示す。接続先を設定せずに、授業・演習・復習を使える状態を保つ。

## 調査の範囲と限界

- Apple の資料は主に Apple 製品向け、Google の資料は主に Android や Material 向けです。Web への数値の適用は本書の提案であり、各社が CSS px を指定したという意味ではありません。
- [Meta の公式デザインサイト](https://www.meta.com/design-at-meta/)は確認できました。ブログ以外で、今回の分類を裏付ける十分な公開部品ガイドは確認できなかったため、Meta 固有の数値や規則は採用していません。冒頭の方針を 3 社すべての共通点と断定する根拠も不足しています。
- Material 3 のページには表示に JavaScript を要するものがあります。開けることと内容を確認できることは別です。内容を十分に確認できなかった項目は、読める Google 公式資料や Apple の資料で補いました。
