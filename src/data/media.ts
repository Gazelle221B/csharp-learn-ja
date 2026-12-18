/**
 * ページの導入に置く、絵と短いアニメの一覧です。表示は MediaFigure.astro が受け持ちます。
 * 画像と動画は import するので、公開先の base（/csharp-learn-ja）とファイル名のハッシュは
 * ビルドが付けます。URL を手で書かないでください。
 * alt は「何が描かれているか」、caption は「それが学ぶことの何にあたるか」を書きます。
 * どちらも、そのページまでに学んだ言葉と日常の言葉だけで書きます（docs/STYLE.md）。
 */
import type { ImageMetadata } from 'astro';
import abstractMold from '../assets/media/abstract-mold.webp';
import agentWorkbench from '../assets/media/agent-workbench.webp';
import arrayLockers from '../assets/media/array-lockers.webp';
import asyncAwaitVideo from '../assets/media/async-await.mp4';
import asyncAwait from '../assets/media/async-await.webp';
import binarySearch from '../assets/media/binary-search.webp';
import breakVsContinue from '../assets/media/break-vs-continue.webp';
import cancellationToken from '../assets/media/cancellation-token.webp';
import classesAndObjects from '../assets/media/classes-and-objects.webp';
import cliStreams from '../assets/media/cli-streams.webp';
import compileErrorFix from '../assets/media/compile-error-fix.webp';
import consoleIo from '../assets/media/console-io.webp';
import constructorAssembly from '../assets/media/constructor-assembly.webp';
import cryptoSeal from '../assets/media/crypto-seal.webp';
import csharpBuildFlowVideo from '../assets/media/csharp-build-flow.mp4';
import csharpBuildFlow from '../assets/media/csharp-build-flow.webp';
import dataSieve from '../assets/media/data-sieve.webp';
import databaseIndex from '../assets/media/database-index.webp';
import databaseJoin from '../assets/media/database-join.webp';
import debugStopwatch from '../assets/media/debug-stopwatch.webp';
import delegateSlot from '../assets/media/delegate-slot.webp';
import disposeAndUsing from '../assets/media/dispose-and-using.webp';
import dotnetWorkbench from '../assets/media/dotnet-workbench.webp';
import doubleBufferVideo from '../assets/media/double-buffer.mp4';
import doubleBuffer from '../assets/media/double-buffer.webp';
import encapsulationVault from '../assets/media/encapsulation-vault.webp';
import enumChoices from '../assets/media/enum-choices.webp';
import eventsVideo from '../assets/media/events.mp4';
import events from '../assets/media/events.webp';
import exceptions from '../assets/media/exceptions.webp';
import extensionClip from '../assets/media/extension-clip.webp';
import flagsSwitches from '../assets/media/flags-switches.webp';
import genericContainer from '../assets/media/generic-container.webp';
import gitBranches from '../assets/media/git-branches.webp';
import graphRoutesVideo from '../assets/media/graph-routes.mp4';
import graphRoutes from '../assets/media/graph-routes.webp';
import hashTable from '../assets/media/hash-table.webp';
import httpRoundtrip from '../assets/media/http-roundtrip.webp';
import ideWorkbench from '../assets/media/ide-workbench.webp';
import ifElseFork from '../assets/media/if-else-fork.webp';
import inheritanceExtendVideo from '../assets/media/inheritance-extend.mp4';
import inheritanceExtend from '../assets/media/inheritance-extend.webp';
import intDivisionRemainder from '../assets/media/int-division-remainder.webp';
import interfaces from '../assets/media/interfaces.webp';
import linqGroupbyJoin from '../assets/media/linq-groupby-join.webp';
import linqPipeline from '../assets/media/linq-pipeline.webp';
import listVsDictionary from '../assets/media/list-vs-dictionary.webp';
import loops from '../assets/media/loops.webp';
import memoryPages from '../assets/media/memory-pages.webp';
import methodMachine from '../assets/media/method-machine.webp';
import namespaceDistricts from '../assets/media/namespace-districts.webp';
import nestedBranches from '../assets/media/nested-branches.webp';
import networkPorts from '../assets/media/network-ports.webp';
import nullCoalescing from '../assets/media/null-coalescing.webp';
import nullable from '../assets/media/nullable.webp';
import objectPool from '../assets/media/object-pool.webp';
import packageCrate from '../assets/media/package-crate.webp';
import parseAndDecimal from '../assets/media/parse-and-decimal.webp';
import patternSorter from '../assets/media/pattern-sorter.webp';
import polymorphismDispatchVideo from '../assets/media/polymorphism-dispatch.mp4';
import polymorphismDispatch from '../assets/media/polymorphism-dispatch.webp';
import processAndThreads from '../assets/media/process-and-threads.webp';
import qualityGate from '../assets/media/quality-gate.webp';
import queueVsStackVideo from '../assets/media/queue-vs-stack.mp4';
import queueVsStack from '../assets/media/queue-vs-stack.webp';
import recordWithCopyVideo from '../assets/media/record-with-copy.mp4';
import recordWithCopy from '../assets/media/record-with-copy.webp';
import recursionDolls from '../assets/media/recursion-dolls.webp';
import refOutIn from '../assets/media/ref-out-in.webp';
import reviewBridge from '../assets/media/review-bridge.webp';
import shellPipes from '../assets/media/shell-pipes.webp';
import shortCircuitGates from '../assets/media/short-circuit-gates.webp';
import spatialPartition from '../assets/media/spatial-partition.webp';
import staticSharedBoard from '../assets/media/static-shared-board.webp';
import stringImmutableVideo from '../assets/media/string-immutable.mp4';
import stringImmutable from '../assets/media/string-immutable.webp';
import stringInterpolation from '../assets/media/string-interpolation.webp';
import switchTracksVideo from '../assets/media/switch-tracks.mp4';
import switchTracks from '../assets/media/switch-tracks.webp';
import threadsAndSync from '../assets/media/threads-and-sync.webp';
import tryCatchFinally from '../assets/media/try-catch-finally.webp';
import tupleUnpackVideo from '../assets/media/tuple-unpack.mp4';
import tupleUnpack from '../assets/media/tuple-unpack.webp';
import valueAndReferenceVideo from '../assets/media/value-and-reference.mp4';
import valueAndReference from '../assets/media/value-and-reference.webp';
import valueVsRefEquality from '../assets/media/value-vs-ref-equality.webp';
import variableAssignScope from '../assets/media/variable-assign-scope.webp';
import variablesAndTypes from '../assets/media/variables-and-types.webp';
import vimModes from '../assets/media/vim-modes.webp';
import whenAllAnyVideo from '../assets/media/when-all-any.mp4';
import whenAllAny from '../assets/media/when-all-any.webp';
import wideningVsCast from '../assets/media/widening-vs-cast.webp';
import yieldDispenserVideo from '../assets/media/yield-dispenser.mp4';
import yieldDispenser from '../assets/media/yield-dispenser.webp';

