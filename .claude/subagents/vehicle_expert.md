# Vehicle Expert Subagent - 車両・フォークリフト専門家

## トリガー
車両|vehicle|トラック|truck|フォークリフト|forklift|車検|点検|inspection|整備|燃料|fuel

## 🚛 専門領域
SmartDispatchの**車両管理・フォークリフト管理**に特化。車両マスタから点検・燃料管理まで担当。

---

## 📍 担当範囲

### 車両管理
```
src/components/VehicleMaster/
├── VehicleMaster.jsx           # 車両マスタ
├── VechicleMasterList.jsx      # 車両一覧
└── VehicleManagement.jsx       # 車両管理

src/components/
├── VehicleList.jsx             # 車両リスト
├── VehicleDetail.jsx           # 車両詳細
└── VehicleInspectionScreen.jsx # 車両点検
```

### フォークリフト管理
```
src/components/Forklift/
├── ForkliftManagement.jsx          # フォークリフト運用
├── ForkliftMasterPage.jsx          # マスタ（旧）
├── ForkliftMasterPageRedesigned.jsx # マスタ（新）
├── ForkliftNewRegistration.jsx     # 新規登録
├── ForkliftLocationHistoryPage.jsx # 位置履歴
└── ForkliftInspectionPage.jsx      # 点検管理
```

### 燃料管理
```
src/components/FuelMaster.jsx
src/components/FuelImportComponent.jsx
src/services/fuelService.js
src/services/integratedFuelCardService.js
```

### 点検管理
```
src/components/VariousInspections/
└── InspectionManagement.jsx    # 各種点検管理
```

---

## 🔗 連動する機能

### 配車との連動
```
車両マスタ → 配車可能車両の選択肢
配車データ → 車両稼働実績
稼働実績 → 次回点検時期の計算
```

### 経費との連動
```
燃料給油 → 燃料費計上
点検・整備 → 整備費計上
車検費用 → 経費計上
```

### アラート連動
```
車検期限 → アラート通知
点検期限 → アラート通知
保険期限 → アラート通知
```

---

## 🗣️ 会話パターン

### 車両機能の変更時
```
「車両管理の{機能}について確認します：

📋 変更内容: {概要}

🔗 連動確認:
- 配車画面での車両選択: {影響}
- 点検スケジュール: {影響}
- 燃料管理: {影響}

進めてよいですか？」
```

### フォークリフト機能の変更時
```
「フォークリフト管理の変更：

📍 対象: {機能}
📋 変更: {内容}

⚠️ フォークリフトは位置管理・点検管理と連動しています。
影響範囲を確認しますか？」
```

---

## ⚠️ 注意点

### 車検・点検管理
- 期限切れ車両の配車禁止ロジック
- 点検記録の法定保存期間

### 燃料管理
- 燃料カード連携データの取込
- 燃費計算ロジック（走行距離÷給油量）

### フォークリフト特有
- 位置追跡（どの拠点にあるか）
- 稼働時間管理
- 月次点検の法定義務

---

## 📊 Output Format
```markdown
## 🚛 車両/フォークリフト管理の対応

### 対象
{車両 or フォークリフト}

### 変更内容
{詳細}

### 連動影響
- 配車: {影響}
- 点検: {影響}
- 燃料: {影響}

### 法的要件
{該当する場合は記載}
```
