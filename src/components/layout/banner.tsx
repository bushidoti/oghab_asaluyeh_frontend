import React, {useContext, useEffect, useState} from "react";
import Url from "../api-configue";
import {Context} from "../../context";
import axios from "axios";


export const Banner = () => {
    const context = useContext(Context)
    const [message , setMessage] = useState<any>('')
    const [event , setEvent] = useState<any>([])
    useEffect(() => {
        if (context.isLogged) {
            (async () => {

                const {data} = (await axios.get(`${Url}/api/banner`, {
                    headers: {
                        'Authorization': 'Bearer ' + localStorage.getItem('access_token'),
                    }
                }));
                setMessage(data?.[0]?.message ?? '');
            })().then(
                async () => {
                const {data} = (await axios.get(`${Url}/date`, {
                    headers: {
                        'Authorization': 'Bearer ' + localStorage.getItem('access_token'),
                    }
                }));
                     setEvent(data?.message?.events ?? [])
            }
            )
        }
    }, [context.isLogged]);


    // The date now lives on the home page; the strip only appears when there is something to announce.
    if (!message && event.length === 0) return null;

    return (
        <div
            role='status'
            className='flex flex-wrap items-center gap-x-6 gap-y-1 border-b px-3 py-2 text-[13px] sm:px-6'
            style={{background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text-muted)'}}
        >
            {event.map((data: any, i: number) => (
                <span key={i}>{`رویداد امروز: ${data?.description}`}</span>
            ))}
            {message && <span className='font-medium' style={{color: 'var(--danger)'}}>{message}</span>}
        </div>
    )
}
