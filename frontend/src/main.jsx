import ReactDOM from 'react-dom/client';
import { ConfigProvider } from 'antd';
import faIR from 'antd/locale/fa_IR';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import '@fontsource/vazirmatn';
import './styles/phoenix.css';

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')).render(
    <ConfigProvider
        direction="rtl"
        locale={faIR}
        theme={{
            token: {
                fontFamily: 'Vazirmatn, Arial, sans-serif',
                colorPrimary: '#3874ff',
                colorBgLayout: '#f5f7fa',
                colorText: '#31374a',
                colorTextSecondary: '#8a94ad',
                colorBorder: '#e3e6ed',
                borderRadius: 8,
                controlHeight: 38,
            },
        }}
    >
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <App />
            </BrowserRouter>
        </QueryClientProvider>
    </ConfigProvider>
);
