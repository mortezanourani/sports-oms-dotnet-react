import { Card, Empty, Typography } from 'antd';

const { Title } = Typography;

export default function DashboardPage() {
    return (
        <div>
            <Title level={4} style={{ marginTop: 0, color: '#00498d' }}>داشبورد</Title>
            <Card>
                <Empty description="آمار سامانه در آینده در این بخش نمایش داده خواهد شد" />
            </Card>
        </div>
    );
}
