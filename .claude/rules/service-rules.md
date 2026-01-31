# SmartDispatch サービスルール

クライアントサイドデータフェッチ (`src/services/**/*.js`) のルール。

## 📡 API 通信
- **Library**: 共通化された Axios インスタンスを使用する (`src/utils/axiosConfig.js` 等、存在する場合。なければ `axios` を設定して使う)。
- **Async/Await**: `.then()` ではなく、常に `async/await` を使用する。

## 🛡️ セキュリティと環境変数
- **環境変数**: `process.env` ではなく `import.meta.env.VITE_API_URL` を使用する (Vite仕様)。
- **ハードコード禁止**: APIキーや完全なURLをサービスファイル内にハードコードしない。

## 🚨 エラーハンドリング
```javascript
import { toast } from 'react-hot-toast'; // またはプロジェクトで使用中の toaster

export const fetchInvoices = async (params) => {
  try {
    const response = await axiosInstance.get('/invoices', { params });
    return response.data;
  } catch (error) {
    console.error('Fetch error:', error);
    // ユーザーフレンドリーな通知
    toast.error('請求書の取得に失敗しました。'); 
    throw error; // 必要であれば呼び出し元のために再スロー
  }
};
```

## 📦 構造
- **ドメインごとのサービス**: `invoiceService.js`, `userService.js` のように分割する。
- **型定義**: 複雑なレスポンスの形状には JSDoc を使用する。