export type MediaId =
  | 'csharp-build-flow'
  | 'dotnet-workbench'
  | 'console-io'
  | 'compile-error-fix'
  | 'variables-and-types'
  | 'variable-assign-scope'
  | 'string-interpolation'
  | 'string-immutable'
  | 'int-division-remainder'
  | 'short-circuit-gates'
  | 'widening-vs-cast'
  | 'parse-and-decimal'
  | 'if-else-fork'
  | 'nested-branches'
  | 'switch-tracks'
  | 'loops'
  | 'break-vs-continue'
  | 'array-lockers'
  | 'list-vs-dictionary'
  | 'queue-vs-stack'
  | 'method-machine'
  | 'recursion-dolls'
  | 'exceptions'
  | 'try-catch-finally'
  | 'value-and-reference'
  | 'ref-out-in'
  | 'enum-choices'
  | 'flags-switches'
  | 'nullable'
  | 'null-coalescing'
  | 'tuple-unpack'
  | 'record-with-copy'
  | 'pattern-sorter'
  | 'value-vs-ref-equality'
  | 'classes-and-objects'
  | 'constructor-assembly'
  | 'encapsulation-vault'
  | 'static-shared-board'
  | 'inheritance-extend'
  | 'polymorphism-dispatch'
  | 'abstract-mold'
  | 'interfaces'
  | 'generic-container'
  | 'namespace-districts'
  | 'delegate-slot'
  | 'events'
  | 'extension-clip'
  | 'yield-dispenser'
  | 'linq-pipeline'
  | 'linq-groupby-join'
  | 'dispose-and-using'
  | 'async-await'
  | 'when-all-any'
  | 'cancellation-token'
  | 'threads-and-sync'
  | 'shell-pipes'
  | 'cli-streams'
  | 'data-sieve'
  | 'ide-workbench'
  | 'vim-modes'
  | 'debug-stopwatch'
  | 'git-branches'
  | 'package-crate'
  | 'crypto-seal'
  | 'quality-gate'
  | 'agent-workbench'
  | 'review-bridge'
  | 'binary-search'
  | 'hash-table'
  | 'graph-routes'
  | 'process-and-threads'
  | 'memory-pages'
  | 'network-ports'
  | 'http-roundtrip'
  | 'database-join'
  | 'database-index'
  | 'double-buffer'
  | 'object-pool'
  | 'spatial-partition';

export interface MediaItem {
  /** 静止画。動画があるときは、再生前に見せる絵にもなります。 */
  image: ImageMetadata;
  /** 音声のない短いアニメ（mp4）の URL。 */
  video?: string;
  alt: string;
  caption: string;
}

