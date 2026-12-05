import React from 'react';
import { Button, ConfigProvider, Result, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import './PageNotFound.css';
import {antdTheme} from "../../theme";

const PageNotFound: React.FC = () => {
    const navigate = useNavigate();

    return (
        <ConfigProvider theme={antdTheme}>
            <div className="wh-not-found-page">
                <Result
                    status="404"
                    title="404"
                    subTitle="متاسفانه صفحه مورد نظر یافت نشد."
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

export default PageNotFound;