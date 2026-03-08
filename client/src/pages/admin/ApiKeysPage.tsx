import TopBar from '../../components/Layout/TopBar';
import ApiKeyManager from '../../components/Admin/ApiKeyManager';

export default function ApiKeysPage() {
  return (
    <div className="flex flex-col flex-1">
      <TopBar title="API Keys" />
      <div className="p-6">
        <ApiKeyManager />
      </div>
    </div>
  );
}
