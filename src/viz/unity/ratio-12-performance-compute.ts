import type { ConceptDiagram, DiagramNode } from '../reference/concept-diagram';

type Box = [label: string, detail?: string];

function box(id: string, [label, detail]: Box): DiagramNode {
  return { id, label, detail };
}

function flow(summary: string, ...stages: Box[]): ConceptDiagram {
  const rows = stages.map((stage, index) => [box(String(index), stage)]);
  return { summary, rows, edges: rows.slice(1).map(([node], index) => [String(index), node.id]) };
}

function split(summary: string, input: Box, left: Box[], right: Box[], output?: Box): ConceptDiagram {
  const start = box('start', input);
  const rows = left.map((stage, index) => [box(`left-${index}`, stage), box(`right-${index}`, right[index])]);
  const edges: [string, string][] = [];
  for (const [index, row] of rows.entries()) {
    row.forEach((node, column) => edges.push([rows[index - 1]?.[column].id ?? start.id, node.id]));
  }
  if (output) {
    const end = box('end', output);
    rows.at(-1)?.forEach((node) => edges.push([node.id, end.id]));
    return { summary, rows: [[start], ...rows, [end]], edges };
  }
  return { summary, rows: [[start], ...rows], edges };
}

export const performanceDiagrams = {
  sync: split(
    '同じ60 Hzの画面でも、描画が約16.67ミリ秒の境目を越えると次の更新まで待ちます。',
    ['60 Hz の画面', '更新の間隔は約16.67ミリ秒'],
    [['更新までに描き終わる'], ['今回の更新', '新しい絵に切り替える'], ['次のフレームへ']],
    [['更新までに描き終わらない'], ['今回の更新', '前の絵のまま'], ['次の更新を待つ', '描き終えた絵に切り替える']],
  ),
  batches: split(
    'SRP Batcherは同じ描き方の指示を出す準備を、GPUインスタンシングは同じ形を描く指示そのものをまとめます。',
    ['同じ形・同じ描き方の立方体'],
    [['SRP Batcher'], ['CPU が描画設定を使い回す'], ['描画の指示は残る'], ['GPU が指示に沿って描く']],
    [['GPU インスタンシング'], ['形と材質を共有する'], ['位置を変える指示をまとめる'], ['GPU がまとめて描く']],
  ),
  profiler: split(
    'エディターから計測対象を開発ビルドに替えると、Profilerでゲームの処理にかかる時間を追えます。',
    ['どこでゲームを動かすか'],
    [['エディターの再生'], ['ゲームと編集画面を更新'], ['フレームに両方の処理']],
    [['開発ビルド'], ['ゲームのアプリだけを実行'], ['Autoconnect Profiler で接続']],
    ['Profiler', 'Hierarchy でメソッドの時間を追う'],
  ),
  instantFps: flow(
    '1フレームで60 FPSに相当する実時間が経つと、Updateはゲーム内時間とは別の時計を使い、表示の2行目を60にします。',
    ['前のフレーム'], ['今回の Update', 'Time.unscaledDeltaTime を読む'],
    ['経過した実時間', '60 FPS なら 1 / 60 秒'], ['逆数を求める', '1 ÷ (1 / 60) = 60'],
    ['SetText に渡す', '小数なし'], ['表示の1行目と2行目', 'FPS · 60'],
  ),
  extremes: split(
    '計測を始めて最初のフレームが来ると、それまで値のなかった最短と最長が同じ実時間で埋まります。',
    ['最初の Update', 'Time.unscaledDeltaTime'],
    [['最良を調べる', 'bestDuration = float.MaxValue'], ['これまでより短い'], ['bestDuration を入れ替える']],
    [['最悪を調べる', 'worstDuration = 0'], ['これまでより長い'], ['worstDuration を入れ替える']],
    ['この時点の最短と最長', '同じフレーム時間'],
  ),
  sample: split(
    'Inspectorのサンプル期間1秒に達するまでは数と時間を持ち越し、達したフレームだけ表示を更新して数え直します。',
    ['今回のフレームも数える', 'frames と duration に加える'],
    [['duration < 1秒'], ['表示を保つ'], ['数・時間・最良・最悪を保つ']],
    [['duration ≥ 1秒'], ['表示を書き換える'], ['数・時間・最良・最悪を初期値に戻す']],
    ['次の Update'],
  ),
  units: split(
    '2秒で120フレームの例では、同じ記録からFPS表示は1秒当たり60枚、MS表示は1枚当たり約16.67ミリ秒を求めます。',
    ['今回の平均に使う記録', '120フレーム · 2秒'],
    [['FPS 表示'], ['枚数を秒数で割る', '120 ÷ 2'], ['平均が 60 FPS']],
    [['MS 表示'], ['秒数を枚数で割り、1000倍', '1000 × 2 ÷ 120'], ['平均が 約16.67 ms']],
  ),
  cycling: split(
    '順番で切り替えると、Waveの次はMultiWaveですが、末尾のTorusの次は0番のWaveに戻ります。',
    ['GetNextFunctionName'],
    [['現在は Wave', '0番'], ['末尾より前', '0 < 4'], ['次の番号を返す', '0 + 1 → MultiWave']],
    [['現在は Torus', '4番'], ['末尾に到着', '4 は 4 未満ではない'], ['0を返す', '0 → Wave']],
  ),
  carry: split(
    '1秒の境目を越えるまでは同じ関数を使い、境目を越えたフレームは1秒を引いた残りの時間で次の周期を始めます。',
    ['Update', 'duration に Time.deltaTime を足す'],
    [['1秒未満'], ['関数を保つ'], ['duration を持ち越す']],
    [['1秒以上'], ['duration から1秒を引く'], ['次の関数を選ぶ']],
    ['UpdateFunction', 'ここでの関数で位置を更新する'],
  ),
  random: split(
    '現在がMultiWaveのとき、くじで引いた番号1だけがWaveに置き換わり、2〜4はそのまま次の関数になります。',
    ['現在の関数は MultiWave', '1番'],
    [['くじで1を引く'], ['現在の番号と同じ'], ['0に置き換える', 'Wave']],
    [['くじで2〜4を引く'], ['現在の番号とは異なる'], ['引いた番号を使う', 'Ripple · Sphere · Torus']],
  ),
  modes: split(
    'PickNextFunctionは同じ現在の関数を渡しても、Inspectorの切り替え方式によって次を選ぶ処理を変えます。',
    ['PickNextFunction', '現在の関数を渡す'],
    [['Cycle'], ['順番で選ぶ', 'GetNextFunctionName'], ['次の番号か0番']],
    [['Random'], ['くじで選ぶ', 'GetRandomFunctionNameOtherThan'], ['現在以外の番号']],
    ['function に戻り値を入れる'],
  ),
  morph: split(
    'Morphは同じ格子の位置と時刻を両方の関数に渡し、進み具合0.5のときに2つの計算結果の中間を選びます。',
    ['Morph に渡される1点', 'u、v、t は両方に共通'],
    [['from を呼ぶ'], ['切り替え元の関数'], ['切り替え元での位置']],
    [['to を呼ぶ'], ['切り替え先の関数'], ['切り替え先での位置']],
    ['LerpUnclamped', 'SmoothStep(0, 1, 0.5) → 中間の位置'],
  ),
  enterTransition: flow(
    'Inspectorの設定では最初の通常状態が1秒に達したフレームで、Waveを切り替え元に保存してMultiWaveへの途中を描き始めます。',
    ['Update の開始時', 'function = Wave · transitioning = false'], ['通常の時間が1秒に達する'],
    ['通常に使った時間を引く', 'duration -= 1秒'], ['切り替え中にする', 'transitioning = true'],
    ['いまの関数を覚える', 'transitionFunction = Wave'], ['Cycle で次を選ぶ', 'function = MultiWave'],
    ['UpdateFunctionTransition', 'Wave → MultiWave'],
  ),
  exitTransition: flow(
    '切り替え中の時間が1秒を越えたフレームでは、その回の描画からMultiWaveだけで位置を決めます。',
    ['Update の開始時', 'Wave → MultiWave の切り替え中'], ['切り替えの時間が1秒に達する'],
    ['切り替えに使った時間を引く', 'duration -= 1秒'], ['通常の状態へ', 'transitioning = false'],
    ['UpdateFunction', 'function は MultiWave のまま'], ['各点を MultiWave の位置へ'],
  ),
  grid: flow(
    'Inspectorの解像度10では、配列の9番から10番に進むと、横の番号を0に戻し、縦の番号を1に進めます。',
    ['点の配列を1つずつ更新', 'resolution = 10 · step = 0.2'],
    ['配列の9番', 'x = 9 · z = 0'], ['最初の行の最後を更新', 'u = 0.9 · v = −0.9'],
    ['配列の10番へ', 'x = 10 で折り返す'], ['次の行の先頭', 'x = 0 · z = 1'],
    ['10番の点を更新', 'u = −0.9 · v = −0.7'],
  ),
  awake: flow(
    '解像度10で始めると、Awakeが100個の点をGraphの子にしてからUpdateが同じ点の位置を繰り返し書き換えます。',
    ['Awake', 'resolution = 10'], ['点を置く幅', '2 ÷ 10 = 0.2'], ['Transform の配列', '10 × 10 = 100 要素'],
    ['プレハブから点を作る', '点の拡大率は各方向 0.2'], ['Graph の子にする', 'SetParent'],
    ['Update', '配列に入っている点の位置を更新'],
  ),
  countWork: split(
    '課題の解像度50と100では、1フレームで関数を呼んでTransformに書く回数が2,500回から10,000回になります。',
    ['Graph.UpdateFunction', '通常状態の1フレーム'],
    [['解像度 50'], ['50 × 50 個の点'], ['関数を 2,500 回呼ぶ'], ['位置に 2,500 回書く']],
    [['解像度 100'], ['100 × 100 個の点'], ['関数を 10,000 回呼ぶ'], ['位置に 10,000 回書く']],
  ),
} satisfies Record<string, ConceptDiagram>;

