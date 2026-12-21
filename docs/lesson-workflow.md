# 新しい課を追加する手順

1. 会話上の画像と作業環境に届いた添付の両方を確認する。一括・分割添付が混在する場合は、ページ番号で重複と欠落を照合する。原資料がそろったら、対象の課ディレクトリの `source/` に原HTML・画像等を未修正でローカル保存する。提供されていない本文を記憶で生成しない。写真や元HTMLはGitに追加しない。
2. source/inventory.md を作り、原番号・話者・見出し・例文数・候補数・練習小問数を原本から記録する。教材配列を数えて期待値を作らない。
3. lesson.json を作る。schemaVersionは1、numberはN。301句のidはlesson-N、説漢語上巻のbookIdはshuo-hanyu-upper、idとフォルダ名はshuo-hanyu-upper-lesson-N。複数教科書の同じ課番号を混ぜない。7つのsectionsキーはすべて必須。practiceGroupsには大問番号・原文見出し・日本語の指示・所属小問IDを原本順に記録する。大問の指示を先に表示し、その下に小問を（1）（2）と並べる。掲載がない区分は空配列とし、照合表にも0の理由を記録する。
4. grammarGroupsには原本の文法番号・見出し・教科書項目ID・AI補足項目ID・初心者向け説明を記録し、関連表現はgrammarSupplementIdsに記録する。「番号と見出し→教科書の説明・全例文→AIのやさしい補足」の順に表示する。教科書の説明と例文を転記し、拼音・訳・補足を追加する。AI例文、指定候補から作成した完成文、模範解答を明示する。不明な原文はnullの要確認項目にする。
5. review.json を作り、原本から得た期待件数、候補数、各項目の原文・例文数（expectedSentenceCounts）と解答数（expectedAnswerCounts）、文法の原文／補足数、練習群ごとの小問数を記録する。既存課の期待値をそのまま使わない。
練習の語群はwordBank、原本見本はexampleSetsに記録し、beforeItemIdで原本どおりの表示位置を指定する。会話の見本は `kind: "dialogue"` を指定して、題材と発話を順に記録する。review.jsonには見本の期待文数と語群ごとの期待語数も記録する。

6. quiz.json をAI補足として作る。クイズが不要な場合も空配列のファイルを作る。原本の練習を移して削除してはならない。公式音声を収録する場合は出版社の公開試聴ページで書名・巻・課を照合し、配信MP3の応答と再生を確認する。確認したページと配信URLを `lesson.json` の `audio` に、照合の根拠を `source/inventory.md` に記録する。
7. `pnpm check`、`pnpm test`、`pnpm validate`、`BASE_PATH=/chinese-study pnpm build`、`BASE_PATH=/chinese-study pnpm test:static` を実行する。新しい課のJSONはglobで自動登録され、一覧と全画面に反映される。routesへの追加は不要。
8. 原本と画面の中国語、全文拼音、訳、例文、発話末尾、小問、候補を目視で照合する。iPhone縦画面、表示切り替え、JS無効の基本閲覧も確認する。
9. quality-checklist.mdを確認し、未確認点・音声欠落・校閲待ちを issues に残す。根拠なくreview.statusをverifiedに変えない。
10. 公開するときは、教科書写真・元HTML・音声ファイルがコミットに含まれていないことを確認してから、`grifis/chinese-study` の `main` へpushする。GitHub Actionsの「Publish study app to GitHub Pages」が成功したら、公開トップから新しい課へのリンクと課ページの内容を確認し、公開URLを報告する。 [公開トップ](https://grifis.github.io/chinese-study/)

『説漢語 上巻』は[第4課の原本照合表](../content/lessons/shuo-hanyu-upper-lesson-4/source/inventory.md)と同じディレクトリにある教材JSONを参照する。『漢語会話301句』の置き換え・広げる・聞き取りの例は[第26課の原本照合表](../content/lessons/lesson-26/source/inventory.md)を参照する。
