# ことばのノート — 中国語学習教材

『漢語会話301句』『説漢語 上巻』の予習・復習を、教材JSONとCodexで継続管理するローカル開発とGitHub Pagesの静的公開に対応するWebアプリです。iPhone縦画面を優先し、本文・会話・文法・単語・置き換え・広げる・練習・復習クイズを課ごとに閲覧できます。

公開先は [学習アプリのトップ](https://grifis.github.io/chinese-study/) です。iPhoneではSafariで開き、共有メニューから「ホーム画面に追加」できます。

## 公開済みの教材

| 教材 | 学習ページ | 原本照合表 |
| --- | --- | --- |
| 説漢語 上巻 第1課 | [我喜欢这个职业](https://grifis.github.io/chinese-study/lessons/shuo-hanyu-upper-lesson-1/) | [p.2–10](content/lessons/shuo-hanyu-upper-lesson-1/source/inventory.md) |
| 説漢語 上巻 第2課 | [我工作很忙](https://grifis.github.io/chinese-study/lessons/shuo-hanyu-upper-lesson-2/) | [p.11–21](content/lessons/shuo-hanyu-upper-lesson-2/source/inventory.md) |
| 説漢語 上巻 第3課 | [她比我还忙](https://grifis.github.io/chinese-study/lessons/shuo-hanyu-upper-lesson-3/) | [p.22–31](content/lessons/shuo-hanyu-upper-lesson-3/source/inventory.md) |
| 説漢語 上巻 第4課 | [我教你滑冰](https://grifis.github.io/chinese-study/lessons/shuo-hanyu-upper-lesson-4/) | [p.33–42](content/lessons/shuo-hanyu-upper-lesson-4/source/inventory.md) |
| 説漢語 上巻 第5課 | [我跟你一起锻炼](https://grifis.github.io/chinese-study/lessons/shuo-hanyu-upper-lesson-5/) | [p.43–51](content/lessons/shuo-hanyu-upper-lesson-5/source/inventory.md) |
| 説漢語 上巻 第6課 | [等车](https://grifis.github.io/chinese-study/lessons/shuo-hanyu-upper-lesson-6/) | [p.53–61](content/lessons/shuo-hanyu-upper-lesson-6/source/inventory.md) |
| 説漢語 上巻 第7課 | [好漂亮的自行车](https://grifis.github.io/chinese-study/lessons/shuo-hanyu-upper-lesson-7/) | [p.62–71](content/lessons/shuo-hanyu-upper-lesson-7/source/inventory.md) |
| 説漢語 上巻 第8課 | [我想她更喜欢跳舞](https://grifis.github.io/chinese-study/lessons/shuo-hanyu-upper-lesson-8/) | [p.73–83](content/lessons/shuo-hanyu-upper-lesson-8/source/inventory.md) |
| 漢語会話301句 第26課 | [第26課](https://grifis.github.io/chinese-study/lessons/lesson-26/) | [p.52–60](content/lessons/lesson-26/source/inventory.md) |

『説漢語 上巻』第1〜8課は出版社の公式音声付きです。公開時の確認結果は [検証記録](docs/validation.md) にあります。

## 起動

Node.js 22.12以降（24推奨）、pnpm 11系を利用してください。

```sh
cd chinese-study
pnpm install
pnpm dev
```

PCでは `http://localhost:5173`。iPhoneをPCと同じWi-Fiに接続し、Safariで `http://<PCのLAN内IP>:5173` を開きます。devはLANからアクセスできるよう `--host 0.0.0.0` を指定済みです。必要に応じてPCのファイアウォールでローカル開発ポートを許可してください。

```sh
pnpm validate  # 全教材のZod・件数・候補数・練習群チェック
pnpm check     # Svelte / TypeScript
pnpm test      # 必須フィールド・欠落検出・全項目SSR表示
pnpm build     # 本番ビルドの整合性（公開しません）
```

DB・認証・外部APIは使用しません。GitHub Pagesで静的HTMLとして公開できます。フォントも外部配信に依存しません。GitHub Pagesの公開手順は下記を参照してください。

## 使い方

一覧から課を選び、学習項目を開きます。拼音・日本語訳は最初は非表示です。各行のすぐ下の「拼音・日本語訳を表示」をタップすると、その行の拼音と訳だけが開き、もう一度タップすると閉じます。他の行は開閉しません。詳しい説明・模範解答はタップで開閉できます。復習クイズは選択すると正誤と得点を表示し、リセットできます。

この行ごとの操作は全学習画面に共通です。問題文、解答例、単語分解、語群、見本、文法例文、復習クイズの解答も対象です。日本語の操作案内・問題の指示・文法解説は常に読めます。

SSRを利用しており、JavaScriptを無効にしても基本教材・解答・解説を読めます。拼音・日本語訳と解説の開閉はHTMLのdetailsです。クイズの自動採点にはJSが必要ですが、正解解説はJSなしでも開けます。学習記録と自動バックアップにはJSが必要です。

### 学習記録と復習

ホームから最後に開いた学習項目へ進めます。訳や解答を開く、単語を追加する、クイズに答えると、その小問まで再開位置に記録します。クイズは初答を採点し、訂正や先に解説を確認した回答を区別します。「並べ替えて解き直す」はその課の回答をクリアします。復習の予定は残ります。

単語の「今日の復習に追加」でリストに登録できます。ホームの復習は1回に最大5件。日本語から中国語を言って自己評価します。「もう一度」や初回の誤答は翌日、自力で言えたら3、7、14、30日後へと間隔が広がります。日付は端末の現地時間です。

### 端末内の自動バックアップ

- 記録先は同じブラウザの localStorage です。変更のつど本体と直近3世代の控えを更新します。OPFSの書き込み対応環境では曜日別のJSONにも保存します（最大7ファイル、同じ曜日の次回更新で上書き）。初期化時に本体も控えも読めなければ利用可能な日別ファイルから復元します。日別ファイルの書き込みは非同期で、即時終了時には間に合わない場合があります。
- 右上「学習記録」から以前の状態に戻せます。JSONは平文で、課・項目ID、最後の位置、学習日、クイズの回答と回数、復習予定、再生速度を含みます。外部への自動送信はありません。端末の紛失、サイトデータの削除、容量不足による消去には対応できません。Safariとホーム画面版の保存先は別になる場合があります。
- 機種変更前に「JSONを書き出す」で「ファイル」などに保存し、新しい端末の「ファイルから復元」で日時と件数を確認して置き換えます。マージはしません。別端末に移す前に現端末のバックアップを残してください。
- 課ID・区分・項目IDで記録を識別します。教材更新で既存IDを別の問題に再利用しないでください。クイズ選択肢は元の配列の添字で記録するので、データの順序を変える場合はIDと記録の移行を検討してください。

## 第26課の移行

提供HTMLと教科書写真5枚（p.52–60）を `content/lessons/lesson-26/source/` に保存しました。8基本文、19発話、23単語、3置換セットと全12候補・12完成文、2広げる、教科書文法6項目＋HTML補足7項目、全練習23表示単位、AIクイズ10問を収録しています。小东西の注釈も保持しています。

画像を照合し、HTMLの「忘了微信」を「发了微信」に修正し、練習の「車が売れない」を原本の「腕時計が壊れた」に修正しました。HTML未収録だった練習1・5・6・7も追加しています。詳しい掲載数・数え方は `source/inventory.md`、修正履歴は `review.json`、画面では課メニュー末尾の照合記録にあります。

**残る確認事項**：拼音・日本語訳・AI模範解答全体の専門家校閲は未実施です。原本の音声は未提供で、聞き取り練習は原文・再話例の閲覧になります。校閲待ち・音声未収録は画面とlesson.issuesに明示しています。AI解答は出版社の公式解答ではありません。

## 新しい課を追加する

1. [AGENTS.md](AGENTS.md) と下記3文書を読みます。
2. 会話と作業環境の両方で添付を確認し、ページ番号で重複と欠落を照合します。原資料を課の `source/` にローカル保存し、`source/inventory.md` で原本の全項目・候補・小問を独立して数えます。
3. 『説漢語 上巻』なら [第4課](content/lessons/shuo-hanyu-upper-lesson-4/lesson.json)、『漢語会話301句』なら [第26課](content/lessons/lesson-26/lesson.json) を実例に、`lesson.json`、`review.json`、`quiz.json` を作ります。課ディレクトリはそれぞれ `content/lessons/shuo-hanyu-upper-lesson-N/`、`content/lessons/lesson-N/` です。クイズを作らない場合は `quiz.json` を `[]` にします。
4. 原文・全例文・全候補・全設問を保持し、拼音・訳・解説・解答例を追加します。AIの例文・解答は補足として区別します。不明な原文はnullのneeds-reviewとして記録します。
5. 型・データ・テスト・Pages用の静的出力を検証し、iPhone相当の縦幅で画面と原資料を照合します。JSONは自動検出されるためルートや一覧の手動更新は不要です。公開する場合は、Actionsの成功後にトップと新しい課の公開URLを確認します。

具体的な作業順序は [lesson-workflow.md](docs/lesson-workflow.md)、データ規則は [content-rules.md](docs/content-rules.md)、完了確認は [quality-checklist.md](docs/quality-checklist.md) を参照してください。期待件数だけを変更して欠落検査を回避しないでください。

## 構成と検証

- `src/lib/schemas/`：Zodの厳格スキーマ。未知のフィールド、必須欠落、重複ID、候補数不整合、不明原文の推測入力を拒否。
- `src/lib/lessons/`：全JSONを読み込み、照合表と検証して一覧化。エラーのある課は黙って除外せず失敗させます。
- `src/lib/components/`：教材表示、出典表示、詳細開閉、クイズ。
- `src/routes/`：一覧、課メニュー、学習項目。URLによる表示切り替え。
- `content/lessons/`：教材、原本照合表、AIクイズ、原資料。
- `tests/`：データ異常注入による欠落検出、全課の全項目・候補・完成文・解答・クイズのSSR出力確認。

原文の要確認は `status: needs-review` で本文・拼音・訳をnullにし、対応するissueを必須にします。拼音・訳の校閲待ちは `annotationStatus` で別管理。件数検証は転記の正しさを保証しないため、目視照合も必要です。

ホーム画面用のmanifestとSVGアイコンがあります。Service Workerは導入していません。現時点ではオフライン閲覧を保証しません。

## ホーム画面から使うときの更新

ホーム画面から起動した場合も、起動時・アプリに戻ったとき・通信が戻ったときに最新版を確認します。表示中は1分ごとにも確認し、短時間の復帰イベントの重複は15秒間まとめます。各画面末尾の「更新を確認」でも手動確認できます。

新しい版があれば「新しい教材・更新があります」と「更新する」ボタンを表示します。ボタンを押すまでは再読み込みせず、開いた訳・解答やクイズの回答を保ちます。押すと同じ課・項目を最新版で開き直します。再読み込み後は開閉状態がリセットされ、保存済みの回答が戻ります。通信失敗時は教材をそのまま読め、手動確認時に再試行の案内を出します。

SvelteKitがビルドごとに生成する `_app/version.json` と読み込み済みの版を比較します。確認は同じサイトへのキャッシュを使わない取得、更新はキャッシュ回避のクエリ付きの通常のページ読み込みです。外部API・サービスワーカー・教材のオフラインキャッシュは追加していません。開発サーバーでは通知を無効にしているため、動作確認には `pnpm build` と `pnpm preview` を使います。JavaScript無効時は更新通知なしで通常の教材を閲覧できます。

この機能の導入前から開いているアプリは、初回だけ再読み込みが必要です。「更新を確認」が表示されれば導入済みで、以後の更新は通知から読み込めます。

iPhone相当の画面幅で行ごとの開閉と更新通知をブラウザ検証しています。iPhone Safari実機での確認は未実施です。


## GitHub PagesでiPhoneから確認する

アプリの全ページをビルド時に静的HTMLへ出力します。GitHub Pages上にサーバーやDBは不要です。教材の追加・更新後にmainへpushすると、検証とビルドが通った版をGitHub Actionsが公開します。

既存の公開先は `grifis/chinese-study` の `main` です。教材を更新する際はこの公開先を使います。以下のPages設定手順は別のリポジトリで初めて公開する場合のものです。

1. GitHubで公開先のリポジトリを作成します。無料プランのPagesでは公開リポジトリを利用します。PagesのURLから教材は誰でも閲覧できます。
2. **Settings → Pages → Build and deployment → Source** を **GitHub Actions** にします。
3. このリポジトリのコードをmainへpushします。`.github/workflows/pages.yml` が検証・静的ビルド・公開を実行します。
4. Actionsの「Publish study app to GitHub Pages」が成功したら、表示されたPages URLをiPhone Safariで開きます。

リポジトリ名が `chinese-study` ならURLは `https://<ユーザー名>.github.io/chinese-study/`。`<ユーザー名>.github.io` リポジトリの場合はルートURLに対応します。Actionsがリポジトリ名に応じたBASE_PATHを自動設定するため、リンクやCSSが別パスへ飛びません。

手元でPages用の出力を検証する場合：

```sh
BASE_PATH=/chinese-study pnpm build
BASE_PATH=/chinese-study pnpm test:static
```

通常のローカル開発は `pnpm dev`、ルートの静的出力は `pnpm build` のままです。公開するのはbuild/のHTML・CSS・JavaScript・教材データです。教科書写真・元HTMLは.gitignoreで除外され、ローカルsource/に保持します。GitHubにアップロードする際にこれらを強制追加しないでください。原資料が必要な教材編集はローカルで行います。

`pnpm test:static` は全課のHTML、全項目・クイズ、BASE_PATH配下のリンクとassets、JS不要の表示コントロール、原本画像が出力に含まれないことを検証します。


## 説漢語 上巻 第1課

公開URL： https://grifis.github.io/chinese-study/lessons/shuo-hanyu-upper-lesson-1/

提供写真p.2–10をもとに、本文16発話、原本の単語24語、注釈4項目（表示区画6・例文16文）、練習7大問44項目、書き換え見本3組6文、指定語群2組、AI復習クイズ5問を収録しています。練習2(1)の2組の会話と、練習5の11空欄も省略していません。模範解答はAIの作成例で、出版社の公式解答ではありません。

課メニューから本文へ移動し、公式音声プレーヤーで、出版社の日本語注釈本・上巻・第1課の公開試聴音声を直接再生できます。大きな再生ボタン、再生速度、繰り返し、10秒戻し・送り、再読み込みに対応。読み込みが長い場合や失敗時は状態を表示し、「音声だけを別画面で開く」から直接再生することもできます。音声をアプリのリポジトリへ保存・再配布せず、外部API・DB・アプリの認証も追加していません。音声の接続に失敗した場合は、表示する出版社の公式試聴ページから確認できます。

原本照合表と音声の根拠は `content/lessons/shuo-hanyu-upper-lesson-1/source/inventory.md` にあります。表紙・奥付は未提供のため版・刷の厳密照合、音声全編の聞き起こし照合、補足の専門家校閲は未実施です。

### 教材を区別して課を追加する

`bookId` は既存の301句では `hanyu301`（省略時の既定値）、説漢語上巻では `shuo-hanyu-upper` です。既存URL `lesson-N` は保持し、新しい教材は `<bookId>-lesson-N` をIDとフォルダ名にします。例：`shuo-hanyu-upper-lesson-2`。各課の `book` は一覧に表示する教科書名です。

練習の語群は `practiceGroups[].wordBank`、書き換え前後の原本見本は `practiceGroups[].exampleSets` に保存します。見本には `beforeItemId` で挿入位置を指定し、原本の順序を保持します。`review.json` の `expectedPracticeExampleCount` と `expectedWordBankCounts` に原本から独立して数えた数を記録し、見本・語群の欠落も検出します。

`audio` は公式ページ・MP3のURL・出版社・対応する課・検証日を記録します。現在は実際に確認した出版社のHTTPS配信のみ許可し、別サービスの音源を公式と表示できないようZodで検証します。本文の画面名は説漢語では「本文・会話」とし、独立した掲載がない基本文・置き換え・広げるのメニューは表示しません。


## 説漢語 上巻 第2課

公開URL： https://grifis.github.io/chinese-study/lessons/shuo-hanyu-upper-lesson-2/

提供写真6枚（p.11–21）の「我工作很忙」を収録しています。本文25発話、生詞25語と固有名詞「春节」、文法4項目（11区画・28例文）、練習7大問45小問、書き換え見本4組8文、語群2組14語、AI復習クイズ5問。本文から練習の解答まで、各行の直下をタップして、その行の拼音・日本語訳だけを表示できます。

第2課の出版社公式音声を課メニューと本文に組み込み、直接再生・速度変更・繰り返し・10秒送り戻しに対応しています。音声ファイルは再配布しません。

練習2(1)の会話3組と出勤・退勤の2つの時刻、注釈1(11)(12)の2通りの語順、練習4の全選択肢、練習5の11空欄も保持しています。解答例はAI作成で、複数の答えが成り立つ箇所は別解を明記しています。教科書の勤務制度・休暇日数などは原文として残し、現在の制度に合わせて変更していません。

掲載数と音声URLの根拠は `content/lessons/shuo-hanyu-upper-lesson-2/source/inventory.md` に記録しています。版・刷の厳密照合、拼音・訳・AI解答の専門家校閲、音声全編の聞き起こし照合とiPhone Safari実機確認は未実施です。
