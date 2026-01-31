# Location Expert Subagent - 拠点・地点管理専門家

## トリガー
拠点|location|積地|卸地|倉庫|地点|住所|郵便番号|地図

## 📍 専門領域
SmartDispatchの**拠点管理・地点管理**に特化。積卸地点、倉庫、住所管理を担当。

---

## 📍 担当範囲

### 画面・コンポーネント
```
src/components/
├── LocationMaster.jsx          # 拠点一覧
└── LocationDetail.jsx          # 拠点詳細

src/components/TruckRestrictionMaster/
└── TruckRestrictionMaster.jsx  # 通行制限マスタ
```

### サービス
```
src/services/
├── postalCodeService.js        # 郵便番号検索
└── googleMapsService.js        # Google Maps連携
```

---

## 🔗 連動する機能

### 配車との連動
```
拠点マスタ → 積地・卸地の選択肢
通行制限 → 配車ルート制限
距離計算 → 運賃計算の基礎
```

### 在庫との連動
```
拠点 → 拠点別在庫管理
倉庫 → 在庫場所
```

### フォークリフトとの連動
```
拠点 → フォークリフト配置場所
```

---

## 🗣️ 会話パターン

### 拠点機能の変更時
```
「拠点管理の{機能}について確認します：

📋 変更内容: {概要}

🔗 連動確認:
- 配車の積卸地選択: {影響}
- 在庫の拠点管理: {影響}
- 通行制限: {影響}

進めてよいですか？」
```

---

## ⚠️ 注意点
- 住所変更は地図表示・距離計算に影響
- 拠点削除は在庫データに影響
- Google Maps APIの利用制限
