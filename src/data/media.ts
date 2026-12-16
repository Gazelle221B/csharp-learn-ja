/**
 * ページの導入に置く、絵と短いアニメの一覧です。表示は MediaFigure.astro が受け持ちます。
 * 画像と動画は import するので、公開先の base（/csharp-learn-ja）とファイル名のハッシュは
 * ビルドが付けます。URL を手で書かないでください。
 * alt は「何が描かれているか」、caption は「それが学ぶことの何にあたるか」を書きます。
 * どちらも、そのページまでに学んだ言葉と日常の言葉だけで書きます（docs/STYLE.md）。
 */
import type { ImageMetadata } from 'astro';
import asyncAwaitVideo from '../assets/media/async-await.mp4';
import asyncAwait from '../assets/media/async-await.webp';
import classesAndObjects from '../assets/media/classes-and-objects.webp';
import disposeAndUsing from '../assets/media/dispose-and-using.webp';
import eventsVideo from '../assets/media/events.mp4';
import events from '../assets/media/events.webp';
import exceptions from '../assets/media/exceptions.webp';
import interfaces from '../assets/media/interfaces.webp';
import linqPipeline from '../assets/media/linq-pipeline.webp';
import loops from '../assets/media/loops.webp';
import nullable from '../assets/media/nullable.webp';
import threadsAndSync from '../assets/media/threads-and-sync.webp';
import valueAndReferenceVideo from '../assets/media/value-and-reference.mp4';
import valueAndReference from '../assets/media/value-and-reference.webp';
import variablesAndTypes from '../assets/media/variables-and-types.webp';

export type MediaId =
  | 'variables-and-types'
  | 'loops'
  | 'exceptions'
  | 'value-and-reference'
  | 'nullable'
  | 'classes-and-objects'
  | 'interfaces'
  | 'events'
  | 'linq-pipeline'
  | 'dispose-and-using'
  | 'async-await'
  | 'threads-and-sync';

export interface MediaItem {
  /** 静止画。動画があるときは、再生前に見せる絵にもなります。 */
  image: ImageMetadata;
  /** 音声のない短いアニメ（mp4）の URL。 */
  video?: string;
  alt: string;
  caption: string;
}

export const mediaItems: Record<MediaId, MediaItem> = {
  'variables-and-types': {
    image: variablesAndTypes,
    alt: '丸い穴に赤い球、四角い枠に青い立方体とびんが収まる木の棚。形の合わない紫の立体は外に置かれている',
    caption: '型は、入れられる形が決まった棚のようなものです。形の合わないものは入りません。',
  },
  loops: {
    image: loops,
    alt: '輪の形をした台の上でりんごを回しているロボットと、りんごがたまったかご',
    caption: '輪を回るように、同じ作業を何度もくり返すのがループです。',
  },
  exceptions: {
    image: exceptions,
    alt: '線路の上の大きな岩と、岩をよけて駅へ向かう紫色の回り道。手前に汽車がある',
    caption: '岩があっても、回り道を用意しておけば先へ進めます。例外も、受け止め方を用意しておきます。',
  },
  'value-and-reference': {
    image: valueAndReference,
    video: valueAndReferenceVideo,
    alt: '左は石が1つずつ入った2つの箱、右は1つの石に結んだリボンを両手で持つ絵。動画では左は片方の石だけ色が変わり、右は2人の持つ1つの石の色が変わる',
    caption: '左は中身を写した別々の2つで、片方を変えても他方はそのままです。右は1つを2か所から使うので、変化はどちらにも見えます。',
  },
  nullable: {
    image: nullable,
    alt: '青い石が入った箱と、何も入っていない箱。空の箱には虫めがねが立てかけてある',
    caption: '右の空の箱が「何もない」状態、つまり null です。使う前に、中があるかを確かめます。',
  },
  'classes-and-objects': {
    image: classesAndObjects,
    alt: '1枚の家の設計図と、そのとなりに並ぶ屋根の色が違う3軒の小さな家',
    caption: '設計図がクラス、そこから建てた家がインスタンスです。1枚の設計図から何軒でも建てられます。',
  },
  interfaces: {
    image: interfaces,
    alt: '紫と白の持ち手の先に、紫に光る角ばった差込口がある。となりには付け替え用のライト、小さな扇風機、泡立て器が並び、どれも付け根が同じように紫に光る角ばった形をしている',
    caption: '付け根の形が同じなので、ライトも扇風機も泡立て器も、同じ持ち手に付け替えて使えます。インターフェースは、この形の約束です。',
  },
  events: {
    image: events,
    video: eventsVideo,
    alt: '光の輪を広げる紫の塔と、その両側にある2軒の家。動画では光の輪が届くと家の明かりがつく',
    caption: '塔が合図を出すと、待っていた家がそれぞれ動きます。イベントは、この「お知らせ」の仕組みです。',
  },
  'linq-pipeline': {
    image: linqPipeline,
    alt: 'レモンや洋ナシが混じった果物がベルトで2つの門を順に通り、りんごがかごに入る',
    caption: '門を通るごとに、選ぶなどの作業を順に進めます。LINQ は、こうした手順をつなげて書く仕組みです。',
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
  'threads-and-sync': {
    image: threadsAndSync,
    alt: '川にかかる狭い橋の真ん中に紫の門があり、両岸でロボットが1体ずつ待っている',
    caption: '狭い門は、1人ずつ順番に通ります。2人が同じものを書き換えるときも、順番を決めます。',
  },
};
