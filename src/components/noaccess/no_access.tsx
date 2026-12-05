import React from 'react';
import { Button, ConfigProvider, Result, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import './NoAccess.css';
import {antdTheme} from "../../theme";

const NoAccess: React.FC = () => {
    const navigate = useNavigate();

    return (
        <ConfigProvider theme={antdTheme}>
            <div className="wh-no-access-page">
                <Result
                    status="403"
                    title="403"
                    subTitle="متاسفانه شما دسترسی لازم را به این صفحه ندارید."
                    extra={
                        <Space wrap style={{ justifyContent: 'center' }}>
                            <Button onClick={() => navigate(-1)}>بازگشت به صفحه قبل</Button>
                            <Button type="primary" onClick={() => navigate('/')}>
                                برگشت به خانه
                            </Button>
                        </Space>
                    }
                />
            </div>
        </ConfigProvider>
    );
};

export default NoAccess;