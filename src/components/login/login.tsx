import {LockOutlined, UserOutlined} from '@ant-design/icons';
import {Button, Form, Input, message} from 'antd';
import React, {useContext} from "react";
import Url from '../api-configue'
import axios from "axios";
import {Context} from "../../context";
import {useNavigate} from "react-router-dom";

const Login: React.FC = () => {
    const context = useContext(Context)
    const navigate = useNavigate();

    const success = () => {
        message.success(context.fullName + ' ' + context.office + ' خوش آمدید');
    };

    const error = () => {
        message.error('نام کاربری یا رمز عبور اشتباه است');
    };

    const onFinish = async (values: any) => {

        try {

            const user = {
                username: values.username,
                password: values.password,
            };

            const {data} = await axios.post(`${Url}/token/`, user, {
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            localStorage.removeItem("access_token");
            localStorage.removeItem("refresh_token");
            localStorage.setItem('access_token', data.access);
            localStorage.setItem('refresh_token', data.refresh);
            axios.defaults.headers.common['Authorization'] = `Bearer ${data['access']}`;
            navigate('/');
            context.setLogged(true)
            success()
        } catch (e) {
            context.setLogged(false)
            error()
        }
    };


    return (
        <div className='min-h-screen grid place-items-center px-4 py-8' style={{background: 'var(--bg)'}}>
            <div className='w-full max-w-[400px]'>
                <div className='flex flex-col items-center mb-7'>
                    <span className='grid h-16 w-16 place-items-center rounded-2xl bg-white border'
                          style={{borderColor: 'var(--border)'}}>
                        <img src={require('../../assets/icons/icon-512x512.png')} alt='' className='h-12 w-12 object-contain'/>
                    </span>
                    <h1 className='mt-4 text-xl font-semibold' style={{color: 'var(--text)'}}>ورود به سامانه</h1>
                    <p className='mt-1 text-sm' style={{color: 'var(--text-muted)'}}>شرکت فرودگاهی عقاب عسلویه</p>
                </div>

                <div className='ui-sheet ui-sheet-pad'>
                    <Form
                        name="normal_login"
                        layout='vertical'
                        requiredMark={false}
                        initialValues={{remember: true}}
                        onFinish={onFinish}
                    >
                        <Form.Item
                            className='message-login'
                            name="username"
                            label='نام کاربری'
                            rules={[{required: true, message: 'لطفا نام کاربری را وارد کنید!'}]}
                        >
                            <Input
                                prefix={<UserOutlined style={{color: 'var(--text-disabled)'}}/>}
                                autoComplete='username'
                                size="large"
                            />
                        </Form.Item>
                        <Form.Item
                            className='message-login'
                            name="password"
                            label='رمز عبور'
                            rules={[{required: true, message: 'لطفا رمز عبور را وارد کنید!'}]}
                        >
                            <Input.Password
                                prefix={<LockOutlined style={{color: 'var(--text-disabled)'}}/>}
                                autoComplete='current-password'
                                size="large"
                            />
                        </Form.Item>
                        <Form.Item className='!mb-0 !mt-6'>
                            <Button type="primary" htmlType="submit" size="large" block>
                                ورود
                            </Button>
                        </Form.Item>
                    </Form>
                </div>
                <p className='mt-6 text-center text-xs' style={{color: 'var(--text-disabled)'}}>نسخه ۲.۰.۰</p>
            </div>
        </div>
    );
};

export default Login;