# SmartDispatch コンポーネントルール

SmartDispatch における React コンポーネントの共通コーディング基準。

## 🛠 技術スタック
- **Framework**: React (Vite)
- **Styling**: **Tailwind CSS** (メイン), Headless UI.
  - *注記*: 古い React Bootstrap コンポーネントも存在しますが、新規 UI は Tailwind を使用してください。
- **Icons**: `lucide-react`
- **Date Handling**: `date-fns` (推奨) または `moment` (レガシーサポート)。

## 🧩 コンポーネント構造
```jsx
// 1. Imports
import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@headlessui/react';

// 2. Component Definition (PascalCase)
/**
 * コンポーネントの説明
 * @param {Object} props
 * @param {string} props.title - タイトルテキスト
 * @param {Function} props.onClose - 閉じるハンドラ
 */
export const MyComponent = ({ title, onClose }) => {
  // 3. Hooks
  const { t } = useTranslation();

  // 4. Render
  return (
    <div className="p-4 bg-white rounded shadow-sm">
      <h2 className="text-xl font-bold text-gray-800">{title}</h2>
      <Button onClick={onClose} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
        {t('common.close')}
      </Button>
    </div>
  );
};
```

## 🎨 UI/UX ガイドライン (Designer's Law)
- **高級感 (Premium Feel)**: 十分な余白 (`p-6`, `gap-4`)、繊細なシャドウ (`shadow-sm`, `shadow-md`)、一貫した角丸 (`rounded-lg`) を使用する。
- **コンポーネント統一**: その場しのぎの日付ピッカーや複雑な入力フォームを独自実装しないこと。
  - **カレンダー**: `src/components/common/DraggableRangeCalendar.jsx` を使用。
  - **地図**: `src/components/common/GoogleMapsWidget.jsx` を使用。
- **脱AIレイアウト**: 箱っぽい、情報過多なレイアウトを避ける。カードメタファーと明確な視覚的階層を使用する。

## ⚠️ 禁止事項
- `style={{ ... }}` (インラインスタイル) -> Tailwind クラスを使用する。
- 直接の `fetch` -> `src/services/*` を使用する。
- 本番コードでの `console.log`。
