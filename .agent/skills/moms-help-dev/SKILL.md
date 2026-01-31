---
name: Mom's Help Development
description: Development guidelines and best practices for the Mom's Help family finance education app
---

# Mom's Help Development Skill

## プロジェクト概要

**Mom's Help（ママのお手伝い）** は、お子様の金融教育とお手伝い管理を支援する React ベースの Web アプリケーションです。

### 技術スタック
- **フレームワーク**: React 18 + TypeScript
- **ビルドツール**: Vite
- **スタイリング**: Tailwind CSS
- **アニメーション**: Framer Motion
- **アイコン**: Lucide React
- **将来**: Capacitor (iOS/Android対応)

### 主要機能
1. お手伝い・収入・支出の記録管理
2. 目標貯金額の設定と進捗追跡
3. キャラクターレベリングシステム
4. 銀行ごっこモード（利息システム）
5. 複数お子様の管理
6. 保護者モードと子供モード
7. 分析ダッシュボード
8. プレミアム機能（実装中）

---

## コーディング規約

### TypeScript
- 型安全性を最優先
- `any` の使用を避ける
- インターフェースで明確な型定義

### React
- 関数コンポーネントを使用
- Hooks を活用（useState, useEffect, useRef など）
- コンポーネントは単一責任の原則に従う

### スタイリング
- Tailwind CSS のユーティリティクラスを使用
- カスタムクラスは最小限に
- レスポンシブデザインを考慮

### 命名規則
- コンポーネント: PascalCase
- 関数・変数: camelCase
- 定数: UPPER_SNAKE_CASE
- CSS クラス: kebab-case (Tailwind)

---

## デザイン原則

### UI/UX
1. **プレミアム感**: 高級感のあるデザイン
2. **子供向け**: 大きなボタン、わかりやすいアイコン
3. **アニメーション**: スムーズな遷移とフィードバック
4. **アクセシビリティ**: ひらがな表示モード対応

### デザイン制約 ⚠️
**重要**: 以下のデザイン要素は控えめに使用すること

1. **グラデーション**:
   - 過度なグラデーションは避ける
   - 使用する場合は、アクセントとして1-2箇所のみ
   - 基本は単色の背景を使用
   - 例: ボタンは `bg-indigo-600` のような単色を優先

2. **絵文字**:
   - ドキュメントやコメントでの絵文字使用は最小限に
   - UIには絵文字を使用せず、Lucide Iconsを使用
   - マークダウンファイルでは見出しに1つまで

3. **推奨デザイン**:
   - シンプルでクリーンなデザイン
   - 単色の背景と明確な境界線
   - 適度な余白とパディング
   - 一貫性のある配色

### カラーパレット
- **Primary**: Indigo (bg-indigo-600)
- **Success**: Amber (bg-amber-400)
- **Danger**: Rose (bg-rose-500)
- **Neutral**: Slate (bg-slate-900)
- **Background**: White (bg-white) または Slate (bg-slate-50)

### ボーダーRadius
- 大きめの角丸を使用: `rounded-[40px]`, `rounded-[56px]`
- ボタン: `rounded-full`

---

## 状態管理

### ローカル状態
```tsx
// プロフィール管理
const [profiles, setProfiles] = useState<ChildProfile[]>([...])

// アクティブな子供
const [activeChildId, setActiveChildId] = useState('c1')

// レコード管理
const [records, setRecords] = useState<AppRecord[]>([...])

// UI 状態
const [view, setView] = useState<ViewMode>('list')
const [userMode, setUserMode] = useState<UserMode>('child')
const [isPremium, setIsPremium] = useState(false)
```

### データ永続化
- 現在: useState（リロードでリセット）
- 将来: localStorage または IndexedDB
- 長期: バックエンド API

---

## 主要インターフェース

### ChildProfile
```tsx
interface ChildProfile {
  id: string
  name: string
  furigana: string
  balance: number
  goal: string
  goalFurigana: string
  goalAmount: number
  initial: string
  photo: string | null
  color: string
  readingLevel: 'none' | 'some'
  gender: 'boy' | 'girl'
  level: number
  exp: number
  bankModeEnabled: boolean
  bankInterestRate: number
  balanceInterestEnabled: boolean
  balanceInterestRate: number
  lastInterestDate: string
}
```

### AppRecord
```tsx
interface AppRecord {
  id: number
  childId: string
  title: string
  amount: number
  date: string // YYYY-MM-DD
  category: string
  type: 'chore' | 'income' | 'expense'
}
```

---

## 開発ワークフロー

### 新機能追加
1. **計画**: implementation_plan.md を作成
2. **実装**: 段階的に機能を追加
3. **検証**: ブラウザでテスト
4. **ドキュメント**: walkthrough.md を更新

### デバッグ
1. ブラウザの開発者ツールを使用
2. React DevTools でコンポーネント階層を確認
3. Console でエラーを確認

### ビルド
```bash
# 開発サーバー起動
npm run dev

# プロダクションビルド
npm run build

# プレビュー
npm run preview
```

---

## ベストプラクティス

### パフォーマンス
- 不要な再レンダリングを避ける
- useMemo, useCallback を適切に使用
- 大きなリストには仮想化を検討

### アクセシビリティ
- セマンティックHTML を使用
- ARIA 属性を適切に設定
- キーボードナビゲーション対応

### セキュリティ
- XSS 対策（React が自動で対応）
- 入力値のバリデーション
- 機密情報の適切な管理

---

## プレミアム機能開発

### 機能ゲーティング
```tsx
{isPremium ? (
  <AdvancedAnalytics />
) : (
  <PremiumFeatureLock 
    featureName="高度な分析"
    description="詳細なグラフと統計を表示"
  />
)}
```

### プレミアムバッジ
```tsx
<PremiumBadge />
```

---

## トラブルシューティング

### よくある問題

**問題**: 状態が更新されない
**解決**: setStateは非同期。useEffectで監視

**問題**: スタイルが適用されない
**解決**: Tailwind のクラス名を確認。動的クラスは避ける

**問題**: アニメーションがカクつく
**解決**: transform と opacity のみ使用

---

## 参考リンク

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com)
- [Framer Motion](https://www.framer.com/motion/)
- [Lucide Icons](https://lucide.dev)

---

## 次のステップ

1. プレミアム機能の実装完了
2. localStorage によるデータ永続化
3. Capacitor 統合
4. iOS/Android アプリ化
5. バックエンド API 開発
6. 決済システム統合
