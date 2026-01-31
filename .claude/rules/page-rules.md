# SmartDispatch ページルール

ページコンポーネント (`src/pages/**/*.jsx`) のルール。

## 📄 ページ構造
- **レイアウト**: ページは通常、レイアウトコンポーネント (例: `MainLayout`) でラップする。
- **タイトル管理**: マウント時にドキュメントタイトルやパンくずリストを更新する。

## 🧭 ルーティング (React Router)
- **Hooks**: `react-router-dom` の `useParams`, `useNavigate` を使用する。
- **ナビゲーション**: `<a href="...">` は避け、`<Link to="...">` または `navigate()` を使用する。

## 🧹 クリーンアップ
- **useEffect クリーンアップ**: ページを離れる際、サブスクリプションやタイマーを確実に解除する。

```jsx
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';

export const InvoiceDetailPage = () => {
  const { id } = useParams();

  useEffect(() => {
    document.title = `請求書 #${id} | SmartDispatch`;
  }, [id]);

  return (
    <div className="container mx-auto p-6">
      {/* ページコンテンツ */}
    </div>
  );
};
```
