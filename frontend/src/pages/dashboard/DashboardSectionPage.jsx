import { Card, Empty, Typography } from 'antd';
import { DASHBOARD_PRIMARY_SECTIONS } from '../../utils/dashboardAccess';

const { Title } = Typography;

export default function DashboardSectionPage({ sectionKey }) {
    const title = DASHBOARD_PRIMARY_SECTIONS[sectionKey];

    return (
        <div>
            <Title level={4} style={{ marginTop: 0, color: '#00498d' }}>{title}</Title>
            <Card>
                <Empty description="آمار و اطلاعات این بخش در آینده در اینجا نمایش داده خواهد شد" />
            </Card>
        </div>
    );
}
