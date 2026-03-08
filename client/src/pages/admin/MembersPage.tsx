import TopBar from '../../components/Layout/TopBar';
import UserManagement from '../../components/Admin/UserManagement';

export default function MembersPage() {
  return (
    <div className="flex flex-col flex-1">
      <TopBar title="Team Members" />
      <div className="p-6">
        <UserManagement />
      </div>
    </div>
  );
}