export const computeDiagrams = {
  routeWork: split(
    '解像度200なら、従来CPU側にあった4万個分の位置更新がGPU側へ移り、GPUは計算した位置をそのまま描画に利用します。',
    ['グラフの1フレーム', '200 × 200 点'],
    [['従来の CPU'], ['4万個の Transform を更新'], ['配置の表を GPU へ送る'], ['GPU が表を受け取る']],
    [['今回の CPU'], ['解像度や時刻を GPU へ送る'], ['GPU が4万点の位置を計算'], ['GPU に位置が残る']],
    ['GPU が立方体を描く'],
  ),
  allocate: flow(
    'OnEnableは実際の解像度に関係なく100万点分の置き場所を作り、OnDisableで同じ場所を解放します。',
    ['OnEnable'], ['最大解像度を使う', '1000 × 1000 点'], ['1点の置き場所', 'x・y・z で 12バイト'],
    ['GPU に置き場所を確保', '12,000,000バイト'], ['OnDisable', 'Release で解放'],
    ['positionsBuffer', 'null に戻る'],
  ),
  writeRange: flow(
    'Inspectorの解像度200の場合は、100万個分の置き場所の先頭4万個だけがこの描画で使われます。',
    ['有効化した GPUGraph'], ['確保した ComputeBuffer', '番号 0〜999999'], ['今回の解像度', '200'],
    ['使う部分を求める', '200 × 200'], ['今回の位置の並び', '番号 0〜39999'],
    ['残りの置き場所', '次の解像度変更でも使える'],
  ),
  gridGuard: split(
    '解像度100では横の番号99までは配列に書き、切り上げたグループについた番号100から先は配列に書きません。',
    ['SetPosition に届く格子の番号', '解像度100・y = 0 の端'],
    [['id.x = 99'], ['99 < 100'], ['配列の番号を計算', '99 + 0 × 100 = 99'], ['99番に位置を書く']],
    [['id.x = 100'], ['100 は 100 未満ではない'], ['if の中に入らない'], ['配列に書かない']],
  ),
  uvCenters: split(
    '解像度200の格子は端そのものではなく、幅0.01の各マスの真ん中に点を置きます。',
    ['GetUV', '横の1マスの幅 _Step = 0.01'],
    [['最初の列', 'id.x = 0'], ['マスの真ん中までずらす', '0 + 0.5'], ['幅を掛ける', '0.5 × 0.01'], ['u = −0.995']],
    [['最後の列', 'id.x = 199'], ['マスの真ん中までずらす', '199 + 0.5'], ['幅を掛ける', '199.5 × 0.01'], ['u = 0.995']],
  ),
  wavePoint: split(
    'Waveを1度呼ぶと、格子のuとvはそのまま横と奥行きになり、今回の時刻は高さの計算だけに使われます。',
    ['Wave を呼ぶ', 'u、v、t'],
    [['横と奥行き'], ['u と v をそのまま使う'], ['x と z が決まる']],
    [['波の高さ'], ['u + v + t を π 倍する'], ['sin の戻り値で y が決まる']],
    ['1点の戻り値', 'float3 の x、y、z'],
  ),
  wireDispatch: split(
    'Dispatchより前に、C#の値はカーネルが読む欄へ、書き込み先は同じカーネルの_Positionsへ渡ります。',
    ['UpdateFunctionOnGPU', '解像度 200'],
    [['計算に使う値'], ['SetInt と SetFloat', '200 · 0.01 · Time.time'], ['GPU で読む欄', '_Resolution · _Step · _Time']],
    [['書き込み先'], ['SetBuffer', 'kernelIndex は 0'], ['GPU が書く欄', '_Positions']],
    ['Dispatch', '設定先の WaveKernel を実行'],
  ),
  renderSettings: split(
    'RenderMeshPrimitivesは、共有するCubeと40,000個という個数を、描画時に読む位置と大きさの設定とは別々に受け取ります。',
    ['Inspector の GPUGraph', 'Resolution = 200'],
    [['描くもの'], ['メッシュは Cube'], ['描く個数', '200 × 200 = 40,000']],
    [['各 Cube の置き方'], ['propertyBlock', 'positionsBuffer と _Step'], ['RenderParams', 'matProps に渡す']],
    ['RenderMeshPrimitives', '描画の命令は1回'],
  ),
  bounds: split(
    '解像度200では一辺2.01の箱がグラフ全体を囲み、カメラから見えるかどうかをこの箱でまとめて調べます。',
    ['worldBounds', '中心 (0, 0, 0) · 一辺 2 + 0.01'],
    [['箱が見える範囲にかかる'], ['描画を続ける'], ['グラフの描画へ']],
    [['箱が見える範囲の外'], ['描画を省く'], ['グラフをまとめて省く']],
  ),
  reusePosition: split(
    '格子の1行目の終わりと2行目の先頭は、書き込みと描画のどちらでも同じ配列番号199と200でつながります。',
    ['解像度200の格子を描く'],
    [['1行目の最後', 'id.x = 199 · id.y = 0'], ['配列の199番に書く', '199 + 0 × 200'], ['描画する立方体の番号199'], ['_Positions[199] を読む']],
    [['2行目の先頭', 'id.x = 0 · id.y = 1'], ['配列の200番に書く', '0 + 1 × 200'], ['描画する立方体の番号200'], ['_Positions[200] を読む']],
  ),
  matrix: split(
    'ConfigureProceduralは1個のCubeに対して、位置を決める表と向きの計算に使う逆の表を組み立てます。',
    ['ConfigureProcedural', '_Positions から位置を読む · _Step = 0.01'],
    [['置く位置へ進む表'], ['各方向に 0.01 倍'], ['position だけ移動']],
    [['元に戻す表'], ['各方向に 100 倍'], ['−position ÷ 0.01 を移動の欄へ']],
    ['同じ Cube の頂点と法線の計算で使う'],
  ),
  passes: split(
    '画面用と影用の描画は同じ位置と拡大率でCubeを配置し、その後に別の値を記録します。',
    ['Cube の番号', '同じ _Positions と _Step'],
    [['ForwardLit'], ['頂点を所定の位置へ'], ['色と光を計算'], ['画面に描く']],
    [['ShadowCaster'], ['頂点を所定の位置へ'], ['光から見た深度を計算'], ['影を調べるために記録']],
  ),
  forwardColor: split(
    'ForwardLitは配置した頂点の座標で色を決め、その色に面の向きと影から求めた明るさを掛けます。',
    ['ForwardLit が受け取る Cube の頂点', '配置後の位置と面の向き'],
    [['配置後の位置'], ['各座標を 0.5 倍して 0.5 を足す'], ['0〜1 に収める'], ['位置で決まる色']],
    [['面の向きと位置'], ['光が当たる向きか調べる'], ['影のかかり方を反映する'], ['周りの光も足す']],
    ['画面に出す色', '位置で決まる色 × 光の明るさ'],
  ),
  inspector: split(
    'Inspectorで指定したFunctionLibraryGPUが位置を書き、Point GPUのシェーダーはその位置を読んでCubeを置きます。',
    ['GPUGraph の Inspector', '3つの欄を同じ描画で使う'],
    [['Compute Shader', 'FunctionLibraryGPU'], ['Dispatch で位置を計算'], ['バッファーに位置を保存']],
    [['Material と Mesh', 'Point GPU と Cube'], ['RenderMeshPrimitives で渡す'], ['立方体の番号で位置を読む']],
    ['Cube をそれぞれの位置で描画'],
  ),
  useStep: split(
    '解像度200で_Stepが描画に届くとCubeは0.01倍になり、その欄が0のままなら頂点が広がらず形が見えません。',
    ['描画時の ConfigureProcedural'],
    [['propertyBlock に _Step を渡す', '0.01'], ['変換行列の拡大率', '各方向に 0.01'], ['Cube の頂点が広がる']],
    [['_Step の設定値が 0 のまま'], ['変換行列の拡大率', '各方向に 0'], ['頂点の間隔がつぶれる']],
  ),
  sphere: split(
    'Sphereでは細かくした波が各点の半径を変え、その半径が縦方向と横方向に分かれて3つの座標に届きます。',
    ['Sphere の半径を求める', '波に 12 × u + 8 × v + t を使う'],
    [['縦方向'], ['半径に sin(0.5 × π × v) を掛ける'], ['y が決まる']],
    [['横方向'], ['半径に cos(0.5 × π × v) を掛ける'], ['u の角度で x と z に分ける']],
    ['位置の戻り値', 'float3 の x、y、z'],
  ),
  torus: split(
    'Torusでは輪の中心までの半径と輪の太さが異なる波で動き、上下の位置には輪の太さだけが入ります。',
    ['Torus が受け取る値', 'u、v、t'],
    [['輪の中心までの半径 r1'], ['8 × u + 0.5 × t の波'], ['r1 が決まる']],
    [['輪の太さを決める半径 r2'], ['16 × u + 8 × v + 3 × t の波'], ['r2 が決まる']],
    ['配置する位置', 'x・z に r1 と r2、y に r2 を使う'],
  ),
  macros: split(
    'マクロでWaveKernelの中身を作る行と、C#から呼び出せるように登録する行は別々です。',
    ['Wave を GPU で呼びたい'],
    [['KERNEL_FUNCTION(Wave)'], ['Wave と Kernel をつなぐ'], ['WaveKernel の中身を作る']],
    [['#pragma kernel WaveKernel'], ['同じ名前で登録する'], ['C#から選べる番号を持つ']],
    ['WaveKernel', '番号0として Dispatch できる'],
  ),
  mix: split(
    'WaveからMultiWaveへ移るときは、同じ格子と時刻の2つの計算結果をGPU側で受け取り、進み具合0.5で中間の位置を書きます。',
    ['WaveToMultiWaveKernel', '両方の関数に同じ uv と _Time'],
    [['移行元を呼ぶ'], ['Wave の計算'], ['Wave の位置']],
    [['移行先を呼ぶ'], ['MultiWave の計算'], ['MultiWave の位置']],
    ['lerp · _TransitionProgress = 0.5', '中間の位置を SetPosition に渡す'],
  ),
  kernelIndex: split(
    '通常のMultiWaveは番号6の単独カーネルを使い、WaveからMultiWaveへの移行は番号1のカーネルを使います。',
    ['行は移行元・列は移行先', '1行につき5個のカーネル'],
    [['通常の MultiWave'], ['移行元 1・移行先 1'], ['1 × 5 + 1 = 6'], ['MultiWaveKernel']],
    [['Wave → MultiWave'], ['移行元 0・移行先 1'], ['0 × 5 + 1 = 1'], ['WaveToMultiWaveKernel']],
  ),
  gpuProgress: flow(
    '移行期間1秒のうち0.5秒が経ったフレームでは、C#が0.5を渡し、GPUがそれを使って位置を補間します。',
    ['Update の移行中', 'duration = 0.5秒'], ['Inspector の移行期間', 'transitionDuration = 1秒'],
    ['割合を求める', '0.5 ÷ 1 = 0.5'], ['Mathf.SmoothStep', '0、1、0.5 → 0.5'],
    ['C# から GPU へ', '_TransitionProgress = 0.5'], ['移行カーネル', 'lerp の第3引数に渡す'],
  ),
  firstFrame: flow(
    'Inspectorのまま動かす最初の通常フレームでは、Waveが25×25グループで4万点を書き、同じバッファーを使って4万個の立方体を描きます。',
    ['GPUGraph.Update', 'Wave・Resolution 200'], ['通常のカーネルを選ぶ', 'WaveKernel · 0番'],
    ['Dispatch', '25 × 25 × 1 グループ'], ['Wave が位置を計算', 'GPU の _Positions に書く'],
    ['描画用の設定を渡す', '同じ _Positions と _Step = 0.01'], ['RenderMeshPrimitives', 'Cube を 40,000 個描く'],
  ),
  secondKernel: split(
    '完成コードでは移行を始めたフレームで移行元を保存し、移行が終わったフレームで同じ先の関数の単独カーネルに戻ります。',
    ['Inspector の Cycle', '最初は Wave · 通常も移行も1秒'],
    [['最初の通常期間を終える'], ['移行元に Wave を覚える'], ['function = MultiWave'], ['移行先・移行元を組み合わせる', 'カーネル 1']],
    [['最初の移行期間を終える'], ['transitioning = false'], ['function = MultiWave のまま'], ['同じ関数の番号を2回使う', 'カーネル 6']],
  ),
} satisfies Record<string, ConceptDiagram>;
