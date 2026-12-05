import React, {useState} from 'react';
import {Button, Result, Steps} from 'antd';
import UploadPersonal from "../upload/page";
import Register from "./register";
import {useNavigate} from "react-router-dom";


const RegisterContract: React.FC = () => {
    const navigate = useNavigate();

    const [currentStep, setCurrentStep] = useState<number>(0);

    const steps = [
        {
            title: 'ثبت مشخصات',
            content: (<Register setCurrentStep={setCurrentStep} currentStep={currentStep}/>),
        },
        {
            title: 'بارگذاری مدارک',
            content: (<UploadPersonal/>),
        },
        {
            title: 'اتمام ثبت',
            content: <Result
                status="success"
                title="با موفقیت ثبت شد"
                extra={[
                    <Button type="primary" onClick={() => navigate('/personal')}>صفحه اصلی</Button>,
                    <Button onClick={() => done()}>
                        ثبت دوباره
                    </Button>
                ]}
            />,
        },
    ];

    const items = steps.map((item) => ({key: item.title, title: item.title}));

    const contentStyle: React.CSSProperties = {
        marginTop: 16,
    };

    const next = () => {
        setCurrentStep(currentStep + 1);
    };

    const done = () => {
        setCurrentStep(0);
    };

    return (
        <>
            <Steps
                current={currentStep}
                status="process"
                style={{margin: 10, marginBottom: 100}}
                items={items}
            />
            <div style={contentStyle}>{steps[currentStep].content}</div>
            <div style={{marginTop: 24}}>
                {currentStep === steps.length - 2 && (
                    <Button type="primary" onClick={() => next()}>
                        رد کن
                    </Button>
                )}
            </div>
        </>
    );
}

export default RegisterContract;