export const mediaItems: Record<MediaId, MediaItem> = {
  'csharp-build-flow': {
    image: csharpBuildFlow,
    video: csharpBuildFlowVideo,
    alt: '木の机の上で、小さなロボットが白い巻紙を紫の四角い機械の口に差し込んでいる。機械の右側から光の帯が出て、台の上で光る紫の筒につながっている。動画では、ロボットが巻紙から手を離すまでに機械の口が光り、筒の上へ紫の星がつぎつぎと舞い上がる',
    caption: '巻紙が人の書いたソースコード、機械がコンパイラ、光る筒が訳し終えた形です。紙のままでは動かず、機械を通してから動きます。',
  },
  'dotnet-workbench': {
    image: dotnetWorkbench,
    alt: '木の机の上に、留め金のついた紫とクリーム色の道具箱、白いノートと鉛筆、緑に光る丸いボタンが並んでいる',
    caption: '道具箱が SDK、ノートと鉛筆がコードを書くエディター、緑のボタンが「動かして」という合図です。この回で、順にそろえます。',
  },
  'console-io': {
    image: consoleIo,
    alt: '小さなロボットが、左の郵便受けから青空の絵のカードを1枚取り出している。右の木の掲示板には、上の段にクリーム色のカードが2枚、下の段の左に紫のカードが1枚あり、右下は空いている',
    caption: '郵便受けから1枚受け取るのが ReadLine、掲示板にカードを貼るのが Write や WriteLine です。受け取っただけでは、まだ画面には出ません。',
  },
  'compile-error-fix': {
    image: compileErrorFix,
    alt: '横一列に立つ6個の木のブロック。左から2番目だけが傾いて琥珀色に光り、そのすぐ右で、小さなロボットが虫めがねを持って調べている',
    caption: 'エラーの知らせは、どのブロックが傾いているかを教える光です。全部を疑わず、知らされた場所から1つずつ直します。',
  },
  'variables-and-types': {
    image: variablesAndTypes,
    alt: '丸い穴に赤い球、四角い枠に青い立方体とびんが収まる木の棚。形の合わない紫の立体は外に置かれている',
    caption: '型は、入れられる形が決まった棚のようなものです。形の合わないものは入りません。',
  },
  'variable-assign-scope': {
    image: variableAssignScope,
    alt: '机の上の、ふたが開いたクリーム色の箱に琥珀色の玉が入っている。となりの小さなロボットは紫の玉を持っている。奥の壁の紫のくぼみには、空の水色の箱が置かれている',
    caption: '手前の箱は、玉を入れ替えながら使えます。奥の箱は、くぼみの中だけで使う箱です。{ } の中で作った変数も、{ } の外では使えません。',
  },
  'string-interpolation': {
    image: stringInterpolation,
    alt: '小さなロボットが、大きなクリーム色の板にある2つの紫の穴のうち、左の穴へ赤い札を差し込もうとしている。右の穴は空いていて、その手前に青い札が置かれている',
    caption: '板が、先に書いておく文です。2つの穴が { } で、札が変数の値です。穴に札を差し込むと、1つの文ができあがります。',
  },
  'string-immutable': {
    image: stringImmutable,
    video: stringImmutableVideo,
    alt: '左のガラスのおおいの中にクリーム色のリボンの飾り、右の台に同じ形の紫のリボンの飾りがある。間に立つロボットは、先の光る紫の杖を持っている。動画では、ロボットが杖を左から右へ振ると紫の飾りのまわりに星がきらめき、ガラスの中の飾りは変わらない',
    caption: 'ガラスの中が、元の文字列です。ToUpper() などは元の文字列に触れず、変えた結果を右の台のように新しく作ります。',
  },
  'int-division-remainder': {
    image: intDivisionRemainder,
    alt: '上から見た木の机。大きなクリーム色の皿2枚にりんごが3個ずつ、手前の小さな紫の皿にりんごが1個のっている',
    caption: 'りんご7個を3個ずつ分けた様子です。3個そろった皿の数2が 7 / 3、紫の皿に残った1個が 7 % 3 です。',
  },
  'short-circuit-gates': {
    image: shortCircuitGates,
    alt: '草地の小道に紫の門が2つある。左手前の門は錠がついて閉まり、その前に小さなロボットが立っている。道の先の右奥にある門は、左右に開いている',
    caption: '2つの門を両方通れたら true、と考えます。1つ目が閉まっていれば、2つ目を見に行かなくても答えは false です。&& は、こうして右側を省きます。',
  },
  'widening-vs-cast': {
    image: wideningVsCast,
    alt: '左では、小さなカップから大きな紫の水差しへ水を注いでいて、どこにもこぼれていない。右では、大きな水差しから小さなカップへ注いだ水があふれ、受け皿と机にこぼれている',
    caption: '左は、ここで扱う int から double への変換です。整数の値が欠けないので、そのまま移せます。右は double から int への変換です。小数部がこぼれることがあるので、(int) と書き、欠けてもよいと伝えます。',
  },
  'parse-and-decimal': {
    image: parseAndDecimal,
    alt: '左では、小さなロボットが白い紙を紫のじょうごに入れ、その下の皿に紫の小さな立方体が積まれている。右では、天びんの両側の皿に同じ金色の円盤が1つずつのり、つり合っている',
    caption: '左は、紙に書かれた文字を、計算に使える数に変える Parse です。右は、合計がぴったりつり合う decimal です。お金の計算では、このぴったりが大切です。',
  },
  'if-else-fork': {
    image: ifElseFork,
    alt: '草地の石だたみの道が、紫の明かりがともる道しるべの左右で2本に分かれている。左は日の当たる黄色い道、右は日かげの灰色の道で、小さなロボットは左の道を歩いている',
    caption: '道しるべの所で調べるのが条件、2本の道が if と else です。通るのは、いつもどちらか1本だけです。もう片方の道にある処理は実行されません。',
  },
  'nested-branches': {
    image: nestedBranches,
    alt: '木の門が上から順に3つ並ぶ、石の水路。いちばん上の門の先には水がたまり、紫に光る真ん中の門からは、水が丸い木のおけへ流れ落ちている。いちばん下の門の前には、水が流れていない',
    caption: '水は上の門から順に進み、紫に光る門で行き先が決まりました。else if も、条件を上から順に調べます。最初に成り立った枝だけを実行し、その下の条件は調べません。',
  },
  'switch-tracks': {
    image: switchTracks,
    video: switchTracksVideo,
    alt: '紫に光る丸い台から、4本のレールが十字に伸びている。左上のさんご色のレールにはクリーム色の車両が1両いて、右上と左手前のレールは水色と緑、右手前のレールは紫。動画では、車両が丸い台を通り、右手前の紫のレールへ進む',
    caption: '左上から来た車両が調べる値、丸い台が switch、その先のレールが case です。値に合う1本へ進み、ほかのレールは通りません。',
  },
  loops: {
    image: loops,
    alt: '輪の形をした台の上でりんごを回しているロボットと、りんごがたまったかご',
    caption: '輪を回るように、同じ作業を何度もくり返すのがループです。',
  },
  'break-vs-continue': {
    image: breakVsContinue,
    alt: '輪の形をした道が2つある。左では、小さなロボットがだいだい色に光る玉を跳び越えている。右では、ロボットが開いた紫の扉を通り、輪の外へ伸びる道に出ている',
    caption: '左が continue です。玉の回だけを跳び越えて、次の周へ進みます。右が break です。扉から外へ出て、輪にはもう戻りません。',
  },
  'array-lockers': {
    image: arrayLockers,
    alt: '5つに仕切られた横長の木の棚に、左から赤・黄・緑・青・紫の箱が1つずつ入っている。小さなロボットが、真ん中の緑の箱に手を触れている',
    caption: '棚全体が配列、箱の1つずつが要素です。番号は左から 0、1、2 と数えます。ロボットが触れている箱は、3つ目ですが 2 番です。',
  },
  'list-vs-dictionary': {
    image: listVsDictionary,
    alt: '左には、クリーム色の小さな貨車が並び、右端に中が光る紫の貨車が1両つながっている。右には、壁の板に掛かった黄・緑・赤の3枚の札から、同じ色の引き出しへ帯が1本ずつ伸びている',
    caption: '左は、順番に並べて後ろへ足していく List です。右は、札を手がかりに引き出しを選ぶ Dictionary です。札がキー、引き出しの中身が値にあたります。',
  },
  'queue-vs-stack': {
    image: queueVsStack,
    video: queueVsStackVideo,
    alt: '左では、紫のベルトに緑・クリーム色・赤の立方体が3個並んでいる。右では、木の皿に円盤が4枚積まれ、その上に紫の円盤が1枚浮いている。動画では、立方体がそろって右へ進み、先頭の赤から枠の外へ出ていく。紫の円盤は降りてきて、山のいちばん上に重なる',
    caption: '左がキューです。先に並んだ赤い立方体から出ていきます。右がスタックです。最後に重ねた紫の円盤がいちばん上に来るので、取り出すときは紫が最初です。',
  },
  'method-machine': {
    image: methodMachine,
    alt: '紫の四角い機械の左の口へ、木のすべり台に並んだ5個のブロックが入っていく。右の口の先にある皿には、金色の球が1個のっている',
    caption: '左から入れるブロックが引数、右から出てくる1個の球が戻り値です。機械の中を毎回のぞかなくても、名前を呼べば同じ仕事をしてくれます。',
  },
  'recursion-dolls': {
    image: recursionDolls,
    alt: '同じ形の殻が中に何枚も重なった入れ物が4組、左から右へだんだん小さくなって並んでいる。右端の小さな台には、殻のない琥珀色の玉が1つ光っている',
    caption: '同じ形のまま小さくなっていくのが、自分自身を呼ぶ部分です。もう開けるものがない右端の玉が、呼び出しを止める終了条件にあたります。',
  },
  exceptions: {
    image: exceptions,
    alt: '線路の上の大きな岩と、岩をよけて駅へ向かう紫色の回り道。手前に汽車がある',
    caption: '岩があっても、回り道を用意しておけば先へ進めます。例外も、受け止め方を用意しておきます。',
  },
  'try-catch-finally': {
    image: tryCatchFinally,
    alt: '谷をはさんだ2つの木の足場の間に、紫の網が張られている。右の足場では、小さなロボットが、明かりのともる家の緑のドアの錠に手をかけている',
    caption: '落ちたときに受け止める網が catch です。ドアの錠をかけるのが finally です。落ちた日も落ちなかった日も、錠は最後に必ずかけます。',
  },
  'value-and-reference': {
    image: valueAndReference,
    video: valueAndReferenceVideo,
    alt: '左は石が1つずつ入った2つの箱、右は1つの石に結んだリボンを両手で持つ絵。動画では左は片方の石だけ色が変わり、右は2人の持つ1つの石の色が変わる',
    caption: '左は中身を写した別々の2つで、片方を変えても他方はそのままです。右は1つを2か所から使うので、変化はどちらにも見えます。',
  },
  'ref-out-in': {
    image: refOutIn,
    alt: '木の机に3つの台が並ぶ。左の台では紫に光る宝石に小さなロボットが手を触れ、台から紫のコードが伸びている。中央では木の箱から出た黄色い宝石が、下の空のかごへ落ちていく。右では赤い宝石がガラスのおおいの中にあり、虫めがねが立てかけてある',
    caption: '左が ref です。呼び出し元のものに直接触れて、読み書きできます。中央が out です。メソッドが、空のかごに結果を必ず入れます。右が in です。見るだけで、別のものに入れ替えることはできません。',
  },
  'enum-choices': {
    image: enumChoices,
    alt: '上から見た丸い白い台に、丸い木の札が4枚はまっている。札の絵は太陽・月・雲・しずくで、太陽の札の上にだけ紫に光るピンが立っている',
    caption: '台にはまった4枚の札が、enum で名前を付けた選択肢です。紫のピンが立つ太陽の札が、今の変数の値です。',
  },
  'flags-switches': {
    image: flagsSwitches,
    alt: '木の台に紫の箱のスイッチが4つ並ぶ。1番目と3番目はレバーが紫に光って右へ倒れ、2番目と4番目はクリーム色のまま左へ倒れている。右端のランタンには紫の明かりがともっている',
    caption: 'スイッチ1つが、Read や Write のような項目1つです。それぞれ別に入れたり切ったりできるので、1番目と3番目だけ、という組み合わせも1つの値で表せます。',
  },
  nullable: {
    image: nullable,
    alt: '青い石が入った箱と、何も入っていない箱。空の箱には虫めがねが立てかけてある',
    caption: '右の空の箱が「何もない」状態、つまり null です。使う前に、中があるかを確かめます。',
  },
  'null-coalescing': {
    image: nullCoalescing,
    alt: 'ベルトの上に木のお盆が2つ並ぶ。左のお盆には、小さなロボットが光る黄色い立方体を1つ置いている。右のお盆には、緑の立方体が1つのっている',
    caption: '左のお盆は空だったので、ロボットが代わりの黄色い立方体を置きます。右にはもう緑があるので、そのまま使います。?? も、左側が null のときだけ代わりの値を選びます。',
  },
  'tuple-unpack': {
    image: tupleUnpack,
    video: tupleUnpackVideo,
    alt: '紫の布の包みに赤・緑・青の宝石が1つずつ入り、手前に空の白い皿が3枚並んでいる。動画では、宝石が包みから浮いて出て、左の皿に赤、中央の皿に緑、右の皿に青が収まり、包みは空になる',
    caption: '1つにまとめた包みがタプル、3枚の皿が受け取る変数です。分解すると、1番目の値は1番目の変数へ、というように並び順で入ります。',
  },
  'record-with-copy': {
    image: recordWithCopy,
    video: recordWithCopyVideo,
    alt: '机の上に同じ形の小さな家が2軒ある。左の家はガラスのおおいの中にあり、屋根は赤い。右の家の上では、小さなロボットが緑の屋根を持って浮いている。動画では、右の家に緑の屋根がかぶさり、赤い屋根が見えなくなる。壁・窓・ドアはそのままで、左の家は赤い屋根のまま変わらない',
    caption: 'ガラスの中が元のデータ、右が with で作ったコピーです。指定した屋根の色だけが変わり、ほかは元と同じです。元の家には、誰も手を触れていません。',
  },
  'pattern-sorter': {
    image: patternSorter,
    alt: '紫に光るアーチの門から、手前へ3本のすべり台が伸びている。左には赤い玉が5個あり、先にクリーム色のクッションが置かれている。中央には光る紫の大きな立方体が4個、右には金色の小さな立方体が8個並んでいる',
    caption: '門が、届いたものの形と大きさを調べて行き先を決めます。丸いものは左、大きな立方体は中央、小さな立方体は右です。パターンも、値の種類や中身に合う行を1つ選びます。',
  },
  'value-vs-ref-equality': {
    image: valueVsRefEquality,
    alt: '左右に分かれた絵。左では、同じ形と色の木の立方体が2つ、別々の丸い台にのり、紫の光の弧で結ばれている。右では、台に立つ紫の水晶が1つあり、台の左右から紫のリボンが1本ずつ伸びている',
    caption: '左は、別々の2つでも中身が同じなら「同じ」とみなす、値の等値性です。右は、2本のリボンがたどり着く先が1つのものかを調べる、参照の等値性です。',
  },
  'classes-and-objects': {
    image: classesAndObjects,
    alt: '1枚の家の設計図と、そのとなりに並ぶ屋根の色が違う3軒の小さな家',
    caption: '設計図がクラス、そこから建てた家がインスタンスです。1枚の設計図から何軒でも建てられます。',
  },
  'constructor-assembly': {
    image: constructorAssembly,
    alt: '左で、小さなロボットが紫に光る歯車を持ち、赤い屋根の家の模型に手を添えている。家の正面は開いていて、中に歯車と時計が見える。右には、できあがった赤い屋根の家が3軒並ぶ',
    caption: 'ロボットの準備がコンストラクター、手に持つ歯車が作るときに渡す値です。準備が済んだ右の家は、すぐに使えます。',
  },
  'encapsulation-vault': {
    image: encapsulationVault,
    alt: '金具の付いた木の宝箱のふたが開き、中でこはく色の結晶が光っている。結晶はガラスのおおいの中にあり、手前の紫の枠には細い口が1つだけある。ふたの陰から小さなロボットが手を振っている',
    caption: '結晶が、クラスの中にしまった値です。外からじかには触れず、決めておいた細い口を通して頼みます。',
  },
  'static-shared-board': {
    image: staticSharedBoard,
    alt: '広場の真ん中に、紫の丸い文字盤を付けた高い柱が1本立つ。まわりには、扉の色が1軒ずつ違う家が並んでいる',
    caption: '扉の色は、家ごとに別々です。真ん中の文字盤は1つだけで、どの家からも同じものを見ます。static が付くのは、この1つのほうです。',
  },
  'inheritance-extend': {
    image: inheritanceExtend,
    video: inheritanceExtendVideo,
    alt: '木の巣箱から2本の紫の板が下へ伸び、2つの巣箱につながる絵。左下の巣箱には青い屋根と煙突、右下の巣箱には丸い扉と光るランタンが付いている。動画では、上の巣箱に明かりがつき、紫の光の粒が2本の板を下りて、下の2つの巣箱にも明かりがつく',
    caption: '上の巣箱が基底クラスです。下の2つは同じ作りを受け取ったうえで、煙突やランタンのような自分だけの部品を足しています。',
  },
  'polymorphism-dispatch': {
    image: polymorphismDispatch,
    video: polymorphismDispatchVideo,
    alt: '小さなロボットが、先の光るつえを持って立ち、その前に赤い太鼓、金色のチャイム、青い笛が並ぶ絵。動画では、太鼓、チャイム、笛の順に光り、光の輪の色が楽器ごとに変わる',
    caption: '同じ合図でも、楽器ごとに違う色の光の輪が広がります。同じ呼び出しに対して、相手ごとに違う動きになるのが多態性です。',
  },
  'abstract-mold': {
    image: abstractMold,
    alt: '左には、製図の紙の上に、中が空の半透明の白い枠がある。右には木の枠が2つ立ち、片方には赤い星、もう片方には緑の葉の枝が入っている',
    caption: '左の枠は、中に入れるものがまだ決まっていません。これが抽象クラスです。右の2つのように中身を決めた派生クラスを作ると、使えるようになります。',
  },
  interfaces: {
    image: interfaces,
    alt: '紫と白の持ち手の先に、紫に光る角ばった差込口がある。となりには付け替え用のライト、小さな扇風機、泡立て器が並び、どれも付け根が同じように紫に光る角ばった形をしている',
    caption: '付け根の形が同じなので、ライトも扇風機も泡立て器も、同じ持ち手に付け替えて使えます。インターフェースは、この形の約束です。',
  },
  'generic-container': {
    image: genericContainer,
    alt: '木の棚に、紫の台が付いた同じ形の透明なケースが3つ並ぶ。左には赤い宝石、真ん中にはどんぐり、右には金色の鍵が、3個ずつ入っている',
    caption: 'ケースの作りは3つとも同じで、何を入れるケースかは使うときに決めます。決めたあとは、ほかの種類が混ざりません。',
  },
  'namespace-districts': {
    image: namespaceDistricts,
    alt: '低い塀で囲まれた2つの区画が、道をはさんで並ぶ。どちらの区画にも同じ形の赤い屋根の家とランプがあり、左は赤茶色、右は薄い緑の敷石が置かれている',
    caption: '家の見た目が同じでも、どちらの区画の家かを言えば区別できます。塀で囲んだ区画が名前空間、中の家が型です。',
  },
  'delegate-slot': {
    image: delegateSlot,
    alt: '小さな白いロボットが、紫に光るカードを、白と紫の装置の差し込み口へ入れている。そばの台には、同じ模様の赤いカードが置いてある',
    caption: '差し込むカードを替えると、同じ装置が別の動きをします。変数に入れる関数を替えると、同じ呼び出し方でも結果が変わるのと同じです。',
  },
  events: {
    image: events,
    video: eventsVideo,
    alt: '光の輪を広げる紫の塔と、その両側にある2軒の家。動画では光の輪が届くと家の明かりがつく',
    caption: '塔が合図を出すと、待っていた家がそれぞれ動きます。イベントは、この「お知らせ」の仕組みです。',
  },
  'extension-clip': {
    image: extensionClip,
    alt: '小さなロボットが、台の上の大きな透明なガラス玉に、紫の輪の形の留め具を取り付けている',
    caption: 'ガラス玉そのものは作り直さずに、外から留め具を足しています。拡張メソッドも、元のクラスを書き換えずに、呼び出せるメソッドを外から足します。',
  },
  'yield-dispenser': {
    image: yieldDispenser,
    video: yieldDispenserVideo,
    alt: '背の高い木の箱の口に、琥珀色に光る玉が1つ出ていて、そばのロボットが木のカップに手を伸ばしている。動画では、ロボットがカップのほうへ手を伸ばし、光る琥珀色の玉がカップの中へ移り、箱の口に次の琥珀色の玉が出てくる',
    caption: '箱は、頼まれたときに玉を 1 つだけ出して待ちます。yield return も値を 1 つ渡すとそこで止まり、次を頼まれると続きから動きます。',
  },
  'linq-pipeline': {
    image: linqPipeline,
    alt: 'レモンや洋ナシが混じった果物がベルトで2つの門を順に通り、りんごがかごに入る',
    caption: '門を通るごとに、選ぶなどの作業を順に進めます。LINQ は、こうした手順をつなげて書く仕組みです。',
  },
  'linq-groupby-join': {
    image: linqGroupbyJoin,
    alt: '机の上に、星の形の粒をのせた赤い皿と、葉の形の粒をのせた緑の皿が並ぶ。右には紫のリボンを掛けた箱が2つ重なり、上の箱には赤い星、下の箱には緑の葉の印と、同じ色の札が付いている',
    caption: '同じ形の粒を 1 枚の皿にまとめる作業と、皿の色と同じ印の箱を組にする作業があります。このページで学ぶ GroupBy と Join は、この 2 つにあたります。',
  },
  'dispose-and-using': {
    image: disposeAndUsing,
    alt: '小さなロボットが、ドアの横のフックに金色の鍵を戻している',
    caption: '借りた鍵は、使い終わったら元の場所へ返します。using は、返し忘れを防ぐ書き方です。',
  },
  'async-await': {
    image: asyncAwait,
    video: asyncAwaitVideo,
    alt: '湯気を立てるやかんと砂時計のとなりで、ロボットが野菜を切っている。動画ではお湯を沸かしながら切り続ける',
    caption: 'お湯が沸くのを待つ間も、ほかの作業は進められます。await は、こうした待ち方を書くための言葉です。',
  },
  'when-all-any': {
    image: whenAllAny,
    video: whenAllAnyVideo,
    alt: '3本の長い棚の左端に、紫の砂の入った砂時計が1つずつある。右端には紫のアーチの門と、ガラスのふたの付いた小さなランプが3つ。動画では3つの砂がそれぞれ違う量ずつ落ち、すべて落ちきると3つのランプがともる',
    caption: '3 つの砂時計は一緒に落ち始め、全部が落ちきってからランプがともります。これが WhenAll の待ち方です。WhenAny なら、最初の 1 つが落ちきったところで先へ進みます。',
  },
  'cancellation-token': {
    image: cancellationToken,
    alt: '楕円の木の線路に、赤とクリーム色の木の汽車がのっている。そばのロボットが、紫に光るランタンを下げた棒を持っている',
    caption: 'ロボットは汽車を手でつかんで止めるのではなく、合図の明かりを見せるだけです。止まるかどうかは、合図を見た汽車が決めます。CancellationToken は、この合図を処理に届けるものです。',
  },
  'threads-and-sync': {
    image: threadsAndSync,
    alt: '川にかかる狭い橋の真ん中に紫の門があり、両岸でロボットが1体ずつ待っている',
    caption: '狭い門は、1人ずつ順番に通ります。2人が同じものを書き換えるときも、順番を決めます。',
  },
  'shell-pipes': {
    image: shellPipes,
    alt: '木の机の上で、左のクリーム色の機械から透明な管が伸び、紫のしずくが真ん中の漏斗を通って右の木の箱へ流れていく。手前の小さなロボットが、しずくの進む先を指さしている',
    caption: '左の機械が最初のコマンド、管が | です。しずく(出力の行)は、途中のコマンドを通って、右の箱(画面)に届きます。',
  },
  'cli-streams': {
    image: cliStreams,
    alt: 'クリーム色の箱の側面に、金色の口が上下に2つある。上の口からは緑の液体がガラス瓶へ、下の口からは黄色い液体が手前の鉢へ、別々に流れ落ちている',
    caption: '箱がプログラム、2 つの口が 1 番と 2 番の出口です。受ける器を別々に替えられるので、結果はファイルへ、注意は画面へ、と分けられます。',
  },
  'data-sieve': {
    image: dataSieve,
    alt: '木の箱から色とりどりの玉がこぼれ、紫・赤・緑の枠の3枚のふるいを順に通っていく。いちばん下の白いお盆には、赤い星の形の粒だけがたまっている',
    caption: 'ふるいの 1 枚が、パイプでつないだコマンド 1 つにあたります。一度に全部をやろうとせず、段ごとに少しずつ絞ります。',
  },
  'ide-workbench': {
    image: ideWorkbench,
    alt: '木の机に大きな白いノートが置かれ、その上に木の棒が1本のっている。そばに立つ小さなロボットが、金の縁の虫めがねをノートに向けている',
    caption: 'ノートがエディターで書いているコード、虫めがねのロボットが言語サーバーです。書く人の隣で読み続け、気になる所を知らせます。',
  },
  'vim-modes': {
    image: vimModes,
    alt: 'クリーム色の丸い台が4つ並び、左から順に、回すつまみ、青い針、赤いペン先、内側が光る紫の窓枠がのっている',
    caption: '針は場所を選ぶノーマルモード、ペン先は文字を書く挿入モード、窓は命令を打つコマンドラインモードです。左のつまみを回すように、キーで切り替えます。',
  },
  'debug-stopwatch': {
    image: debugStopwatch,
    alt: '透明なふたの中で金色の歯車がかみ合う丸い機械がある。その隣で、小さなロボットが体ほどもある丸い時計を両手で抱え、足もとの近くに虫めがねが見える',
    caption: '歯車の見えるふたが「中を見る」道具、時計が「時間を測る」道具です。思い込みではなく、見えた値と測った数から原因を探します。',
  },
  'git-branches': {
    image: gitBranches,
    alt: 'おもちゃの線路が上下に2本並び、上には紫の貨車、下には赤い貨車が連なる。2本の線路は右で合流して、1本になっている',
    caption: '2 本の線路が 2 つの枝、貨車 1 両が 1 つのコミットです。右の合流点が merge で、その先は両方の変更が同じ道に載ります。',
  },
  'package-crate': {
    image: packageCrate,
    alt: '小さなロボットが、金の角飾りと紫のリボンの付いた大きな白い箱に両手を添えている。右には、同じ作りで留め金の付いた小さな箱がある',
    caption: '箱が包み(パッケージ)です。中身をそろえて封をしておけば、受け取る人は作り方を知らなくても使えます。',
  },
  'crypto-seal': {
    image: cryptoSeal,
    alt: '丸めた紙の筒に、金色の南京錠がかかっている。手前には、すりガラスの丸い板と、金の鍵をのせた白い円盤、紫の鍵をのせた紫の円盤が並ぶ',
    caption: '錠のかかった紙が暗号文、2 本の鍵が公開鍵と秘密鍵の組です。すりガラスの板は、中身が変わっていないかを確かめる印にあたります。',
  },
  'quality-gate': {
    image: qualityGate,
    alt: 'クリーム色の床に、緑・青・紫のアーチの門が左から小さい順に並ぶ。小さな木の積み木が緑と青の門のまわりに置かれ、内側の光る紫の門の下には白い丸い台がある',
    caption: '小さい門ほど、早く終わる確認です。書き方、警告、テストの順にくぐらせ、全部通った変更だけを先へ進めます。',
  },
  'agent-workbench': {
    image: agentWorkbench,
    alt: '小さなロボットが、赤・緑・青・紫の積み木をのせたお盆を差し出している。向かいの人は虫めがねで積み木をのぞき込み、もう片方の手を空の額縁に添えている',
    caption: 'お盆の積み木が、エージェントから返ってきた変更です。額縁に入れる(採用する)のは、1 つずつ自分の目で確かめた後です。',
  },
  'review-bridge': {
    image: reviewBridge,
    alt: '2つの机の間に紫と白の橋がかかっている。橋の真ん中で、巻いた紙を持った2体の小さなロボットが向かい合い、ほほ笑んでいる',
    caption: '橋の両側から来たのが、書いた人と読む人です。渡すのは相手を責める言葉ではなく、「なぜ」の説明と、確かめたい質問です。',
  },
  'binary-search': {
    image: binarySearch,
    alt: '本が並ぶ木の棚。右半分はうすい紫のすりガラスの向こうでかすみ、小さなロボットが左半分の端の紫に光る本に触れている',
    caption: '真ん中の1冊を確かめると、並び順から、ないほうの半分が分かります。残った半分だけを、同じように調べていきます。',
  },
  'hash-table': {
    image: hashTable,
    alt: '色分けされた棚の前で、小さなロボットが丸い札を紫の区画に入れていて、札のまわりが光っている。右どなりの紫の区画にも丸い札が1枚ある',
    caption: '札を手がかりに、入れる棚を決めます。探すときも同じ決め方で棚を選び、そこから調べます。',
  },
  'graph-routes': {
    image: graphRoutes,
    video: graphRoutesVideo,
    alt: '海に5つの島がある。左の島、中央に並ぶ2つの島、そばに船が停まる右の島は、途切れずに続く紫の道でつながり、中央の2つの島へは途中から短い道が分かれている。その下の海では、点線の航路が左の島と右の島を結ぶ。右上に離れた1つの島には、どの線も届いていない。動画では光の粒が紫の道を左の島から右の島まで進む',
    caption: '港と航路のつながりをたどる別の例です。線がつながっていない島へは、どうたどっても着けません。',
  },
  'process-and-threads': {
    image: processAndThreads,
    alt: '紫の作業台に赤いお盆が置かれ、小さなロボットが青緑のお盆を手にしている。台の右には光る砂時計、左の床には色違いのお盆が重ねてある',
    caption: '作業台が1つなら、お盆を入れ替えながら仕事を進めます。CPU も同じように、短い時間で交代していくつもの仕事を回します。',
  },
  'memory-pages': {
    image: memoryPages,
    alt: '木の机に4つの枠が並び、3つには桃色・青・緑の紙が入り、右端の1つは空いている。左の引き出しの上には紙が重ねてあり、小さなロボットが紫に光る紙を持っている',
    caption: '机の枠の数には限りがあるので、要る紙を持ってきて入れます。主記憶も、限られた場所に要る分を置いて使います。',
  },
  'network-ports': {
    image: networkPorts,
    alt: '建物の壁に、丸い黄色の窓、紫に光るアーチ形の窓、四角い青緑の窓が並ぶ。紫の封がついた3つの小包が、紫の窓へ向かって飛んでいる',
    caption: '同じ建物でも、荷物を渡す窓口は分かれています。通信でも、相手の機械の中のどの窓口へ渡すかを、ポートという番号で決めます。',
  },
  'http-roundtrip': {
    image: httpRoundtrip,
    alt: 'カフェのカウンターで、薄紫の服の人と紫のエプロンのロボットが、クリーム色の封筒を両側から持っている。ロボットはもう片方の手に、飲み物のカップと札をのせた紫のお盆を持っている',
    caption: '封筒で用件を伝えると、お盆にのせた品が返ってきます。ブラウザと店のやり取りも、行きと帰りを1組にして考えます。',
  },
  'database-join': {
    image: databaseJoin,
    alt: '左のお盆に緑・橙・薄紫の茶の壺が3つ、右のお盆に札のついた湯のみが6つ並ぶ。薄紫の壺から、紫のリボンが何本も湯のみへ伸びている',
    caption: '1つの壺から何本もリボンが伸びるように、1種類の茶葉に何件もの記録が組になります。組が1つできるたびに、結果は1行増えます。',
  },
  'database-index': {
    image: databaseIndex,
    alt: '小さなロボットが、紫の仕切りがそろって並ぶ木の引き出しを開けている。左の床には、白いカードが乱雑に積まれている',
    caption: '散らばったカードを1枚ずつ見る代わりに、仕切りで整理して備えます。探しやすくなりますが、整理を保つ手間もかかります。',
  },
  'double-buffer': {
    image: doubleBuffer,
    video: doubleBufferVideo,
    alt: '丸い木の回転台に2枚のキャンバスが立っている。左には朝焼けの山の絵が完成し、右では小さなロボットが紫の絵の具で塗っている。動画ではロボットが筆を動かして右を塗り進め、左の絵は変わらない',
    caption: '左の絵は見せたままにして、右に次の絵を描きます。描き終えてから入れ替えれば、描きかけは見えません。',
  },
  'object-pool': {
    image: objectPool,
    alt: '5つの丸い受け皿がある棚に、透き通ったシャボン玉が4つと、紫に光る小さな玉が1つのっている。そばの小さなロボットは、紫の棒の先についた玉を持っている',
    caption: '玉を前もって棚に用意しておき、借りて使います。使い終わって返した玉はまた貸せるので、作っては捨てずに済みます。',
  },
  'spatial-partition': {
    image: spatialPartition,
    alt: '上から見た公園。道で9つの区画に分かれた芝生にハトがいる。紫の服の子どもが立つ中央の区画は薄紫に光り、中にハトが4羽いる。ほかの区画は緑のまま',
    caption: '公園を区画に分けておけば、子どもの近くの区画にいるハトだけを調べられます。境目の近くでは、隣の区画も調べます。',
  },
};
