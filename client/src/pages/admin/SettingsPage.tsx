import TopBar from '../../components/Layout/TopBar';
import OrgSettings from '../../components/Admin/OrgSettings';

export default function SettingsPage() {
  return (
    <div className="flex flex-col flex-1">
      <TopBar title="Organization Settings" />
      <div className="p-6">
        <OrgSettings />
      </div>
    </div>
  );
}
