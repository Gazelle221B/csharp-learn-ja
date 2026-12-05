import type { ConceptDiagram } from '../reference/concept-diagram';

export const polymorphismDiagrams = {
  patternReachability: {
    summary: 'Dog の腕を先に置けば犬専用の処理を選べますが、Animal の腕を先に置くと犬もそこで合うため、後ろの Dog の腕へ到達できずコンパイルで止まります。',
    rows: [
      [{ id: 'order-dog', label: 'Dog を先に置く', detail: 'Dog → Animal' }, { id: 'order-animal', label: 'Animal を先に置く', detail: 'Animal → Dog' }],
      [{ id: 'order-input1', label: '調べる実体', detail: 'Dog("ポチ")', tone: 'reference' }, { id: 'order-input2', label: '調べる実体', detail: 'Dog("ポチ")', tone: 'reference' }],
      [{ id: 'order-match1', label: '最初に合う腕', detail: 'Dog d' }, { id: 'order-match2', label: '最初に合う腕', detail: 'Animal a' }],
      [{ id: 'order-rest1', label: '後ろの Animal の腕', detail: '猫なども受け取れる' }, { id: 'order-rest2', label: '後ろの Dog の腕', detail: '犬は手前で全部合う' }],
      [{ id: 'order-result1', label: '実行へ進める', detail: '犬専用の処理を選べる', tone: 'success' }, { id: 'order-result2', label: '実行前に止まる', detail: 'Dog の腕に到達できない', tone: 'warning' }],
    ],
    edges: [
      ['order-dog', 'order-input1'], ['order-animal', 'order-input2'],
      ['order-input1', 'order-match1'], ['order-input2', 'order-match2'],
      ['order-match1', 'order-rest1'], ['order-match2', 'order-rest2'],
      ['order-rest1', 'order-result1'], ['order-rest2', 'order-result2'],
    ],
  },
  animalAssignment: {
    summary: 'Dog は Animal として扱えますが、Animal で作ったものを Dog 専用の変数に入れることはできません。',
    rows: [
      [
        { id: 'animalAssignment-0-0', label: 'new Dog()', detail: '犬を作る', tone: 'reference' },
        { id: 'animalAssignment-0-1', label: 'new Animal()', detail: '動物を作る', tone: 'reference' },
      ],
      [
        { id: 'animalAssignment-1-0', label: 'Animal a', detail: '犬も動物の一種' },
        { id: 'animalAssignment-1-1', label: 'Dog d', detail: '犬専用の変数' },
      ],
      [
        { id: 'animalAssignment-2-0', label: '代入できる', detail: 'a から犬を使える', tone: 'success' },
        { id: 'animalAssignment-2-1', label: '代入できない', detail: '犬とは限らない', tone: 'warning' },
      ],
    ],
    edges: [
      ['animalAssignment-0-0', 'animalAssignment-1-0'],
      ['animalAssignment-0-1', 'animalAssignment-1-1'],
      ['animalAssignment-1-0', 'animalAssignment-2-0'],
      ['animalAssignment-1-1', 'animalAssignment-2-1'],
    ],
  },
  animalVoices: {
    summary: 'animals の各要素を a で受け取り、実体ごとの Name と Speak が組になって表示されます。',
    rows: [
      [
        { id: 'animalVoices-0-0', label: 'animals[0]', detail: 'Animal' },
        { id: 'animalVoices-0-1', label: 'animals[1]', detail: 'Dog' },
        { id: 'animalVoices-0-2', label: 'animals[2]', detail: 'Cat' },
      ],
      [
        { id: 'animalVoices-1-0', label: 'a の型', detail: 'Animal' },
        { id: 'animalVoices-1-1', label: 'a の型', detail: 'Animal' },
        { id: 'animalVoices-1-2', label: 'a の型', detail: 'Animal' },
      ],
      [
        { id: 'animalVoices-2-0', label: 'Name の呼び先', detail: 'Animal.Name' },
        { id: 'animalVoices-2-1', label: 'Name の呼び先', detail: 'Dog.Name' },
        { id: 'animalVoices-2-2', label: 'Name の呼び先', detail: 'Cat.Name' },
      ],
      [
        { id: 'animalVoices-3-0', label: 'Speak の呼び先', detail: 'Animal.Speak' },
        { id: 'animalVoices-3-1', label: 'Speak の呼び先', detail: 'Dog.Speak' },
        { id: 'animalVoices-3-2', label: 'Speak の呼び先', detail: 'Cat.Speak' },
      ],
      [
        { id: 'animalVoices-4-0', label: '表示', detail: '動物: ...', tone: 'success' },
        { id: 'animalVoices-4-1', label: '表示', detail: '犬: ワン', tone: 'success' },
        { id: 'animalVoices-4-2', label: '表示', detail: '猫: ニャー', tone: 'success' },
      ],
    ],
    edges: [
      ['animalVoices-0-0', 'animalVoices-1-0'],
      ['animalVoices-0-1', 'animalVoices-1-1'],
      ['animalVoices-0-2', 'animalVoices-1-2'],
      ['animalVoices-1-0', 'animalVoices-2-0'],
      ['animalVoices-1-1', 'animalVoices-2-1'],
      ['animalVoices-1-2', 'animalVoices-2-2'],
      ['animalVoices-2-0', 'animalVoices-3-0'],
      ['animalVoices-2-1', 'animalVoices-3-1'],
      ['animalVoices-2-2', 'animalVoices-3-2'],
      ['animalVoices-3-0', 'animalVoices-4-0'],
      ['animalVoices-3-1', 'animalVoices-4-1'],
      ['animalVoices-3-2', 'animalVoices-4-2'],
    ],
  },
  overrideContract: {
    summary: 'Dog の override は Animal の virtual を引き継いで呼ばれ、元の宣言に virtual がない場合は実行前に止まります。',
    rows: [
      [
        { id: 'overrideContract-0-0', label: '基底の Speak', detail: 'virtual がある' },
        { id: 'overrideContract-0-1', label: '基底の Speak', detail: 'virtual がない' },
      ],
      [
        { id: 'overrideContract-1-0', label: '派生の Speak', detail: 'override を書く' },
        { id: 'overrideContract-1-1', label: '派生の Speak', detail: 'override を書く' },
      ],
      [
        { id: 'overrideContract-2-0', label: '呼び出しへ進める', detail: '実体の処理を選ぶ', tone: 'success' },
        { id: 'overrideContract-2-1', label: 'コンパイルで止まる', detail: 'CS0506', tone: 'warning' },
      ],
    ],
    edges: [
      ['overrideContract-0-0', 'overrideContract-1-0'],
      ['overrideContract-0-1', 'overrideContract-1-1'],
      ['overrideContract-1-0', 'overrideContract-2-0'],
      ['overrideContract-1-1', 'overrideContract-2-1'],
    ],
  },
  callBase: {
    summary: 'Dog の Speak の中から base.Speak() を呼ぶ形にすると、同じ犬について Animal の処理を呼び、戻ったあとで犬の処理を続けられます。',
    rows: [
      [{ id: 'caller', label: '犬を指す a から呼ぶ', detail: 'a.Speak()' }],
      [{ id: 'dog', label: '実体が犬なので進む先', detail: 'Dog.Speak', tone: 'reference' }],
      [{ id: 'base', label: 'ここで base.Speak() を使う場合', detail: 'Animal.Speak へ進む' }],
      [{ id: 'result', label: 'Animal にある処理の結果', detail: '"..."', tone: 'value' }],
      [{ id: 'back', label: 'Dog.Speak の中へ戻る', detail: '基底の結果を使って処理を続ける', tone: 'success' }],
    ],
    edges: [['caller', 'dog'], ['dog', 'base'], ['base', 'result'], ['result', 'back']],
  },
  overrideSelection: {
    summary: 'viaBase と viaDerived はそれぞれ Derived を指しているため、Virt はどちらも Derived.Virt を返します。',
    rows: [
      [
        { id: 'overrideSelection-0-0', label: 'viaBase', detail: '変数の型は Base' },
        { id: 'overrideSelection-0-1', label: 'viaDerived', detail: '変数の型は Derived' },
      ],
      [
        { id: 'overrideSelection-1-0', label: '作った実体', detail: 'Derived', tone: 'reference' },
        { id: 'overrideSelection-1-1', label: '作った実体', detail: 'Derived', tone: 'reference' },
      ],
      [
        { id: 'overrideSelection-2-0', label: 'Virt() を呼ぶ', detail: '実体の型を使う' },
        { id: 'overrideSelection-2-1', label: 'Virt() を呼ぶ', detail: '実体の型を使う' },
      ],
      [
        { id: 'overrideSelection-3-0', label: '呼び先', detail: 'Derived.Virt' },
        { id: 'overrideSelection-3-1', label: '呼び先', detail: 'Derived.Virt' },
      ],
      [
        { id: 'overrideSelection-4-0', label: '1 行目の表示', detail: 'Derived.Virt', tone: 'success' },
        { id: 'overrideSelection-4-1', label: '2 行目の表示', detail: 'Derived.Virt', tone: 'success' },
      ],
    ],
    edges: [
      ['overrideSelection-0-0', 'overrideSelection-1-0'],
      ['overrideSelection-0-1', 'overrideSelection-1-1'],
      ['overrideSelection-1-0', 'overrideSelection-2-0'],
      ['overrideSelection-1-1', 'overrideSelection-2-1'],
      ['overrideSelection-2-0', 'overrideSelection-3-0'],
      ['overrideSelection-2-1', 'overrideSelection-3-1'],
      ['overrideSelection-3-0', 'overrideSelection-4-0'],
      ['overrideSelection-3-1', 'overrideSelection-4-1'],
    ],
  },
  hideSelection: {
    summary: 'Hide は実体がどちらも Derived でも変数の型を使って選ぶため、viaBase と viaDerived の表示が分かれます。',
    rows: [
      [
        { id: 'hideSelection-0-0', label: 'viaBase', detail: '変数の型は Base' },
        { id: 'hideSelection-0-1', label: 'viaDerived', detail: '変数の型は Derived' },
      ],
      [
        { id: 'hideSelection-1-0', label: '作った実体', detail: 'Derived', tone: 'reference' },
        { id: 'hideSelection-1-1', label: '作った実体', detail: 'Derived', tone: 'reference' },
      ],
      [
        { id: 'hideSelection-2-0', label: 'Hide() を呼ぶ', detail: '変数の型を使う' },
        { id: 'hideSelection-2-1', label: 'Hide() を呼ぶ', detail: '変数の型を使う' },
      ],
      [
        { id: 'hideSelection-3-0', label: '呼び先', detail: 'Base.Hide' },
        { id: 'hideSelection-3-1', label: '呼び先', detail: 'Derived.Hide' },
      ],
      [
        { id: 'hideSelection-4-0', label: '3 行目の表示', detail: 'Base.Hide', tone: 'success' },
        { id: 'hideSelection-4-1', label: '4 行目の表示', detail: 'Derived.Hide', tone: 'success' },
      ],
    ],
    edges: [
      ['hideSelection-0-0', 'hideSelection-1-0'],
      ['hideSelection-0-1', 'hideSelection-1-1'],
      ['hideSelection-1-0', 'hideSelection-2-0'],
      ['hideSelection-1-1', 'hideSelection-2-1'],
      ['hideSelection-2-0', 'hideSelection-3-0'],
      ['hideSelection-2-1', 'hideSelection-3-1'],
      ['hideSelection-3-0', 'hideSelection-4-0'],
      ['hideSelection-3-1', 'hideSelection-4-1'],
    ],
  },
  shapeRoundTrip: {
    summary: '同じ Shape.Describe から実体の Area へ進み、計算結果が Describe に戻って小数点以下2桁で表示されます。',
    rows: [
      [
        { id: 'shapeRoundTrip-0-0', label: 'shapes の実体', detail: 'Rectangle(3, 4)' },
        { id: 'shapeRoundTrip-0-1', label: 'shapes の実体', detail: 'Circle(1)' },
      ],
      [
        { id: 'shapeRoundTrip-1-0', label: 's.Describe()', detail: 'Shape.Describe' },
        { id: 'shapeRoundTrip-1-1', label: 's.Describe()', detail: 'Shape.Describe' },
      ],
      [
        { id: 'shapeRoundTrip-2-0', label: 'Area() の呼び先', detail: 'Rectangle.Area' },
        { id: 'shapeRoundTrip-2-1', label: 'Area() の呼び先', detail: 'Circle.Area' },
      ],
      [
        { id: 'shapeRoundTrip-3-0', label: '計算して返す', detail: '3 × 4 → 12', tone: 'value' },
        { id: 'shapeRoundTrip-3-1', label: '計算して返す', detail: 'π × 1 × 1 → π', tone: 'value' },
      ],
      [
        { id: 'shapeRoundTrip-4-0', label: 'Describe に戻る', detail: '12 を F2 で整える' },
        { id: 'shapeRoundTrip-4-1', label: 'Describe に戻る', detail: 'π を F2 で整える' },
      ],
      [
        { id: 'shapeRoundTrip-5-0', label: '表示', detail: 'Rectangle の面積は 12.00', tone: 'success' },
        { id: 'shapeRoundTrip-5-1', label: '表示', detail: 'Circle の面積は 3.14', tone: 'success' },
      ],
    ],
    edges: [
      ['shapeRoundTrip-0-0', 'shapeRoundTrip-1-0'],
      ['shapeRoundTrip-0-1', 'shapeRoundTrip-1-1'],
      ['shapeRoundTrip-1-0', 'shapeRoundTrip-2-0'],
      ['shapeRoundTrip-1-1', 'shapeRoundTrip-2-1'],
      ['shapeRoundTrip-2-0', 'shapeRoundTrip-3-0'],
      ['shapeRoundTrip-2-1', 'shapeRoundTrip-3-1'],
      ['shapeRoundTrip-3-0', 'shapeRoundTrip-4-0'],
      ['shapeRoundTrip-3-1', 'shapeRoundTrip-4-1'],
      ['shapeRoundTrip-4-0', 'shapeRoundTrip-5-0'],
      ['shapeRoundTrip-4-1', 'shapeRoundTrip-5-1'],
    ],
  },
  abstractBoundary: {
    summary: 'Shape は Area の処理を持たず直接作れず、処理を書いた Rectangle と Circle を作って Shape として使います。',
    rows: [
      [
        { id: 'abstractBoundary-0-0', label: 'Shape', detail: 'Area の処理は未定' },
      ],
      [
        { id: 'abstractBoundary-1-0', label: 'new Shape()', detail: '直接作ろうとする' },
        { id: 'abstractBoundary-1-1', label: 'Rectangle・Circle', detail: 'Area の処理を書く' },
      ],
      [
        { id: 'abstractBoundary-2-0', label: '実行前に止まる', detail: 'CS0144', tone: 'warning' },
        { id: 'abstractBoundary-2-1', label: 'new で作れる', detail: 'Shape[] に入る', tone: 'success' },
      ],
    ],
    edges: [
      ['abstractBoundary-0-0', 'abstractBoundary-1-0'],
      ['abstractBoundary-0-0', 'abstractBoundary-1-1'],
      ['abstractBoundary-1-0', 'abstractBoundary-2-0'],
      ['abstractBoundary-1-1', 'abstractBoundary-2-1'],
    ],
  },
  patternOrder: {
    summary: 'items の犬は Dog の腕で止まり、猫はその次の Animal の腕まで進むため、同じ Name でも表示の文が変わります。',
    rows: [
      [
        { id: 'patternOrder-0-0', label: 'new Dog("ポチ")', detail: 'item は犬' },
        { id: 'patternOrder-0-1', label: 'new Cat("タマ")', detail: 'item は猫' },
      ],
      [
        { id: 'patternOrder-1-0', label: 'string・int の腕', detail: 'どちらも合わない' },
        { id: 'patternOrder-1-1', label: 'string・int の腕', detail: 'どちらも合わない' },
      ],
      [
        { id: 'patternOrder-2-0', label: 'Dog d の腕', detail: '合う → ここで止まる', tone: 'success' },
        { id: 'patternOrder-2-1', label: 'Dog d の腕', detail: '合わない → 次へ' },
      ],
      [
        { id: 'patternOrder-3-0', label: '選ぶ処理', detail: 'd.Name を読む' },
        { id: 'patternOrder-3-1', label: 'Animal a の腕', detail: '合う → a.Name を読む' },
      ],
      [
        { id: 'patternOrder-4-0', label: '表示', detail: '犬 ポチ が吠える', tone: 'success' },
        { id: 'patternOrder-4-1', label: '表示', detail: '動物 タマ', tone: 'success' },
      ],
    ],
    edges: [
      ['patternOrder-0-0', 'patternOrder-1-0'],
      ['patternOrder-0-1', 'patternOrder-1-1'],
      ['patternOrder-1-0', 'patternOrder-2-0'],
      ['patternOrder-1-1', 'patternOrder-2-1'],
      ['patternOrder-2-0', 'patternOrder-3-0'],
      ['patternOrder-2-1', 'patternOrder-3-1'],
      ['patternOrder-3-0', 'patternOrder-4-0'],
      ['patternOrder-3-1', 'patternOrder-4-1'],
    ],
  },
  patternValues: {
    summary: 'hello・42・null はそれぞれ最初に合う腕で止まり、長さ5、整数42、null の表示になります。',
    rows: [
      [
        { id: 'patternValues-0-0', label: 'item', detail: 'hello' },
        { id: 'patternValues-0-1', label: 'item', detail: '42' },
        { id: 'patternValues-0-2', label: 'item', detail: 'null' },
      ],
      [
        { id: 'patternValues-1-0', label: '合う腕', detail: 'string s' },
        { id: 'patternValues-1-1', label: '合う腕', detail: 'int n' },
        { id: 'patternValues-1-2', label: '合う腕', detail: 'null' },
      ],
      [
        { id: 'patternValues-2-0', label: '使う値', detail: 's.Length → 5', tone: 'value' },
        { id: 'patternValues-2-1', label: '使う値', detail: 'n → 42', tone: 'value' },
        { id: 'patternValues-2-2', label: '使う値', detail: '固定の文字列' },
      ],
      [
        { id: 'patternValues-3-0', label: '表示', detail: '文字列 5 文字', tone: 'success' },
        { id: 'patternValues-3-1', label: '表示', detail: '整数 42', tone: 'success' },
        { id: 'patternValues-3-2', label: '表示', detail: 'null です', tone: 'success' },
      ],
    ],
    edges: [
      ['patternValues-0-0', 'patternValues-1-0'],
      ['patternValues-0-1', 'patternValues-1-1'],
      ['patternValues-0-2', 'patternValues-1-2'],
      ['patternValues-1-0', 'patternValues-2-0'],
      ['patternValues-1-1', 'patternValues-2-1'],
      ['patternValues-1-2', 'patternValues-2-2'],
      ['patternValues-2-0', 'patternValues-3-0'],
      ['patternValues-2-1', 'patternValues-3-1'],
      ['patternValues-2-2', 'patternValues-3-2'],
    ],
  },
  catConversions: {
    summary: 'pet が指すミケは最後まで猫のままで、as Dog は null、is Cat は成功し、Dog へのキャストは例外になります。',
    rows: [
      [
        { id: 'catConversions-0-0', label: 'pet', detail: 'Cat("ミケ")', tone: 'reference' },
      ],
      [
        { id: 'catConversions-1-0', label: 'pet as Dog', detail: '犬として扱う' },
        { id: 'catConversions-1-1', label: 'pet is Cat cat', detail: '猫か調べる' },
        { id: 'catConversions-1-2', label: '(Dog)pet', detail: '犬として扱う' },
      ],
      [
        { id: 'catConversions-2-0', label: '結果', detail: 'null', tone: 'warning' },
        { id: 'catConversions-2-1', label: '結果', detail: 'true', tone: 'success' },
        { id: 'catConversions-2-2', label: '結果', detail: 'InvalidCastException', tone: 'warning' },
      ],
      [
        { id: 'catConversions-3-0', label: '次にすること', detail: 'asDog is null を調べる' },
        { id: 'catConversions-3-1', label: '次にすること', detail: 'cat.Name を読む' },
        { id: 'catConversions-3-2', label: '次にすること', detail: 'catch に進む' },
      ],
      [
        { id: 'catConversions-4-0', label: '表示', detail: 'True' },
        { id: 'catConversions-4-1', label: '表示', detail: '猫の名前は ミケ' },
        { id: 'catConversions-4-2', label: '表示', detail: 'Cat を Dog には\nキャストできません' },
      ],
    ],
    edges: [
      ['catConversions-0-0', 'catConversions-1-0'],
      ['catConversions-0-0', 'catConversions-1-1'],
      ['catConversions-0-0', 'catConversions-1-2'],
      ['catConversions-1-0', 'catConversions-2-0'],
      ['catConversions-1-1', 'catConversions-2-1'],
      ['catConversions-1-2', 'catConversions-2-2'],
      ['catConversions-2-0', 'catConversions-3-0'],
      ['catConversions-2-1', 'catConversions-3-1'],
      ['catConversions-2-2', 'catConversions-3-2'],
      ['catConversions-3-0', 'catConversions-4-0'],
      ['catConversions-3-1', 'catConversions-4-1'],
      ['catConversions-3-2', 'catConversions-4-2'],
    ],
  },
  vehicleExercise: {
    summary: '完成した Move は Vehicle 型の v から実体に応じた処理へ進み、車と自転車の動きを順に返します。',
    rows: [
      [
        { id: 'vehicleExercise-0-0', label: 'vehicles[0]', detail: 'Car' },
        { id: 'vehicleExercise-0-1', label: 'vehicles[1]', detail: 'Bicycle' },
      ],
      [
        { id: 'vehicleExercise-1-0', label: 'v の型', detail: 'Vehicle' },
        { id: 'vehicleExercise-1-1', label: 'v の型', detail: 'Vehicle' },
      ],
      [
        { id: 'vehicleExercise-2-0', label: 'v.Move() の呼び先', detail: 'Car.Move' },
        { id: 'vehicleExercise-2-1', label: 'v.Move() の呼び先', detail: 'Bicycle.Move' },
      ],
      [
        { id: 'vehicleExercise-3-0', label: '戻り値を表示', detail: '車が走る', tone: 'success' },
        { id: 'vehicleExercise-3-1', label: '戻り値を表示', detail: '自転車をこぐ', tone: 'success' },
      ],
    ],
    edges: [
      ['vehicleExercise-0-0', 'vehicleExercise-1-0'],
      ['vehicleExercise-0-1', 'vehicleExercise-1-1'],
      ['vehicleExercise-1-0', 'vehicleExercise-2-0'],
      ['vehicleExercise-1-1', 'vehicleExercise-2-1'],
      ['vehicleExercise-2-0', 'vehicleExercise-3-0'],
      ['vehicleExercise-2-1', 'vehicleExercise-3-1'],
    ],
  },
  salaryExercise: {
    summary: '完成した Pay は佐藤の月給をそのまま返し、鈴木は時給1000と80時間を掛けて返します。',
    rows: [
      [
        { id: 'salaryExercise-0-0', label: 'staff[0]', detail: '佐藤 / FullTime' },
        { id: 'salaryExercise-0-1', label: 'staff[1]', detail: '鈴木 / PartTime' },
      ],
      [
        { id: 'salaryExercise-1-0', label: 'e.Pay() の呼び先', detail: 'FullTime.Pay' },
        { id: 'salaryExercise-1-1', label: 'e.Pay() の呼び先', detail: 'PartTime.Pay' },
      ],
      [
        { id: 'salaryExercise-2-0', label: 'その人が持つ値', detail: 'monthly = 300000', tone: 'value' },
        { id: 'salaryExercise-2-1', label: 'その人が持つ値', detail: 'hourly = 1000\nhours = 80', tone: 'value' },
      ],
      [
        { id: 'salaryExercise-3-0', label: '返す値', detail: '300000' },
        { id: 'salaryExercise-3-1', label: '返す値', detail: '1000 × 80 → 80000' },
      ],
      [
        { id: 'salaryExercise-4-0', label: '表示', detail: '佐藤: 300000', tone: 'success' },
        { id: 'salaryExercise-4-1', label: '表示', detail: '鈴木: 80000', tone: 'success' },
      ],
    ],
    edges: [
      ['salaryExercise-0-0', 'salaryExercise-1-0'],
      ['salaryExercise-0-1', 'salaryExercise-1-1'],
      ['salaryExercise-1-0', 'salaryExercise-2-0'],
      ['salaryExercise-1-1', 'salaryExercise-2-1'],
      ['salaryExercise-2-0', 'salaryExercise-3-0'],
      ['salaryExercise-2-1', 'salaryExercise-3-1'],
      ['salaryExercise-3-0', 'salaryExercise-4-0'],
      ['salaryExercise-3-1', 'salaryExercise-4-1'],
    ],
  },
  describeExercise: {
    summary: 'Describe は10を整数の腕、abc と hello world を文字列の腕、3.5と true をその他の腕へ進めます。',
    rows: [
      [
        { id: 'describeExercise-0-0', label: '渡す値', detail: '10' },
        { id: 'describeExercise-0-1', label: '渡す値', detail: 'abc / hello world' },
        { id: 'describeExercise-0-2', label: '渡す値', detail: '3.5 / true' },
      ],
      [
        { id: 'describeExercise-1-0', label: 'int の腕', detail: '合う' },
        { id: 'describeExercise-1-1', label: 'int の腕', detail: '合わない' },
        { id: 'describeExercise-1-2', label: 'int の腕', detail: '合わない' },
      ],
      [
        { id: 'describeExercise-2-0', label: '選ぶ腕', detail: 'int n' },
        { id: 'describeExercise-2-1', label: '次の string の腕', detail: '合う' },
        { id: 'describeExercise-2-2', label: '次の string の腕', detail: '合わない' },
      ],
      [
        { id: 'describeExercise-3-0', label: '処理', detail: 'n を使う' },
        { id: 'describeExercise-3-1', label: '処理', detail: '長さ 3 / 11' },
        { id: 'describeExercise-3-2', label: '最後の腕', detail: 'その他' },
      ],
      [
        { id: 'describeExercise-4-0', label: '返す表示', detail: '整数: 10', tone: 'success' },
        { id: 'describeExercise-4-1', label: '返す表示', detail: '文字列(長さ 3)\n文字列(長さ 11)', tone: 'success' },
        { id: 'describeExercise-4-2', label: '返す表示', detail: 'その他', tone: 'success' },
      ],
    ],
    edges: [
      ['describeExercise-0-0', 'describeExercise-1-0'],
      ['describeExercise-0-1', 'describeExercise-1-1'],
      ['describeExercise-0-2', 'describeExercise-1-2'],
      ['describeExercise-1-0', 'describeExercise-2-0'],
      ['describeExercise-1-1', 'describeExercise-2-1'],
      ['describeExercise-1-2', 'describeExercise-2-2'],
      ['describeExercise-2-0', 'describeExercise-3-0'],
      ['describeExercise-2-1', 'describeExercise-3-1'],
      ['describeExercise-2-2', 'describeExercise-3-2'],
      ['describeExercise-3-0', 'describeExercise-4-0'],
      ['describeExercise-3-1', 'describeExercise-4-1'],
      ['describeExercise-3-2', 'describeExercise-4-2'],
    ],
  },
} satisfies Record<string, ConceptDiagram>;

