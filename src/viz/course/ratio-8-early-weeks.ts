import type { ConceptDiagram } from '../reference/concept-diagram';

export const earlyWeekDiagrams = {
  "product": {
    "summary": "入力のあんずジャムが product に入り、案内のあとに売り場の札の品名として表示されます。",
    "rows": [
      [
        {
          "id": "product-0-0",
          "label": "最初の表示",
          "detail": "品名を1行で入力してください。"
        }
      ],
      [
        {
          "id": "product-1-0",
          "label": "入力の1行",
          "detail": "あんずジャム",
          "tone": "value"
        }
      ],
      [
        {
          "id": "product-2-0",
          "label": "ReadLine で読む",
          "detail": "product ← あんずジャム"
        }
      ],
      [
        {
          "id": "product-3-0",
          "label": "札の文字を組み立てる",
          "detail": "売り場の札: ＋ product"
        }
      ],
      [
        {
          "id": "product-4-0",
          "label": "最後の表示",
          "detail": "売り場の札: あんずジャム",
          "tone": "success"
        }
      ]
    ],
    "edges": [
      [
        "product-0-0",
        "product-1-0"
      ],
      [
        "product-1-0",
        "product-2-0"
      ],
      [
        "product-2-0",
        "product-3-0"
      ],
      [
        "product-3-0",
        "product-4-0"
      ]
    ]
  },
  "clean": {
    "summary": "draft は元の入力を保ち、label だけが両端の空白を整えたあとに斜線を中黒へ置き換えます。",
    "rows": [
      [
        {
          "id": "clean-0-0",
          "label": "draft に入る入力",
          "detail": "[  あんず/りんご  ]",
          "tone": "value"
        },
        {
          "id": "clean-0-1",
          "label": "label",
          "detail": "まだ入れていない"
        }
      ],
      [
        {
          "id": "clean-1-0",
          "label": "draft はそのまま",
          "detail": "[  あんず/りんご  ]"
        },
        {
          "id": "clean-1-1",
          "label": "Trim の結果を入れる",
          "detail": "[あんず/りんご]",
          "tone": "value"
        }
      ],
      [
        {
          "id": "clean-2-0",
          "label": "draft はそのまま",
          "detail": "[  あんず/りんご  ]"
        },
        {
          "id": "clean-2-1",
          "label": "Replace の結果を入れ直す",
          "detail": "[あんず・りんご]",
          "tone": "value"
        }
      ],
      [
        {
          "id": "clean-3-0",
          "label": "入力そのままの表示",
          "detail": "[  あんず/りんご  ]"
        },
        {
          "id": "clean-3-1",
          "label": "札に印刷する文字",
          "detail": "[あんず・りんご]",
          "tone": "success"
        }
      ]
    ],
    "edges": [
      [
        "clean-0-0",
        "clean-1-0"
      ],
      [
        "clean-0-1",
        "clean-1-1"
      ],
      [
        "clean-1-0",
        "clean-2-0"
      ],
      [
        "clean-1-1",
        "clean-2-1"
      ],
      [
        "clean-2-0",
        "clean-3-0"
      ],
      [
        "clean-2-1",
        "clean-3-1"
      ]
    ]
  },
  "insideSpaces": {
    "summary": "白と桃の間の空白は Trim の対象に入らず、2個の斜線だけが Replace で中黒に変わります。",
    "rows": [
      [
        {
          "id": "insideSpaces-0-0",
          "label": "本文で試す入力",
          "detail": "[  白  桃/ゆず/すもも  ]"
        }
      ],
      [
        {
          "id": "insideSpaces-1-0",
          "label": "Trim が取り除く場所",
          "detail": "左端と右端の空白"
        }
      ],
      [
        {
          "id": "insideSpaces-2-0",
          "label": "Trim の結果",
          "detail": "[白  桃/ゆず/すもも]",
          "tone": "value"
        }
      ],
      [
        {
          "id": "insideSpaces-3-0",
          "label": "Replace が置き換える場所",
          "detail": "/ が2か所"
        }
      ],
      [
        {
          "id": "insideSpaces-4-0",
          "label": "札の文字",
          "detail": "[白  桃・ゆず・すもも]",
          "tone": "success"
        }
      ]
    ],
    "edges": [
      [
        "insideSpaces-0-0",
        "insideSpaces-1-0"
      ],
      [
        "insideSpaces-1-0",
        "insideSpaces-2-0"
      ],
      [
        "insideSpaces-2-0",
        "insideSpaces-3-0"
      ],
      [
        "insideSpaces-3-0",
        "insideSpaces-4-0"
      ]
    ]
  },
  "jars": {
    "summary": "同じ入力12と7でも、文字列をつなぐ道は127になり、整数へ変換して足す道は19になります。",
    "rows": [
      [
        {
          "id": "jars-0-0",
          "label": "朝の入力",
          "detail": "\"12\""
        },
        {
          "id": "jars-0-1",
          "label": "昼の入力",
          "detail": "\"7\""
        }
      ],
      [
        {
          "id": "jars-1-0",
          "label": "文字列のまま",
          "detail": "\"12\" ＋ \"7\""
        },
        {
          "id": "jars-1-1",
          "label": "int.Parse で整数にする",
          "detail": "12 と 7",
          "tone": "value"
        }
      ],
      [
        {
          "id": "jars-2-0",
          "label": "つなぐ",
          "detail": "\"127\""
        },
        {
          "id": "jars-2-1",
          "label": "足す",
          "detail": "12 ＋ 7 = 19"
        }
      ],
      [
        {
          "id": "jars-3-0",
          "label": "文字をつなぐ表示",
          "detail": "127"
        },
        {
          "id": "jars-3-1",
          "label": "数を足す表示",
          "detail": "19",
          "tone": "success"
        }
      ]
    ],
    "edges": [
      [
        "jars-0-0",
        "jars-1-0"
      ],
      [
        "jars-0-1",
        "jars-1-0"
      ],
      [
        "jars-0-0",
        "jars-1-1"
      ],
      [
        "jars-0-1",
        "jars-1-1"
      ],
      [
        "jars-1-0",
        "jars-2-0"
      ],
      [
        "jars-1-1",
        "jars-2-1"
      ],
      [
        "jars-2-0",
        "jars-3-0"
      ],
      [
        "jars-2-1",
        "jars-3-1"
      ]
    ]
  },
  "pack": {
    "summary": "19本は6本入りの満杯の箱3箱と余り1本に分かれ、箱の18本と余りを足すと元の19本に戻ります。",
    "rows": [
      [
        {
          "id": "pack-0-0",
          "label": "詰める前",
          "detail": "19 本 ／ 1箱 6 本"
        }
      ],
      [
        {
          "id": "pack-1-0",
          "label": "満杯の箱 1",
          "detail": "6 本",
          "tone": "value"
        },
        {
          "id": "pack-1-1",
          "label": "満杯の箱 2",
          "detail": "6 本",
          "tone": "value"
        },
        {
          "id": "pack-1-2",
          "label": "満杯の箱 3",
          "detail": "6 本",
          "tone": "value"
        },
        {
          "id": "pack-1-3",
          "label": "ばらのびん",
          "detail": "1 本"
        }
      ],
      [
        {
          "id": "pack-2-0",
          "label": "箱に入った分",
          "detail": "3 × 6 = 18 本"
        },
        {
          "id": "pack-2-1",
          "label": "まとまりの外",
          "detail": "余り 1 本"
        }
      ],
      [
        {
          "id": "pack-3-0",
          "label": "/ で求める",
          "detail": "19 / 6 = 3 箱"
        },
        {
          "id": "pack-3-1",
          "label": "% で求める",
          "detail": "19 % 6 = 1 本"
        }
      ],
      [
        {
          "id": "pack-4-0",
          "label": "本数を確かめる",
          "detail": "18 ＋ 1 = 19 本",
          "tone": "success"
        }
      ]
    ],
    "edges": [
      [
        "pack-0-0",
        "pack-1-0"
      ],
      [
        "pack-0-0",
        "pack-1-1"
      ],
      [
        "pack-0-0",
        "pack-1-2"
      ],
      [
        "pack-0-0",
        "pack-1-3"
      ],
      [
        "pack-1-0",
        "pack-2-0"
      ],
      [
        "pack-1-1",
        "pack-2-0"
      ],
      [
        "pack-1-2",
        "pack-2-0"
      ],
      [
        "pack-1-3",
        "pack-2-1"
      ],
      [
        "pack-2-0",
        "pack-3-0"
      ],
      [
        "pack-2-1",
        "pack-3-1"
      ],
      [
        "pack-3-0",
        "pack-4-0"
      ],
      [
        "pack-3-1",
        "pack-4-0"
      ]
    ]
  },
  "packBoundaries": {
    "summary": "本文の18本は余りなしで3箱、5本は満杯の箱が作れず5本すべてが余りになります。",
    "rows": [
      [
        {
          "id": "packBoundaries-0-0",
          "label": "jars を18にする",
          "detail": "1箱 6 本"
        },
        {
          "id": "packBoundaries-0-1",
          "label": "jars を5にする",
          "detail": "1箱 6 本"
        }
      ],
      [
        {
          "id": "packBoundaries-1-0",
          "label": "6本のまとまり",
          "detail": "6 ＋ 6 ＋ 6"
        },
        {
          "id": "packBoundaries-1-1",
          "label": "6本のまとまり",
          "detail": "作れない"
        }
      ],
      [
        {
          "id": "packBoundaries-2-0",
          "label": "満杯の箱",
          "detail": "18 / 6 = 3 箱",
          "tone": "value"
        },
        {
          "id": "packBoundaries-2-1",
          "label": "満杯の箱",
          "detail": "5 / 6 = 0 箱",
          "tone": "value"
        }
      ],
      [
        {
          "id": "packBoundaries-3-0",
          "label": "ばらのびん",
          "detail": "18 % 6 = 0 本"
        },
        {
          "id": "packBoundaries-3-1",
          "label": "ばらのびん",
          "detail": "5 % 6 = 5 本"
        }
      ],
      [
        {
          "id": "packBoundaries-4-0",
          "label": "元の本数",
          "detail": "3 × 6 ＋ 0 = 18",
          "tone": "success"
        },
        {
          "id": "packBoundaries-4-1",
          "label": "元の本数",
          "detail": "0 × 6 ＋ 5 = 5",
          "tone": "success"
        }
      ]
    ],
    "edges": [
      [
        "packBoundaries-0-0",
        "packBoundaries-1-0"
      ],
      [
        "packBoundaries-0-1",
        "packBoundaries-1-1"
      ],
      [
        "packBoundaries-1-0",
        "packBoundaries-2-0"
      ],
      [
        "packBoundaries-1-1",
        "packBoundaries-2-1"
      ],
      [
        "packBoundaries-2-0",
        "packBoundaries-3-0"
      ],
      [
        "packBoundaries-2-1",
        "packBoundaries-3-1"
      ],
      [
        "packBoundaries-3-0",
        "packBoundaries-4-0"
      ],
      [
        "packBoundaries-3-1",
        "packBoundaries-4-1"
      ]
    ]
  },
  "calls": {
    "summary": "2回の CountFullBoxes が19と6、10と4を受け取り、戻った3箱と2箱を呼び出し側で合計します。",
    "rows": [
      [
        {
          "id": "calls-0-0",
          "label": "あんずの呼び出し",
          "detail": "CountFullBoxes(19, 6)"
        },
        {
          "id": "calls-0-1",
          "label": "りんごの呼び出し",
          "detail": "CountFullBoxes(10, 4)"
        }
      ],
      [
        {
          "id": "calls-1-0",
          "label": "受け取る値",
          "detail": "jars = 19\njarsPerBox = 6"
        },
        {
          "id": "calls-1-1",
          "label": "受け取る値",
          "detail": "jars = 10\njarsPerBox = 4"
        }
      ],
      [
        {
          "id": "calls-2-0",
          "label": "同じ名前の計算",
          "detail": "19 / 6 = 3",
          "tone": "value"
        },
        {
          "id": "calls-2-1",
          "label": "同じ名前の計算",
          "detail": "10 / 4 = 2",
          "tone": "value"
        }
      ],
      [
        {
          "id": "calls-3-0",
          "label": "return で戻る",
          "detail": "apricotBoxes = 3"
        },
        {
          "id": "calls-3-1",
          "label": "return で戻る",
          "detail": "appleBoxes = 2"
        }
      ],
      [
        {
          "id": "calls-4-0",
          "label": "呼び出し側で合計して表示",
          "detail": "満杯の箱の合計: 5箱",
          "tone": "success"
        }
      ]
    ],
    "edges": [
      [
        "calls-0-0",
        "calls-1-0"
      ],
      [
        "calls-0-1",
        "calls-1-1"
      ],
      [
        "calls-1-0",
        "calls-2-0"
      ],
      [
        "calls-1-1",
        "calls-2-1"
      ],
      [
        "calls-2-0",
        "calls-3-0"
      ],
      [
        "calls-2-1",
        "calls-3-1"
      ],
      [
        "calls-3-0",
        "calls-4-0"
      ],
      [
        "calls-3-1",
        "calls-4-0"
      ]
    ]
  },
  "whileLabels": {
    "summary": "積み木と絵本を読んだときだけ count が増え、おわりでは増えずにループを抜けて受付数2を表示します。",
    "rows": [
      [
        {
          "id": "whileLabels-0-0",
          "label": "受付前",
          "detail": "count = 0"
        }
      ],
      [
        {
          "id": "whileLabels-1-0",
          "label": "1行目 積み木",
          "detail": "count: 0 → 1\n受付 1: 積み木",
          "tone": "value"
        }
      ],
      [
        {
          "id": "whileLabels-2-0",
          "label": "2行目 絵本",
          "detail": "count: 1 → 2\n受付 2: 絵本",
          "tone": "value"
        }
      ],
      [
        {
          "id": "whileLabels-3-0",
          "label": "3行目 おわり",
          "detail": "break ／ count は2のまま"
        }
      ],
      [
        {
          "id": "whileLabels-4-0",
          "label": "ループを抜けたあと",
          "detail": "受付数: 2",
          "tone": "success"
        }
      ]
    ],
    "edges": [
      [
        "whileLabels-0-0",
        "whileLabels-1-0"
      ],
      [
        "whileLabels-1-0",
        "whileLabels-2-0"
      ],
      [
        "whileLabels-2-0",
        "whileLabels-3-0"
      ],
      [
        "whileLabels-3-0",
        "whileLabels-4-0"
      ]
    ]
  },
  "whileEnding": {
    "summary": "空行は品名として1件に数えますが、読む行が尽きた null はおわりに変わって受付数を増やさず終了します。",
    "rows": [
      [
        {
          "id": "whileEnding-0-0",
          "label": "空行を読む",
          "detail": "\"\""
        },
        {
          "id": "whileEnding-0-1",
          "label": "読む行が尽きる",
          "detail": "null"
        }
      ],
      [
        {
          "id": "whileEnding-1-0",
          "label": "?? のあと",
          "detail": "\"\" のまま"
        },
        {
          "id": "whileEnding-1-1",
          "label": "?? のあと",
          "detail": "おわり"
        }
      ],
      [
        {
          "id": "whileEnding-2-0",
          "label": "おわりか調べる",
          "detail": "一致しない"
        },
        {
          "id": "whileEnding-2-1",
          "label": "おわりか調べる",
          "detail": "一致する"
        }
      ],
      [
        {
          "id": "whileEnding-3-0",
          "label": "受付へ進む",
          "detail": "count を1増やす",
          "tone": "value"
        },
        {
          "id": "whileEnding-3-1",
          "label": "break へ進む",
          "detail": "count を増やさない"
        }
      ],
      [
        {
          "id": "whileEnding-4-0",
          "label": "次の入力へ",
          "detail": "読み取りを続ける"
        },
        {
          "id": "whileEnding-4-1",
          "label": "繰り返しのあとへ",
          "detail": "受付数を表示",
          "tone": "success"
        }
      ]
    ],
    "edges": [
      [
        "whileEnding-0-0",
        "whileEnding-1-0"
      ],
      [
        "whileEnding-0-1",
        "whileEnding-1-1"
      ],
      [
        "whileEnding-1-0",
        "whileEnding-2-0"
      ],
      [
        "whileEnding-1-1",
        "whileEnding-2-1"
      ],
      [
        "whileEnding-2-0",
        "whileEnding-3-0"
      ],
      [
        "whileEnding-2-1",
        "whileEnding-3-1"
      ],
      [
        "whileEnding-3-0",
        "whileEnding-4-0"
      ],
      [
        "whileEnding-3-1",
        "whileEnding-4-1"
      ]
    ]
  },
  "forSeats": {
    "summary": "number は1から4まで表示のあとに増え、5で条件が成り立たなくなるため席番号5は表示しません。",
    "rows": [
      [
        {
          "id": "forSeats-0-0",
          "label": "開始は一度だけ",
          "detail": "number = 1"
        }
      ],
      [
        {
          "id": "forSeats-1-0",
          "label": "1 <= 4 → true",
          "detail": "席番号: 1\nnumber: 1 → 2"
        }
      ],
      [
        {
          "id": "forSeats-2-0",
          "label": "2 <= 4 → true",
          "detail": "席番号: 2\nnumber: 2 → 3"
        }
      ],
      [
        {
          "id": "forSeats-3-0",
          "label": "3 <= 4 → true",
          "detail": "席番号: 3\nnumber: 3 → 4"
        }
      ],
      [
        {
          "id": "forSeats-4-0",
          "label": "4 <= 4 → true",
          "detail": "席番号: 4\nnumber: 4 → 5",
          "tone": "value"
        }
      ],
      [
        {
          "id": "forSeats-5-0",
          "label": "5 <= 4 → false",
          "detail": "表示へ進まず終了",
          "tone": "success"
        }
      ]
    ],
    "edges": [
      [
        "forSeats-0-0",
        "forSeats-1-0"
      ],
      [
        "forSeats-1-0",
        "forSeats-2-0"
      ],
      [
        "forSeats-2-0",
        "forSeats-3-0"
      ],
      [
        "forSeats-3-0",
        "forSeats-4-0"
      ],
      [
        "forSeats-4-0",
        "forSeats-5-0"
      ]
    ]
  },
  "arrayPositions": {
    "summary": "配列の2番目は添字1であり、その位置だけが0から2に変わっても要素数は3のままです。",
    "rows": [
      [
        {
          "id": "arrayPositions-0-0",
          "label": "添字 0 ／ 1番目",
          "detail": "3"
        },
        {
          "id": "arrayPositions-0-1",
          "label": "添字 1 ／ 2番目",
          "detail": "0"
        },
        {
          "id": "arrayPositions-0-2",
          "label": "添字 2 ／ 3番目",
          "detail": "5"
        }
      ],
      [
        {
          "id": "arrayPositions-1-0",
          "label": "boxes[0]",
          "detail": "3 のまま"
        },
        {
          "id": "arrayPositions-1-1",
          "label": "boxes[1] = 2",
          "detail": "0 → 2",
          "tone": "value"
        },
        {
          "id": "arrayPositions-1-2",
          "label": "boxes[2]",
          "detail": "5 のまま"
        }
      ],
      [
        {
          "id": "arrayPositions-2-0",
          "label": "変更後の添字 0",
          "detail": "3"
        },
        {
          "id": "arrayPositions-2-1",
          "label": "変更後の添字 1",
          "detail": "2"
        },
        {
          "id": "arrayPositions-2-2",
          "label": "変更後の添字 2",
          "detail": "5"
        }
      ],
      [
        {
          "id": "arrayPositions-3-0",
          "label": "要素の個数",
          "detail": "boxes.Length = 3\n最後の添字 = 2",
          "tone": "success"
        }
      ]
    ],
    "edges": [
      [
        "arrayPositions-0-0",
        "arrayPositions-1-0"
      ],
      [
        "arrayPositions-0-1",
        "arrayPositions-1-1"
      ],
      [
        "arrayPositions-0-2",
        "arrayPositions-1-2"
      ],
      [
        "arrayPositions-1-0",
        "arrayPositions-2-0"
      ],
      [
        "arrayPositions-1-1",
        "arrayPositions-2-1"
      ],
      [
        "arrayPositions-1-2",
        "arrayPositions-2-2"
      ],
      [
        "arrayPositions-2-0",
        "arrayPositions-3-0"
      ],
      [
        "arrayPositions-2-1",
        "arrayPositions-3-0"
      ],
      [
        "arrayPositions-2-2",
        "arrayPositions-3-0"
      ]
    ]
  },
  "arrayTotal": {
    "summary": "書き換えた配列の3、2、5を foreach で読み、total が0、3、5、10と引き継がれます。",
    "rows": [
      [
        {
          "id": "arrayTotal-0-0",
          "label": "繰り返しの前",
          "detail": "total = 0"
        }
      ],
      [
        {
          "id": "arrayTotal-1-0",
          "label": "1回目 count = 3",
          "detail": "total: 0 ＋ 3 → 3"
        }
      ],
      [
        {
          "id": "arrayTotal-2-0",
          "label": "2回目 count = 2",
          "detail": "total: 3 ＋ 2 → 5",
          "tone": "value"
        }
      ],
      [
        {
          "id": "arrayTotal-3-0",
          "label": "3回目 count = 5",
          "detail": "total: 5 ＋ 5 → 10"
        }
      ],
      [
        {
          "id": "arrayTotal-4-0",
          "label": "最後の要素のあと",
          "detail": "品物の合計: 10",
          "tone": "success"
        }
      ]
    ],
    "edges": [
      [
        "arrayTotal-0-0",
        "arrayTotal-1-0"
      ],
      [
        "arrayTotal-1-0",
        "arrayTotal-2-0"
      ],
      [
        "arrayTotal-2-0",
        "arrayTotal-3-0"
      ],
      [
        "arrayTotal-3-0",
        "arrayTotal-4-0"
      ]
    ]
  },
  "listLabels": {
    "summary": "積み木と絵本だけがリストに入り、途中の空行は追加を飛ばし、おわりのあとで番号付きに表示します。",
    "rows": [
      [
        {
          "id": "listLabels-0-0",
          "label": "最初の受付表",
          "detail": "labels.Count = 0"
        }
      ],
      [
        {
          "id": "listLabels-1-0",
          "label": "1行目 [  積み木  ]",
          "detail": "Trim → 積み木\n末尾に追加 ／ Count = 1",
          "tone": "value"
        }
      ],
      [
        {
          "id": "listLabels-2-0",
          "label": "2行目 空行",
          "detail": "Trim → \"\"\ncontinue ／ Count = 1"
        }
      ],
      [
        {
          "id": "listLabels-3-0",
          "label": "3行目 絵本",
          "detail": "末尾に追加 ／ Count = 2",
          "tone": "value"
        }
      ],
      [
        {
          "id": "listLabels-4-0",
          "label": "4行目 おわり",
          "detail": "break ／ 入力を集め終える"
        }
      ],
      [
        {
          "id": "listLabels-5-0",
          "label": "添字0 → 添字1の順に表示",
          "detail": "1. 積み木\n2. 絵本\n登録数: 2",
          "tone": "success"
        }
      ]
    ],
    "edges": [
      [
        "listLabels-0-0",
        "listLabels-1-0"
      ],
      [
        "listLabels-1-0",
        "listLabels-2-0"
      ],
      [
        "listLabels-2-0",
        "listLabels-3-0"
      ],
      [
        "listLabels-3-0",
        "listLabels-4-0"
      ],
      [
        "listLabels-4-0",
        "listLabels-5-0"
      ]
    ]
  },
  "dictionaryCounts": {
    "summary": "絵本、積み木、絵本、絵本の順に数が増え、最初に届いた順と表示する順が別であることを追えます。",
    "rows": [
      [
        {
          "id": "dictionaryCounts-0-0",
          "label": "1個目 絵本",
          "detail": "未登録 → 0 → 1"
        }
      ],
      [
        {
          "id": "dictionaryCounts-1-0",
          "label": "2個目 積み木",
          "detail": "未登録 → 0 → 1"
        }
      ],
      [
        {
          "id": "dictionaryCounts-2-0",
          "label": "3個目 絵本",
          "detail": "登録済み ／ 1 → 2",
          "tone": "value"
        }
      ],
      [
        {
          "id": "dictionaryCounts-3-0",
          "label": "4個目 絵本",
          "detail": "登録済み ／ 2 → 3",
          "tone": "value"
        }
      ],
      [
        {
          "id": "dictionaryCounts-4-0",
          "label": "counts の積み木",
          "detail": "1"
        },
        {
          "id": "dictionaryCounts-4-1",
          "label": "counts の絵本",
          "detail": "3"
        }
      ],
      [
        {
          "id": "dictionaryCounts-5-0",
          "label": "displayOrder の順で読む",
          "detail": "積み木: 1\n絵本: 3",
          "tone": "success"
        }
      ]
    ],
    "edges": [
      [
        "dictionaryCounts-0-0",
        "dictionaryCounts-1-0"
      ],
      [
        "dictionaryCounts-1-0",
        "dictionaryCounts-2-0"
      ],
      [
        "dictionaryCounts-2-0",
        "dictionaryCounts-3-0"
      ],
      [
        "dictionaryCounts-3-0",
        "dictionaryCounts-4-0"
      ],
      [
        "dictionaryCounts-3-0",
        "dictionaryCounts-4-1"
      ],
      [
        "dictionaryCounts-4-0",
        "dictionaryCounts-5-0"
      ],
      [
        "dictionaryCounts-4-1",
        "dictionaryCounts-5-0"
      ]
    ]
  },
  "parseFailure": {
    "summary": "入力を読む、整数に変換する、鉢数を表示する順のうち、三つは真ん中で例外になり表示へ届きません。",
    "rows": [
      [
        {
          "id": "parseFailure-0-0",
          "label": "入力",
          "detail": "3"
        },
        {
          "id": "parseFailure-0-1",
          "label": "入力",
          "detail": "三つ"
        }
      ],
      [
        {
          "id": "parseFailure-1-0",
          "label": "文字列を読む",
          "detail": "\"3\""
        },
        {
          "id": "parseFailure-1-1",
          "label": "文字列を読む",
          "detail": "\"三つ\""
        }
      ],
      [
        {
          "id": "parseFailure-2-0",
          "label": "整数へ変換",
          "detail": "3",
          "tone": "value"
        },
        {
          "id": "parseFailure-2-1",
          "label": "整数へ変換",
          "detail": "例外が発生",
          "tone": "warning"
        }
      ],
      [
        {
          "id": "parseFailure-3-0",
          "label": "次の表示へ",
          "detail": "鉢: 3",
          "tone": "success"
        },
        {
          "id": "parseFailure-3-1",
          "label": "扱うコードがない場合",
          "detail": "ここで実行が止まる",
          "tone": "warning"
        }
      ]
    ],
    "edges": [
      [
        "parseFailure-0-0",
        "parseFailure-1-0"
      ],
      [
        "parseFailure-0-1",
        "parseFailure-1-1"
      ],
      [
        "parseFailure-1-0",
        "parseFailure-2-0"
      ],
      [
        "parseFailure-1-1",
        "parseFailure-2-1"
      ],
      [
        "parseFailure-2-0",
        "parseFailure-3-0"
      ],
      [
        "parseFailure-2-1",
        "parseFailure-3-1"
      ]
    ]
  },
  "catchFormat": {
    "summary": "成功した3は try 内の表示へ進み、三つは catch の案内へ進んでから両方とも最後の確認表示へ合流します。",
    "rows": [
      [
        {
          "id": "catchFormat-0-0",
          "label": "入力 3",
          "detail": "int.Parse"
        },
        {
          "id": "catchFormat-0-1",
          "label": "入力 三つ",
          "detail": "int.Parse"
        }
      ],
      [
        {
          "id": "catchFormat-1-0",
          "label": "変換に成功",
          "detail": "pots = 3",
          "tone": "value"
        },
        {
          "id": "catchFormat-1-1",
          "label": "変換に失敗",
          "detail": "FormatException",
          "tone": "warning"
        }
      ],
      [
        {
          "id": "catchFormat-2-0",
          "label": "try の表示",
          "detail": "鉢: 3"
        },
        {
          "id": "catchFormat-2-1",
          "label": "catch の表示",
          "detail": "整数で入力してください"
        }
      ],
      [
        {
          "id": "catchFormat-3-0",
          "label": "最後の行",
          "detail": "確認が終わりました",
          "tone": "success"
        },
        {
          "id": "catchFormat-3-1",
          "label": "最後の行",
          "detail": "確認が終わりました",
          "tone": "success"
        }
      ]
    ],
    "edges": [
      [
        "catchFormat-0-0",
        "catchFormat-1-0"
      ],
      [
        "catchFormat-0-1",
        "catchFormat-1-1"
      ],
      [
        "catchFormat-1-0",
        "catchFormat-2-0"
      ],
      [
        "catchFormat-1-1",
        "catchFormat-2-1"
      ],
      [
        "catchFormat-2-0",
        "catchFormat-3-0"
      ],
      [
        "catchFormat-2-1",
        "catchFormat-3-1"
      ]
    ]
  },
  "catchOverflow": {
    "summary": "3、三つ、2147483648は、成功、文字列の形の失敗、intの範囲の失敗という別々の道を通ります。",
    "rows": [
      [
        {
          "id": "catchOverflow-0-0",
          "label": "入力",
          "detail": "3"
        },
        {
          "id": "catchOverflow-0-1",
          "label": "入力",
          "detail": "三つ"
        },
        {
          "id": "catchOverflow-0-2",
          "label": "入力",
          "detail": "2147483648"
        }
      ],
      [
        {
          "id": "catchOverflow-1-0",
          "label": "int.Parse",
          "detail": "成功",
          "tone": "value"
        },
        {
          "id": "catchOverflow-1-1",
          "label": "int.Parse",
          "detail": "形が合わない",
          "tone": "warning"
        },
        {
          "id": "catchOverflow-1-2",
          "label": "int.Parse",
          "detail": "範囲に入らない",
          "tone": "warning"
        }
      ],
      [
        {
          "id": "catchOverflow-2-0",
          "label": "try の続き",
          "detail": "pots = 3"
        },
        {
          "id": "catchOverflow-2-1",
          "label": "最初の catch",
          "detail": "FormatException"
        },
        {
          "id": "catchOverflow-2-2",
          "label": "次の catch",
          "detail": "OverflowException"
        }
      ],
      [
        {
          "id": "catchOverflow-3-0",
          "label": "表示",
          "detail": "鉢: 3",
          "tone": "success"
        },
        {
          "id": "catchOverflow-3-1",
          "label": "表示",
          "detail": "整数で入力してください"
        },
        {
          "id": "catchOverflow-3-2",
          "label": "表示",
          "detail": "int の範囲外です"
        }
      ]
    ],
    "edges": [
      [
        "catchOverflow-0-0",
        "catchOverflow-1-0"
      ],
      [
        "catchOverflow-0-1",
        "catchOverflow-1-1"
      ],
      [
        "catchOverflow-0-2",
        "catchOverflow-1-2"
      ],
      [
        "catchOverflow-1-0",
        "catchOverflow-2-0"
      ],
      [
        "catchOverflow-1-1",
        "catchOverflow-2-1"
      ],
      [
        "catchOverflow-1-2",
        "catchOverflow-2-2"
      ],
      [
        "catchOverflow-2-0",
        "catchOverflow-3-0"
      ],
      [
        "catchOverflow-2-1",
        "catchOverflow-3-1"
      ],
      [
        "catchOverflow-2-2",
        "catchOverflow-3-2"
      ]
    ]
  },
  "tryParse": {
    "summary": "TryParse は成否と整数を渡し、初期入力12は成功の表示、十二などは失敗の案内へ進みます。",
    "rows": [
      [
        {
          "id": "tryParse-0-0",
          "label": "入力",
          "detail": "12"
        },
        {
          "id": "tryParse-0-1",
          "label": "本文で試す入力",
          "detail": "十二 ／ 2.5 ／ 2147483648"
        }
      ],
      [
        {
          "id": "tryParse-1-0",
          "label": "TryParse の成否",
          "detail": "true",
          "tone": "value"
        },
        {
          "id": "tryParse-1-1",
          "label": "TryParse の成否",
          "detail": "false",
          "tone": "warning"
        }
      ],
      [
        {
          "id": "tryParse-2-0",
          "label": "out int pots の値",
          "detail": "12"
        },
        {
          "id": "tryParse-2-1",
          "label": "out int pots の値",
          "detail": "0"
        }
      ],
      [
        {
          "id": "tryParse-3-0",
          "label": "if の表示",
          "detail": "鉢: 12",
          "tone": "success"
        },
        {
          "id": "tryParse-3-1",
          "label": "else の表示",
          "detail": "整数に変換できません"
        }
      ]
    ],
    "edges": [
      [
        "tryParse-0-0",
        "tryParse-1-0"
      ],
      [
        "tryParse-0-1",
        "tryParse-1-1"
      ],
      [
        "tryParse-1-0",
        "tryParse-2-0"
      ],
      [
        "tryParse-1-1",
        "tryParse-2-1"
      ],
      [
        "tryParse-2-0",
        "tryParse-3-0"
      ],
      [
        "tryParse-2-1",
        "tryParse-3-1"
      ]
    ]
  },
  "parseZero": {
    "summary": "変換できた0と変換できなかった十二はどちらも pots が0になるため、返された true と false が成功を見分けます。",
    "rows": [
      [
        {
          "id": "parseZero-0-0",
          "label": "入力",
          "detail": "0"
        },
        {
          "id": "parseZero-0-1",
          "label": "入力",
          "detail": "十二"
        }
      ],
      [
        {
          "id": "parseZero-1-0",
          "label": "TryParse の結果",
          "detail": "true",
          "tone": "success"
        },
        {
          "id": "parseZero-1-1",
          "label": "TryParse の結果",
          "detail": "false",
          "tone": "warning"
        }
      ],
      [
        {
          "id": "parseZero-2-0",
          "label": "pots の中身",
          "detail": "0"
        },
        {
          "id": "parseZero-2-1",
          "label": "pots の中身",
          "detail": "0"
        }
      ],
      [
        {
          "id": "parseZero-3-0",
          "label": "成否に従う表示",
          "detail": "鉢: 0",
          "tone": "success"
        },
        {
          "id": "parseZero-3-1",
          "label": "成否に従う表示",
          "detail": "整数に変換できません",
          "tone": "warning"
        }
      ]
    ],
    "edges": [
      [
        "parseZero-0-0",
        "parseZero-1-0"
      ],
      [
        "parseZero-0-1",
        "parseZero-1-1"
      ],
      [
        "parseZero-1-0",
        "parseZero-2-0"
      ],
      [
        "parseZero-1-1",
        "parseZero-2-1"
      ],
      [
        "parseZero-2-0",
        "parseZero-3-0"
      ],
      [
        "parseZero-2-1",
        "parseZero-3-1"
      ]
    ]
  },
  "range": {
    "summary": "0、1、6、7はすべて整数へ変換でき、次の範囲確認で1と6だけが申込の道を通ります。",
    "rows": [
      [
        {
          "id": "range-0-0",
          "label": "入力",
          "detail": "0"
        },
        {
          "id": "range-0-1",
          "label": "入力",
          "detail": "1"
        },
        {
          "id": "range-0-2",
          "label": "入力",
          "detail": "6"
        },
        {
          "id": "range-0-3",
          "label": "入力",
          "detail": "7"
        }
      ],
      [
        {
          "id": "range-1-0",
          "label": "整数への変換",
          "detail": "成功"
        },
        {
          "id": "range-1-1",
          "label": "整数への変換",
          "detail": "成功"
        },
        {
          "id": "range-1-2",
          "label": "整数への変換",
          "detail": "成功"
        },
        {
          "id": "range-1-3",
          "label": "整数への変換",
          "detail": "成功"
        }
      ],
      [
        {
          "id": "range-2-0",
          "label": "1未満または6より大きい",
          "detail": "true"
        },
        {
          "id": "range-2-1",
          "label": "1未満または6より大きい",
          "detail": "false"
        },
        {
          "id": "range-2-2",
          "label": "1未満または6より大きい",
          "detail": "false"
        },
        {
          "id": "range-2-3",
          "label": "1未満または6より大きい",
          "detail": "true"
        }
      ],
      [
        {
          "id": "range-3-0",
          "label": "範囲の案内",
          "detail": "1～6 の鉢数で申し込んでください",
          "tone": "warning"
        },
        {
          "id": "range-3-1",
          "label": "受付",
          "detail": "申込: 1 鉢",
          "tone": "success"
        },
        {
          "id": "range-3-2",
          "label": "受付",
          "detail": "申込: 6 鉢",
          "tone": "success"
        },
        {
          "id": "range-3-3",
          "label": "範囲の案内",
          "detail": "1～6 の鉢数で申し込んでください",
          "tone": "warning"
        }
      ]
    ],
    "edges": [
      [
        "range-0-0",
        "range-1-0"
      ],
      [
        "range-0-1",
        "range-1-1"
      ],
      [
        "range-0-2",
        "range-1-2"
      ],
      [
        "range-0-3",
        "range-1-3"
      ],
      [
        "range-1-0",
        "range-2-0"
      ],
      [
        "range-1-1",
        "range-2-1"
      ],
      [
        "range-1-2",
        "range-2-2"
      ],
      [
        "range-1-3",
        "range-2-3"
      ],
      [
        "range-2-0",
        "range-3-0"
      ],
      [
        "range-2-1",
        "range-3-1"
      ],
      [
        "range-2-2",
        "range-3-2"
      ],
      [
        "range-2-3",
        "range-3-3"
      ]
    ]
  },
  "retry": {
    "summary": "ふたつと0は別の案内を経て次の入力へ進み、2で申込を表示して繰り返しを終えます。",
    "rows": [
      [
        {
          "id": "retry-0-0",
          "label": "1回目の案内 → 入力",
          "detail": "鉢数を入力してください → ふたつ"
        }
      ],
      [
        {
          "id": "retry-1-0",
          "label": "整数への変換に失敗",
          "detail": "整数に変換できません\ncontinue → 次の入力"
        }
      ],
      [
        {
          "id": "retry-2-0",
          "label": "2回目の案内 → 入力",
          "detail": "鉢数を入力してください → 0"
        }
      ],
      [
        {
          "id": "retry-3-0",
          "label": "整数だが範囲外",
          "detail": "1～6 の鉢数で申し込んでください\ncontinue → 次の入力"
        }
      ],
      [
        {
          "id": "retry-4-0",
          "label": "3回目の案内 → 入力",
          "detail": "鉢数を入力してください → 2"
        }
      ],
      [
        {
          "id": "retry-5-0",
          "label": "変換も範囲も通る",
          "detail": "申込: 2 鉢\nbreak → 終了",
          "tone": "success"
        }
      ]
    ],
    "edges": [
      [
        "retry-0-0",
        "retry-1-0"
      ],
      [
        "retry-1-0",
        "retry-2-0"
      ],
      [
        "retry-2-0",
        "retry-3-0"
      ],
      [
        "retry-3-0",
        "retry-4-0"
      ],
      [
        "retry-4-0",
        "retry-5-0"
      ]
    ]
  },
  "retryEnd": {
    "summary": "空行は変換に失敗して聞き直す一方、読む行の尽きた null は変換前に終了の案内へ進みます。",
    "rows": [
      [
        {
          "id": "retryEnd-0-0",
          "label": "空行を読む",
          "detail": "text = \"\""
        },
        {
          "id": "retryEnd-0-1",
          "label": "読む行が尽きる",
          "detail": "text = null"
        }
      ],
      [
        {
          "id": "retryEnd-1-0",
          "label": "null か調べる",
          "detail": "一致しない"
        },
        {
          "id": "retryEnd-1-1",
          "label": "null か調べる",
          "detail": "一致する"
        }
      ],
      [
        {
          "id": "retryEnd-2-0",
          "label": "整数へ変換する",
          "detail": "false",
          "tone": "warning"
        },
        {
          "id": "retryEnd-2-1",
          "label": "終了を表示する",
          "detail": "申込を終了します"
        }
      ],
      [
        {
          "id": "retryEnd-3-0",
          "label": "案内を出す",
          "detail": "整数に変換できません"
        },
        {
          "id": "retryEnd-3-1",
          "label": "break",
          "detail": "繰り返しを抜ける",
          "tone": "success"
        }
      ],
      [
        {
          "id": "retryEnd-4-0",
          "label": "continue",
          "detail": "次の入力へ"
        },
        {
          "id": "retryEnd-4-1",
          "label": "整数への変換",
          "detail": "進まない"
        }
      ]
    ],
    "edges": [
      [
        "retryEnd-0-0",
        "retryEnd-1-0"
      ],
      [
        "retryEnd-0-1",
        "retryEnd-1-1"
      ],
      [
        "retryEnd-1-0",
        "retryEnd-2-0"
      ],
      [
        "retryEnd-1-1",
        "retryEnd-2-1"
      ],
      [
        "retryEnd-2-0",
        "retryEnd-3-0"
      ],
      [
        "retryEnd-2-1",
        "retryEnd-3-1"
      ],
      [
        "retryEnd-3-0",
        "retryEnd-4-0"
      ],
      [
        "retryEnd-3-1",
        "retryEnd-4-1"
      ]
    ]
  },
  "readLineEmpty": {
    "summary": "空行は最初から空の文字列で、読む行のないときの null は ?? によって空の文字列になり、どちらも品名の部分が空の札になります。",
    "rows": [
      [
        {
          "id": "readLineEmpty-0-0",
          "label": "空の行がある",
          "detail": "1行を読む"
        },
        {
          "id": "readLineEmpty-0-1",
          "label": "読む行がない",
          "detail": "行を読めない"
        }
      ],
      [
        {
          "id": "readLineEmpty-1-0",
          "label": "ReadLine の結果",
          "detail": "\"\""
        },
        {
          "id": "readLineEmpty-1-1",
          "label": "ReadLine の結果",
          "detail": "null"
        }
      ],
      [
        {
          "id": "readLineEmpty-2-0",
          "label": "?? \"\" を使う",
          "detail": "空の文字列のまま"
        },
        {
          "id": "readLineEmpty-2-1",
          "label": "?? \"\" を使う",
          "detail": "代わりの空の文字列"
        }
      ],
      [
        {
          "id": "readLineEmpty-3-0",
          "label": "product に入る",
          "detail": "\"\"",
          "tone": "value"
        },
        {
          "id": "readLineEmpty-3-1",
          "label": "product に入る",
          "detail": "\"\"",
          "tone": "value"
        }
      ],
      [
        {
          "id": "readLineEmpty-4-0",
          "label": "品名の部分が空の札",
          "detail": "売り場の札: ",
          "tone": "success"
        },
        {
          "id": "readLineEmpty-4-1",
          "label": "品名の部分が空の札",
          "detail": "売り場の札: ",
          "tone": "success"
        }
      ]
    ],
    "edges": [
      [
        "readLineEmpty-0-0",
        "readLineEmpty-1-0"
      ],
      [
        "readLineEmpty-0-1",
        "readLineEmpty-1-1"
      ],
      [
        "readLineEmpty-1-0",
        "readLineEmpty-2-0"
      ],
      [
        "readLineEmpty-1-1",
        "readLineEmpty-2-1"
      ],
      [
        "readLineEmpty-2-0",
        "readLineEmpty-3-0"
      ],
      [
        "readLineEmpty-2-1",
        "readLineEmpty-3-1"
      ],
      [
        "readLineEmpty-3-0",
        "readLineEmpty-4-0"
      ],
      [
        "readLineEmpty-3-1",
        "readLineEmpty-4-1"
      ]
    ]
  },
  "lowerBoundary": {
    "summary": "鉢数1に対して pots < 1 は成り立たず申込でき、pots <= 1 に変えると同じ1まで範囲外として断ってしまいます。",
    "rows": [
      [
        {
          "id": "lowerBoundary-0-0",
          "label": "受け付けたい境目",
          "detail": "pots = 1"
        },
        {
          "id": "lowerBoundary-0-1",
          "label": "受け付けたい境目",
          "detail": "pots = 1"
        }
      ],
      [
        {
          "id": "lowerBoundary-1-0",
          "label": "例の下限確認",
          "detail": "pots < 1"
        },
        {
          "id": "lowerBoundary-1-1",
          "label": "本文で注意した書き間違い",
          "detail": "pots <= 1"
        }
      ],
      [
        {
          "id": "lowerBoundary-2-0",
          "label": "1 < 1",
          "detail": "false"
        },
        {
          "id": "lowerBoundary-2-1",
          "label": "1 <= 1",
          "detail": "true",
          "tone": "warning"
        }
      ],
      [
        {
          "id": "lowerBoundary-3-0",
          "label": "もう一方も調べる",
          "detail": "1 > 6 → false"
        },
        {
          "id": "lowerBoundary-3-1",
          "label": "範囲外の条件になる",
          "detail": "申込の道へ進まない",
          "tone": "warning"
        }
      ],
      [
        {
          "id": "lowerBoundary-4-0",
          "label": "1を受け付ける",
          "detail": "申込: 1 鉢",
          "tone": "success"
        },
        {
          "id": "lowerBoundary-4-1",
          "label": "1まで断ってしまう",
          "detail": "1～6 の鉢数で申し込んでください",
          "tone": "warning"
        }
      ]
    ],
    "edges": [
      [
        "lowerBoundary-0-0",
        "lowerBoundary-1-0"
      ],
      [
        "lowerBoundary-0-1",
        "lowerBoundary-1-1"
      ],
      [
        "lowerBoundary-1-0",
        "lowerBoundary-2-0"
      ],
      [
        "lowerBoundary-1-1",
        "lowerBoundary-2-1"
      ],
      [
        "lowerBoundary-2-0",
        "lowerBoundary-3-0"
      ],
      [
        "lowerBoundary-2-1",
        "lowerBoundary-3-1"
      ],
      [
        "lowerBoundary-3-0",
        "lowerBoundary-4-0"
      ],
      [
        "lowerBoundary-3-1",
        "lowerBoundary-4-1"
      ]
    ]
  }
} satisfies Record<string, ConceptDiagram>;
