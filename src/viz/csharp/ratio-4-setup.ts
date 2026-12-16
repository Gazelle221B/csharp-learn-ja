import type { ConceptDiagram } from '../reference/concept-diagram';

export const setupDiagrams = {
  sdkTools: {
    summary: '自分で書く場合は SDK のコンパイラでコードを訳す段階があり、作成済みのものを受け取った場合はランタイムで動かす段階から始められます。',
    rows: [
      [{ id: 'choice', label: 'パソコンでやりたいこと' }],
      [{ id: 'make', label: '自分で書いて動かす', detail: 'このページの準備', tone: 'reference' }, { id: 'receive', label: 'できあがったものを動かす' }],
      [{ id: 'sdk', label: '.NET SDK を入れる', detail: 'コンパイラとランタイム' }, { id: 'runtime', label: '実行に必要な道具を入れる', detail: '.NET ランタイム' }],
      [{ id: 'translate', label: '書いたコードを訳す', detail: 'コンパイラ → 実行用の形', tone: 'value' }, { id: 'existing', label: 'すでに訳されている', detail: '実行用の形で受け取る', tone: 'value' }],
      [{ id: 'run', label: 'ランタイムで動かす', tone: 'success' }],
    ],
    edges: [['choice', 'make'], ['choice', 'receive'], ['make', 'sdk'], ['receive', 'runtime'], ['sdk', 'translate'], ['runtime', 'existing'], ['translate', 'run'], ['existing', 'run']],
  },
  installation: {
    summary: 'Windows・macOS・Linux で道具の入れ方は分かれますが、どの道も同じ dotnet コマンドで確認できます。',
    rows: [
      [{ id: 'os', label: '使っている OS で道を選ぶ' }],
      [{ id: 'win', label: 'Windows', detail: 'winget またはインストーラー' }, { id: 'mac', label: 'macOS', detail: 'Homebrew または .pkg' }, { id: 'linux', label: 'Linux', detail: '種類ごとの手順またはスクリプト' }],
      [{ id: 'tools', label: 'パソコンに SDK が入る', detail: 'dotnet を使えるようにする' }],
      [{ id: 'open', label: '新しくターミナルを開く' }],
      [{ id: 'check', label: 'どの OS でも同じ確認', detail: 'dotnet --version', code: true, tone: 'success' }],
    ],
    edges: [['os', 'win'], ['os', 'mac'], ['os', 'linux'], ['win', 'tools'], ['mac', 'tools'], ['linux', 'tools'], ['tools', 'open'], ['open', 'check']],
  },
  linuxFolders: {
    summary: 'Linux の手順ファイルが SDK をホームの .dotnet に入れたあと、その場所を設定して dotnet を探せるようにします。',
    rows: [
      [{ id: 'download', label: '今の作業場所に取得', detail: 'dotnet-install.sh', code: true }],
      [{ id: 'allow', label: '取得したファイルを実行できるようにする', detail: 'chmod +x', code: true }],
      [{ id: 'install', label: '手順を実行', detail: '--channel 10.0', code: true }],
      [{ id: 'folder', label: 'ホームにできる SDK の場所', detail: '.dotnet', code: true, tone: 'value' }],
      [{ id: 'root', label: 'DOTNET_ROOT に指定', detail: 'SDK の場所を指す' }, { id: 'path', label: 'PATH に追加', detail: 'コマンドを探す場所に加える', tone: 'reference' }],
    ],
    edges: [['download', 'allow'], ['allow', 'install'], ['install', 'folder'], ['folder', 'root'], ['folder', 'path']],
  },
  installedVersions: {
    summary: 'dotnet --version が 10.0.xxx を示せばその場で確認でき、新しい版を示すときは dotnet --list-sdks で 10.0. の行を探します。',
    rows: [
      [{ id: 'version', label: '新しいターミナルで確認', detail: 'dotnet --version', code: true }],
      [{ id: 'ten', label: '10.0.xxx が表示', tone: 'value' }, { id: 'newer', label: '新しい版が表示', tone: 'value' }],
      [{ id: 'ok', label: '.NET 10 SDK を確認', tone: 'success' }, { id: 'list', label: '入っている版をすべて見る', detail: 'dotnet --list-sdks', code: true }],
      [{ id: 'find', label: '一覧で 10.0. から始まる行を探す' }],
    ],
    edges: [['version', 'ten'], ['version', 'newer'], ['ten', 'ok'], ['newer', 'list'], ['list', 'find']],
  },
  terminalLookup: {
    summary: 'インストール前から開いていたターミナルで dotnet が見つからなければ、開き直して探し直し、それでも見つからない場合に検索先を確認します。',
    rows: [
      [{ id: 'old', label: '入れる前から開いていた画面', detail: '古い検索先のままの場合' }],
      [{ id: 'missing', label: 'dotnet が見つからない', detail: 'command not found', code: true, tone: 'warning' }],
      [{ id: 'reopen', label: '画面を閉じて開き直す' }],
      [{ id: 'found', label: '見つかった', detail: 'バージョンを表示', tone: 'success' }, { id: 'retry', label: 'まだ見つからない', detail: 'PATH に dotnet の場所があるか確認', tone: 'warning' }],
    ],
    edges: [['old', 'missing'], ['missing', 'reopen'], ['reopen', 'found'], ['reopen', 'retry']],
  },
  completion: {
    summary: '入力補完では書きかけの Con が候補を出す手がかりになり、選んだ Console がエディターに入ります。',
    rows: [
      [{ id: 'prefix', label: '書きかけ', detail: 'Con', code: true, tone: 'value' }],
      [{ id: 'suggest', label: 'エディターが候補を出す', detail: 'Console', code: true }],
      [{ id: 'choose', label: '候補を選ぶ' }],
      [{ id: 'insert', label: 'エディターに入る文字', detail: 'Console', code: true, tone: 'success' }],
    ],
    edges: [['prefix', 'suggest'], ['suggest', 'choose'], ['choose', 'insert']],
  },
  projectLocation: {
    summary: '作業場所の中に Hello ができ、cd Hello でそこで実行すると、同じフォルダーの Program.cs と Hello.csproj が使われます。',
    rows: [
      [{ id: 'work', label: 'ターミナルの現在地', detail: '最初の作業用フォルダー' }],
      [{ id: 'create', label: '現在地の中に Hello を作る', detail: 'dotnet new console -o Hello', code: true }],
      [{ id: 'code', label: 'Hello のコード', detail: 'Program.cs', code: true }, { id: 'settings', label: 'Hello の設定', detail: 'Hello.csproj', code: true }],
      [{ id: 'enter', label: '2 つのファイルがある場所へ移る', detail: 'cd Hello', code: true, tone: 'reference' }],
      [{ id: 'run', label: 'Hello でビルドして実行', detail: 'dotnet run', code: true }],
      [{ id: 'output', label: 'ターミナルに出る文字', detail: 'Hello, World!', code: true, tone: 'success' }],
    ],
    edges: [['work', 'create'], ['create', 'code'], ['create', 'settings'], ['code', 'enter'], ['settings', 'enter'], ['enter', 'run'], ['run', 'output']],
  },
  chooseFolder: {
    summary: 'プロジェクトの見本は Hello フォルダー、1 ファイルの見本は別の Try フォルダーで試します。実行するコマンドも分かれます。',
    rows: [
      [{ id: 'task', label: 'どちらを試す？' }],
      [{ id: 'project', label: 'アプリの続き', detail: 'Hello フォルダー' }, { id: 'trial', label: '1 ファイルの例', detail: '別の Try フォルダー' }],
      [{ id: 'main', label: 'Program.cs', detail: 'Hello.csproj と同じ場所' }, { id: 'file', label: 'app.cs', detail: 'この 1 つだけ' }],
      [{ id: 'project-run', label: 'dotnet run', tone: 'success' }, { id: 'file-run', label: 'dotnet run app.cs', tone: 'success' }],
    ],
    edges: [['task', 'project'], ['task', 'trial'], ['project', 'main'], ['trial', 'file'], ['main', 'project-run'], ['file', 'file-run']],
  },
  singleFile: {
    summary: 'ブラウザで実行しても手元の app.cs を実行しても、「環境構築、完了です」「最初のファイルが動きました」の順で表示されます。',
    rows: [
      [{ id: 'same', label: '例に書いてある C# のコード' }],
      [{ id: 'browser', label: 'ブラウザの例を使う' }, { id: 'local', label: '手元のフォルダーに保存', detail: 'app.cs', code: true }],
      [{ id: 'button', label: '「実行」ボタンを押す' }, { id: 'command', label: 'ファイルの場所で指示する', detail: 'dotnet run app.cs', code: true }],
      [{ id: 'first', label: '最初に表示', detail: '環境構築、完了です', tone: 'success' }],
      [{ id: 'second', label: '次の行に表示', detail: '最初のファイルが動きました', tone: 'success' }],
    ],
    edges: [['same', 'browser'], ['same', 'local'], ['browser', 'button'], ['local', 'command'], ['button', 'first'], ['command', 'first'], ['first', 'second']],
  },
  chooseEditor: {
    summary: '使う OS と、入れた後の準備で選びます。どれを選んでも、書く C# のコードと動かした結果は同じです。',
    rows: [
      [{ id: 'start', label: 'どのエディターにする？' }],
      [{ id: 'code', label: 'Visual Studio Code', detail: '無料。迷ったらこれ', tone: 'value' }, { id: 'studio', label: 'Visual Studio', detail: '無料版あり。機能が最初からそろう' }],
      [{ id: 'codeOs', label: '使える OS', detail: 'Windows・macOS・Linux' }, { id: 'studioOs', label: '使える OS', detail: 'Windows だけ' }],
      [{ id: 'codeAdd', label: '入れた後の準備', detail: 'C# Dev Kit を追加する' }, { id: 'studioAdd', label: '入れるときの準備', detail: '目的に合う機能の組を選ぶ' }],
      [{ id: 'same', label: '同じ C# のコードが動く', tone: 'success' }],
    ],
    edges: [['start', 'code'], ['start', 'studio'], ['code', 'codeOs'], ['studio', 'studioOs'], ['codeOs', 'codeAdd'], ['studioOs', 'studioAdd'], ['codeAdd', 'same'], ['studioAdd', 'same']],
  },
  saveThenRun: {
    summary: 'dotnet run は、保存してあるファイルを読みます。保存を忘れると、画面で書き換えた文字ではなく、前に保存した文字が出ます。',
    rows: [
      [{ id: 'edit', label: 'エディターで書き換える', detail: 'Hello, World! → こんにちは' }],
      [{ id: 'saved', label: '保存した', detail: 'ファイルの中も「こんにちは」', tone: 'value' }, { id: 'unsaved', label: '保存を忘れた', detail: 'ファイルの中は Hello, World! のまま', tone: 'warning' }],
      [{ id: 'run1', label: 'ターミナルで動かす', detail: 'dotnet run', code: true }, { id: 'run2', label: 'ターミナルで動かす', detail: 'dotnet run', code: true }],
      [{ id: 'new', label: '新しい文字が出る', detail: 'こんにちは', tone: 'success' }, { id: 'old', label: '前の文字が出る', detail: 'Hello, World!', tone: 'warning' }],
    ],
    edges: [['edit', 'saved'], ['edit', 'unsaved'], ['saved', 'run1'], ['unsaved', 'run2'], ['run1', 'new'], ['run2', 'old']],
  },
  commandRoles: {
    summary: 'この回のコマンドは、確かめる・作る・移る・動かすの 4 つの役目に分かれます。1 ファイルなら、作る・移るを飛ばして動かせます。',
    rows: [
      [{ id: 'check', label: '確かめる（入れた後に 1 回）', detail: 'dotnet --version', code: true }],
      [{ id: 'project', label: 'アプリを作るとき' }, { id: 'file', label: '1 ファイルを試すとき' }],
      [{ id: 'new', label: '作る', detail: 'dotnet new console -o Hello', code: true }, { id: 'save', label: '保存する', detail: 'app.cs', code: true }],
      [{ id: 'cd', label: '移る', detail: 'cd Hello', code: true }, { id: 'same', label: 'app.cs のある場所で' }],
      [{ id: 'run', label: '動かす', detail: 'dotnet run', code: true, tone: 'success' }, { id: 'runFile', label: '動かす', detail: 'dotnet run app.cs', code: true, tone: 'success' }],
    ],
    edges: [['check', 'project'], ['check', 'file'], ['project', 'new'], ['file', 'save'], ['new', 'cd'], ['save', 'same'], ['cd', 'run'], ['same', 'runFile']],
  },
} satisfies Record<string, ConceptDiagram>;