export const classDiagrams = {
  noneCheck: {
    summary: 'reference.cs の none は何も指していないので、none is null は true になり、Count を読むことなく確認結果だけを表示できます。',
    rows: [
      [{ id: 'none-value', label: 'none に入れた値', detail: 'null' }],
      [{ id: 'none-test', label: 'none is null', detail: '何も指していないか調べる' }],
      [{ id: 'none-true', label: '判定結果', detail: 'true', tone: 'value' }],
      [{ id: 'none-print', label: '表示', detail: 'none は null? True', tone: 'success' }],
    ],
    edges: [['none-value', 'none-test'], ['none-test', 'none-true'], ['none-true', 'none-print']],
  },
  bookMembers: {
    summary: 'Book の設計図にまとめた Title と Pages を、PrintInfo が同じ本から読んで表示します。',
    rows: [
      [
        { id: 'bookMembers-0-0', label: 'Book', detail: '本の設計図' },
      ],
      [
        { id: 'bookMembers-1-0', label: '状態を保存', detail: 'Title / Pages' },
        { id: 'bookMembers-1-1', label: '保存した値を使う', detail: 'PrintInfo()' },
      ],
      [
        { id: 'bookMembers-2-0', label: 'フィールド', detail: '本ごとに値を持つ' },
        { id: 'bookMembers-2-1', label: 'メソッド', detail: 'その本の情報を表示' },
      ],
    ],
    edges: [
      ['bookMembers-0-0', 'bookMembers-1-0'],
      ['bookMembers-0-0', 'bookMembers-1-1'],
      ['bookMembers-1-0', 'bookMembers-2-0'],
      ['bookMembers-1-1', 'bookMembers-2-1'],
    ],
  },
  bookCreation: {
    summary: 'new Book で空のタイトルと0ページの本を作り、Title と Pages を順に入れると表示に使う値がそろいます。',
    rows: [
      [
        { id: 'bookCreation-0-0', label: 'new Book()', detail: '本を1冊作る' },
      ],
      [
        { id: 'bookCreation-1-0', label: 'book が使う本', detail: 'Title = 空文字列\nPages = 0', tone: 'reference' },
      ],
      [
        { id: 'bookCreation-2-0', label: 'Title に入れる', detail: 'C# 入門', tone: 'value' },
      ],
      [
        { id: 'bookCreation-3-0', label: 'Pages に入れる', detail: '320', tone: 'value' },
      ],
      [
        { id: 'bookCreation-4-0', label: 'book.Title を読む', detail: 'C# 入門' },
      ],
      [
        { id: 'bookCreation-5-0', label: '1 行目の表示', detail: 'C# 入門', tone: 'success' },
      ],
    ],
    edges: [
      ['bookCreation-0-0', 'bookCreation-1-0'],
      ['bookCreation-1-0', 'bookCreation-2-0'],
      ['bookCreation-2-0', 'bookCreation-3-0'],
      ['bookCreation-3-0', 'bookCreation-4-0'],
      ['bookCreation-4-0', 'bookCreation-5-0'],
    ],
  },
  definitionOrder: {
    summary: '本を作る文を先に書いても後ろの Book の定義を使えますが、定義の後ろに実行する文を置くとコンパイルで止まります。',
    rows: [
      [{ id: 'valid', label: '例の並び', detail: '先に Book book = new Book()' }, { id: 'invalid', label: '位置を逆にした場合', detail: '先に class Book' }],
      [{ id: 'definition', label: '続く部分', detail: 'ファイル末尾に class Book' }, { id: 'statement', label: '続く部分', detail: '後ろに本を作る文' }],
      [{ id: 'compile', label: 'コンパイルで確認', detail: '実行する文が型の定義より前' }, { id: 'error', label: 'コンパイルで確認', detail: '実行する文が型の定義より後', tone: 'warning' }],
      [{ id: 'book', label: '実行して本を作る', detail: 'book が Book を指す', tone: 'success' }, { id: 'stop', label: 'CS8803', detail: '本を作るところまで進めない', tone: 'warning' }],
    ],
    edges: [['valid', 'definition'], ['invalid', 'statement'], ['definition', 'compile'], ['statement', 'error'], ['compile', 'book'], ['error', 'stop']],
  },
  bookPrint: {
    summary: 'book.PrintInfo は同じ本の Title と Pages を読み、文字列のそれぞれの位置へ入れて2行目を表示します。',
    rows: [
      [
        { id: 'bookPrint-0-0', label: '呼び出し', detail: 'book.PrintInfo()' },
      ],
      [
        { id: 'bookPrint-1-0', label: 'その本の Title', detail: 'C# 入門', tone: 'value' },
        { id: 'bookPrint-1-1', label: 'その本の Pages', detail: '320', tone: 'value' },
      ],
      [
        { id: 'bookPrint-2-0', label: 'PrintInfo の中', detail: 'Title と Pages を使う' },
      ],
      [
        { id: 'bookPrint-3-0', label: '文字列に入れる', detail: '「C# 入門」は 320 ページです' },
      ],
      [
        { id: 'bookPrint-4-0', label: '2 行目の表示', detail: '「C# 入門」は 320 ページです', tone: 'success' },
      ],
    ],
    edges: [
      ['bookPrint-0-0', 'bookPrint-1-0'],
      ['bookPrint-0-0', 'bookPrint-1-1'],
      ['bookPrint-1-0', 'bookPrint-2-0'],
      ['bookPrint-1-1', 'bookPrint-2-0'],
      ['bookPrint-2-0', 'bookPrint-3-0'],
      ['bookPrint-3-0', 'bookPrint-4-0'],
    ],
  },
  lightStates: {
    summary: 'new Light を2回呼ぶと別々の IsOn ができ、kitchen.TurnOn だけでは bedroom の false は変わりません。',
    rows: [
      [
        { id: 'lightStates-0-0', label: 'kitchen', detail: '1回目の new Light()' },
        { id: 'lightStates-0-1', label: 'bedroom', detail: '2回目の new Light()' },
      ],
      [
        { id: 'lightStates-1-0', label: '名前を保存', detail: 'キッチン' },
        { id: 'lightStates-1-1', label: '名前を保存', detail: '寝室' },
      ],
      [
        { id: 'lightStates-2-0', label: '最初の IsOn', detail: 'false', tone: 'value' },
        { id: 'lightStates-2-1', label: '最初の IsOn', detail: 'false', tone: 'value' },
      ],
      [
        { id: 'lightStates-3-0', label: 'TurnOn() を呼ぶ', detail: 'IsOn → true', tone: 'success' },
        { id: 'lightStates-3-1', label: '呼んでいない', detail: 'IsOn → false' },
      ],
      [
        { id: 'lightStates-4-0', label: 'Report() の表示', detail: 'キッチン: 点灯', tone: 'success' },
        { id: 'lightStates-4-1', label: 'Report() の表示', detail: '寝室: 消灯', tone: 'success' },
      ],
    ],
    edges: [
      ['lightStates-0-0', 'lightStates-1-0'],
      ['lightStates-0-1', 'lightStates-1-1'],
      ['lightStates-1-0', 'lightStates-2-0'],
      ['lightStates-1-1', 'lightStates-2-1'],
      ['lightStates-2-0', 'lightStates-3-0'],
      ['lightStates-2-1', 'lightStates-3-1'],
      ['lightStates-3-0', 'lightStates-4-0'],
      ['lightStates-3-1', 'lightStates-4-1'],
    ],
  },
  lightReport: {
    summary: 'Report はその照明の IsOn を読んで表示する言葉を決め、Name と組み合わせます。',
    rows: [
      [
        { id: 'lightReport-0-0', label: 'kitchen.Report()', detail: 'IsOn = true' },
        { id: 'lightReport-0-1', label: 'bedroom.Report()', detail: 'IsOn = false' },
      ],
      [
        { id: 'lightReport-1-0', label: 'state に入る', detail: '点灯' },
        { id: 'lightReport-1-1', label: 'state に入る', detail: '消灯' },
      ],
      [
        { id: 'lightReport-2-0', label: 'Name を読む', detail: 'キッチン' },
        { id: 'lightReport-2-1', label: 'Name を読む', detail: '寝室' },
      ],
      [
        { id: 'lightReport-3-0', label: '組み合わせて表示', detail: 'キッチン: 点灯', tone: 'success' },
        { id: 'lightReport-3-1', label: '組み合わせて表示', detail: '寝室: 消灯', tone: 'success' },
      ],
    ],
    edges: [
      ['lightReport-0-0', 'lightReport-1-0'],
      ['lightReport-0-1', 'lightReport-1-1'],
      ['lightReport-1-0', 'lightReport-2-0'],
      ['lightReport-1-1', 'lightReport-2-1'],
      ['lightReport-2-0', 'lightReport-3-0'],
      ['lightReport-2-1', 'lightReport-3-1'],
    ],
  },
  sharedCounter: {
    summary: 'a と b は参照のコピーによって同じカウンターへつながり、b が10に変えた Count を a からも読みます。',
    rows: [
      [
        { id: 'sharedCounter-0-0', label: 'a', detail: 'new Counter()' },
      ],
      [
        { id: 'sharedCounter-1-0', label: 'a の参照', detail: '同じカウンターへ' },
        { id: 'sharedCounter-1-1', label: 'b = a', detail: '同じ参照をコピー' },
      ],
      [
        { id: 'sharedCounter-2-0', label: '共有する1個', detail: 'Count = 0', tone: 'reference' },
      ],
      [
        { id: 'sharedCounter-3-0', label: 'b.Count = 10', detail: '共有する Count を変更' },
      ],
      [
        { id: 'sharedCounter-4-0', label: 'a.Count を読む', detail: '10', tone: 'value' },
      ],
      [
        { id: 'sharedCounter-5-0', label: 'ReferenceEquals(a, b)', detail: 'True', tone: 'success' },
      ],
    ],
    edges: [
      ['sharedCounter-0-0', 'sharedCounter-1-0'],
      ['sharedCounter-0-0', 'sharedCounter-1-1'],
      ['sharedCounter-1-0', 'sharedCounter-2-0'],
      ['sharedCounter-1-1', 'sharedCounter-2-0'],
      ['sharedCounter-2-0', 'sharedCounter-3-0'],
      ['sharedCounter-3-0', 'sharedCounter-4-0'],
      ['sharedCounter-4-0', 'sharedCounter-5-0'],
    ],
  },
  separateCounter: {
    summary: 'c はもう一度 new して作るため、Count が同じ10でも a と c は別々のカウンターです。',
    rows: [
      [
        { id: 'separateCounter-0-0', label: 'a・b が指すもの', detail: '最初のカウンター', tone: 'reference' },
        { id: 'separateCounter-0-1', label: 'c が指すもの', detail: '新しいカウンター', tone: 'reference' },
      ],
      [
        { id: 'separateCounter-1-0', label: '保存した Count', detail: '10', tone: 'value' },
        { id: 'separateCounter-1-1', label: '保存した Count', detail: '10', tone: 'value' },
      ],
      [
        { id: 'separateCounter-2-0', label: 'ReferenceEquals(a, c)', detail: '指す相手を比べる' },
      ],
      [
        { id: 'separateCounter-3-0', label: '結果', detail: 'False', tone: 'success' },
      ],
    ],
    edges: [
      ['separateCounter-0-0', 'separateCounter-1-0'],
      ['separateCounter-0-1', 'separateCounter-1-1'],
      ['separateCounter-1-0', 'separateCounter-2-0'],
      ['separateCounter-1-1', 'separateCounter-2-0'],
      ['separateCounter-2-0', 'separateCounter-3-0'],
    ],
  },
  nullCounter: {
    summary: 'none は null なので Count を読む相手がなく、0を返す段階へ進まず例外になります。',
    rows: [
      [
        { id: 'nullCounter-0-0', label: 'none に入る', detail: 'null' },
      ],
      [
        { id: 'nullCounter-1-0', label: 'none.Count', detail: 'Count を読もうとする' },
      ],
      [
        { id: 'nullCounter-2-0', label: '読む相手', detail: 'どこも指していない', tone: 'warning' },
      ],
      [
        { id: 'nullCounter-3-0', label: '実行時の結果', detail: 'NullReferenceException', tone: 'warning' },
      ],
    ],
    edges: [
      ['nullCounter-0-0', 'nullCounter-1-0'],
      ['nullCounter-1-0', 'nullCounter-2-0'],
      ['nullCounter-2-0', 'nullCounter-3-0'],
    ],
  },
  pointString: {
    summary: 'Point の ToString は保存された3と-2を読み、WriteLine と文字列補間の両方に同じ表示を渡します。',
    rows: [
      [
        { id: 'pointString-0-0', label: 'p が指す Point', detail: 'X = 3 / Y = -2', tone: 'reference' },
      ],
      [
        { id: 'pointString-1-0', label: 'Console.WriteLine(p)', detail: 'p を表示する' },
        { id: 'pointString-1-1', label: '文字列補間の {p}', detail: '文の中へ入れる' },
      ],
      [
        { id: 'pointString-2-0', label: '呼ばれる処理', detail: 'p.ToString()' },
        { id: 'pointString-2-1', label: '呼ばれる処理', detail: 'p.ToString()' },
      ],
      [
        { id: 'pointString-3-0', label: '返る文字列', detail: '(3, -2)', tone: 'value' },
        { id: 'pointString-3-1', label: '返る文字列', detail: '(3, -2)', tone: 'value' },
      ],
      [
        { id: 'pointString-4-0', label: '表示', detail: '(3, -2)', tone: 'success' },
        { id: 'pointString-4-1', label: '表示', detail: '座標は (3, -2) です', tone: 'success' },
      ],
    ],
    edges: [
      ['pointString-0-0', 'pointString-1-0'],
      ['pointString-0-0', 'pointString-1-1'],
      ['pointString-1-0', 'pointString-2-0'],
      ['pointString-1-1', 'pointString-2-1'],
      ['pointString-2-0', 'pointString-3-0'],
      ['pointString-2-1', 'pointString-3-1'],
      ['pointString-3-0', 'pointString-4-0'],
      ['pointString-3-1', 'pointString-4-1'],
    ],
  },
  plainString: {
    summary: 'Plain は Value に1を入れても ToString を上書きしていないため、その値を読まず型名 Plain が表示されます。',
    rows: [
      [
        { id: 'plainString-0-0', label: 'q が指す Plain', detail: 'Value = 1', tone: 'reference' },
      ],
      [
        { id: 'plainString-1-0', label: 'Console.WriteLine(q)', detail: 'ToString を呼ぶ' },
      ],
      [
        { id: 'plainString-2-0', label: '自分で上書き', detail: 'していない' },
      ],
      [
        { id: 'plainString-3-0', label: '使われる文字列', detail: '型の名前' },
      ],
      [
        { id: 'plainString-4-0', label: '表示', detail: 'Plain', tone: 'success' },
      ],
    ],
    edges: [
      ['plainString-0-0', 'plainString-1-0'],
      ['plainString-1-0', 'plainString-2-0'],
      ['plainString-2-0', 'plainString-3-0'],
      ['plainString-3-0', 'plainString-4-0'],
    ],
  },
  areaExercise: {
    summary: '長方形の Area は同じ r の幅4と高さ3を読み、12を返して面積の表示へ渡します。',
    rows: [
      [
        { id: 'areaExercise-0-0', label: 'r の Width', detail: '4', tone: 'value' },
        { id: 'areaExercise-0-1', label: 'r の Height', detail: '3', tone: 'value' },
      ],
      [
        { id: 'areaExercise-1-0', label: 'r.Area()', detail: '同じ長方形から読む' },
      ],
      [
        { id: 'areaExercise-2-0', label: '掛け算', detail: '4 × 3' },
      ],
      [
        { id: 'areaExercise-3-0', label: '返す値', detail: '12', tone: 'value' },
      ],
      [
        { id: 'areaExercise-4-0', label: '表示', detail: '面積: 12', tone: 'success' },
      ],
    ],
    edges: [
      ['areaExercise-0-0', 'areaExercise-1-0'],
      ['areaExercise-0-1', 'areaExercise-1-0'],
      ['areaExercise-1-0', 'areaExercise-2-0'],
      ['areaExercise-2-0', 'areaExercise-3-0'],
      ['areaExercise-3-0', 'areaExercise-4-0'],
    ],
  },
  walletExercise: {
    summary: '財布の残高は0から500、800と増え、200円の支払い後に600円となって Show から表示されます。',
    rows: [
      [
        { id: 'walletExercise-0-0', label: 'new Wallet()', detail: 'Balance = 0' },
      ],
      [
        { id: 'walletExercise-1-0', label: 'Add(500)', detail: '0 + 500 → 500', tone: 'value' },
      ],
      [
        { id: 'walletExercise-2-0', label: 'Add(300)', detail: '500 + 300 → 800', tone: 'value' },
      ],
      [
        { id: 'walletExercise-3-0', label: 'Pay(200)', detail: '200 は 800 以下' },
      ],
      [
        { id: 'walletExercise-4-0', label: '残高を減らす', detail: '800 − 200 → 600', tone: 'value' },
      ],
      [
        { id: 'walletExercise-5-0', label: 'Show() の表示', detail: '残高: 600円', tone: 'success' },
      ],
    ],
    edges: [
      ['walletExercise-0-0', 'walletExercise-1-0'],
      ['walletExercise-1-0', 'walletExercise-2-0'],
      ['walletExercise-2-0', 'walletExercise-3-0'],
      ['walletExercise-3-0', 'walletExercise-4-0'],
      ['walletExercise-4-0', 'walletExercise-5-0'],
    ],
  },
  scoreExercise: {
    summary: '完成後は first と second が同じ99を読み、third だけが新しく作った別の20を読みます。',
    rows: [
      [
        { id: 'scoreExercise-0-0', label: 'first', detail: '最初の Score' },
        { id: 'scoreExercise-0-1', label: 'second = first', detail: '同じ Score' },
        { id: 'scoreExercise-0-2', label: 'third', detail: '新しい Score' },
      ],
      [
        { id: 'scoreExercise-1-0', label: '最初の Value', detail: '10', tone: 'value' },
        { id: 'scoreExercise-1-1', label: 'second.Value = 99', detail: '共有する値を変更' },
        { id: 'scoreExercise-1-2', label: 'third.Value = 20', detail: '別の値を変更' },
      ],
      [
        { id: 'scoreExercise-2-0', label: '最終的な Value', detail: '99', tone: 'value' },
        { id: 'scoreExercise-2-1', label: '最終的な Value', detail: '99', tone: 'value' },
        { id: 'scoreExercise-2-2', label: '最終的な Value', detail: '20', tone: 'value' },
      ],
      [
        { id: 'scoreExercise-3-0', label: 'ToString で表示', detail: 'Score(99)', tone: 'success' },
        { id: 'scoreExercise-3-1', label: 'ToString で表示', detail: 'Score(99)', tone: 'success' },
        { id: 'scoreExercise-3-2', label: 'ToString で表示', detail: 'Score(20)', tone: 'success' },
      ],
    ],
    edges: [
      ['scoreExercise-0-0', 'scoreExercise-1-0'],
      ['scoreExercise-0-1', 'scoreExercise-1-1'],
      ['scoreExercise-0-2', 'scoreExercise-1-2'],
      ['scoreExercise-1-0', 'scoreExercise-2-0'],
      ['scoreExercise-1-1', 'scoreExercise-2-1'],
      ['scoreExercise-1-2', 'scoreExercise-2-2'],
      ['scoreExercise-2-0', 'scoreExercise-3-0'],
      ['scoreExercise-2-1', 'scoreExercise-3-1'],
      ['scoreExercise-2-2', 'scoreExercise-3-2'],
    ],
  },
} satisfies Record<string, ConceptDiagram>;
