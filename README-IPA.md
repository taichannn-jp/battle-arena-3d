# 3Dバトルアリーナ

Web版: index.html（GitHub Pages）
## IPA化（iOSアプリ化）の手順
前提: Mac + Xcode + Apple Developer Program（年99ドル、実機配布/TestFlightに必要）
1. `npm install`
2. `npx cap add ios`（初回のみ。ios/ フォルダが生成される）
3. `npx cap sync ios`
4. `npx cap open ios` でXcodeを開く
5. Signing & Capabilities で自分のTeamを選択、Bundle Identifier は com.taichannn.battlearena3d
6. アイコンは icon.svg を1024x1024 PNGに変換して Assets.xcassets の AppIcon に設定
7. Product > Archive でIPAを作成、TestFlightへアップロード
向き: landscape（Xcodeの General > Deployment Info > Device Orientation で合わせる）
