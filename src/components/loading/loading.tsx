import {Spin} from "antd";

export const Loading = () => {
    return (
        <div className='loading' role='status' aria-label='در حال بارگذاری'>
            <div className='flex flex-col items-center gap-5'>
                <span className='grid h-16 w-16 place-items-center rounded-2xl bg-white border'
                      style={{borderColor: 'var(--border)'}}>
                    <img src={require('./icon.png')} alt='' className='h-12 w-12 object-contain'/>
                </span>
                <Spin/>
            </div>
        </div>
    )
}
