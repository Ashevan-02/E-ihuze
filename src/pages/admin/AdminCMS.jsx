import { FileText } from 'lucide-react';
import './admin-pages.css';

export default function AdminCMS() {
  return (
    <div className="apage">
      <div className="acoming-soon">
        <FileText size={40} />
        <h2>CMS Management</h2>
        <p>Page and banner content management is coming soon.</p>
      </div>
    </div>
  );
}
